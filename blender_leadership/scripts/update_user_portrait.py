"""
Process the user's exact pre-cropped portrait PNG (teju_user_cropped.png)
into teju_hero_cutout.webp + a matched smooth 2.5D depth map (teju_hero_depth.png)
with zero extra cropping and crisp edge handling.
"""
import os
import bpy
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REPO = os.path.abspath(os.path.join(ROOT, ".."))
SRC = os.path.join(ROOT, "sources", "refs", "teju_user_cropped.png")
OUT_TEX = os.path.join(REPO, "frontend", "public", "leadership-journey", "textures")
os.makedirs(OUT_TEX, exist_ok=True)


def box_blur(field, radius=3, passes=2):
    out = field.astype(np.float32).copy()
    k = 2 * radius + 1
    for _ in range(passes):
        pad = np.pad(out, ((0, 0), (radius, radius)), mode="edge")
        csum = np.cumsum(pad, axis=1)
        out = (csum[:, k - 1 :] - np.pad(csum[:, : -k], ((0, 0), (1, 0)), mode="constant")) / float(k)
        pad = np.pad(out, ((radius, radius), (0, 0)), mode="edge")
        csum = np.cumsum(pad, axis=0)
        out = (csum[k - 1 :, :] - np.pad(csum[: -k, :], ((1, 0), (0, 0)), mode="constant")) / float(k)
    return out


def flood_fill_bg(white_cand):
    h, w = white_cand.shape
    bg = np.zeros((h, w), dtype=bool)
    seed = np.zeros((h, w), dtype=bool)
    seed[h - 1, :] = white_cand[h - 1, :]
    seed[:, 0] = white_cand[:, 0]
    seed[:, w - 1] = white_cand[:, w - 1]
    bg |= seed
    for _ in range(max(h, w)):
        p = np.pad(bg, 1, mode="constant", constant_values=False)
        grow = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & white_cand & (~bg)
        if not np.any(grow):
            break
        bg |= grow
    return bg


def main():
    img = bpy.data.images.load(SRC, check_existing=False)
    w, h = img.size[0], img.size[1]
    max_dim = 1200
    if max(w, h) > max_dim:
        scale = max_dim / float(max(w, h))
        nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
        img.scale(nw, nh)
        w, h = nw, nh
    arr = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(arr)
    arr = arr.reshape((h, w, 4))
    bpy.data.images.remove(img)

    rgb = arr[:, :, :3].copy()
    orig_alpha = arr[:, :, 3].copy()

    # Check whether the user's PNG already has real transparency or a white background
    if np.min(orig_alpha) < 0.2 and np.mean(orig_alpha < 0.1) > 0.08:
        print("[portrait] Using user-provided alpha channel directly!")
        alpha = np.clip(orig_alpha, 0.0, 1.0)
        fg = (alpha > 0.2).astype(np.float32)
    else:
        print("[portrait] Matting white studio background while preserving exact user crop!")
        lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.0722 * rgb[:, :, 2]
        sat = np.max(rgb, axis=2) - np.min(rgb, axis=2)
        white_cand = (lum > 0.945) & (sat < 0.055)
        bg = flood_fill_bg(white_cand)
        fg = (~bg).astype(np.float32)
        alpha = box_blur(fg, radius=1, passes=2)
        alpha = np.clip((alpha - 0.16) / 0.72, 0.0, 1.0)
        edge = (alpha > 0.01) & (alpha < 0.99)
        for c in range(3):
            dec = (rgb[:, :, c] - (1.0 - alpha) * 0.98) / np.maximum(alpha, 0.25)
            rgb[:, :, c] = np.where(edge, np.clip(np.minimum(rgb[:, :, c], dec), 0.0, 1.0), rgb[:, :, c])

    rgba = np.zeros((h, w, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(rgb, 0.0, 1.0)
    rgba[:, :, 3] = alpha

    # Save WebP directly via scene color management = Standard
    scene = bpy.context.scene
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.quality = 92

    out_webp = os.path.join(OUT_TEX, "teju_hero_cutout.webp")
    im_out = bpy.data.images.new("teju_cut", width=w, height=h, alpha=True)
    im_out.colorspace_settings.name = "sRGB"
    im_out.pixels.foreach_set(rgba.ravel())
    im_out.filepath_raw = out_webp
    im_out.file_format = "WEBP"
    im_out.save()
    bpy.data.images.remove(im_out)

    # Generate matched anatomical depth map (row 0 = bottom, row h-1 = top)
    yy, xx = np.mgrid[0:h, 0:w]
    yn = yy / float(h - 1)
    xn = xx / float(w - 1)
    sil_soft = box_blur(fg, radius=20, passes=3)
    sil_broad = box_blur(fg, radius=48, passes=2)

    arms = np.exp(-(((xn - 0.56) / 0.34) ** 2 + ((yn - 0.22) / 0.26) ** 2))
    shoulder_l = np.exp(-(((xn - 0.28) / 0.22) ** 2 + ((yn - 0.42) / 0.26) ** 2))
    head = np.exp(-(((xn - 0.43) / 0.145) ** 2 + ((yn - 0.76) / 0.17) ** 2))
    nose = np.exp(-(((xn - 0.45) / 0.05) ** 2 + ((yn - 0.74) / 0.08) ** 2))

    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.0722 * rgb[:, :, 2]
    micro = (box_blur(lum, radius=5, passes=2) - 0.45) * 0.05
    depth = (0.18 * sil_broad + 0.22 * sil_soft + 0.28 * arms + 0.14 * shoulder_l + 0.34 * head + 0.10 * nose + micro * fg)
    d_min = float(np.percentile(depth[fg > 0.5], 5))
    d_max = float(np.percentile(depth[fg > 0.5], 99))
    d_norm = np.clip((depth - d_min) / max(1e-4, d_max - d_min), 0.0, 1.0) * fg
    d_norm = box_blur(d_norm, radius=3, passes=2)

    d_rgba = np.ones((h, w, 4), dtype=np.float32)
    d_rgba[:, :, 0] = d_norm
    d_rgba[:, :, 1] = d_norm
    d_rgba[:, :, 2] = d_norm
    out_depth = os.path.join(OUT_TEX, "teju_hero_depth.png")
    im_d = bpy.data.images.new("teju_depth", width=w, height=h, alpha=False)
    im_d.colorspace_settings.name = "Non-Color"
    im_d.pixels.foreach_set(d_rgba.ravel())
    im_d.filepath_raw = out_depth
    im_d.file_format = "PNG"
    im_d.save()
    bpy.data.images.remove(im_d)

    print(f"[DONE] User-cropped portrait saved: {w}x{h} webp={os.path.getsize(out_webp)//1024}KB depth={os.path.getsize(out_depth)//1024}KB aspect={w/h:.4f}")


if __name__ == "__main__":
    main()
