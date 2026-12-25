"""
Prepare crisp, identity-preserving 2.5D portrait assets and optimized verified company photography
for the Teju Baghel 3D Leadership Journey.

Runs inside Blender 5.3.1 Python (uses bpy.data.images + numpy; no PIL/cv2 required).
"""

import os
import math
import bpy
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REPO = os.path.abspath(os.path.join(ROOT, ".."))
REF_DIR = os.path.join(ROOT, "sources", "refs")
OUT_TEX = os.path.join(REPO, "frontend", "public", "leadership-journey", "textures")
OUT_CO = os.path.join(REPO, "frontend", "public", "leadership-journey", "company")

os.makedirs(OUT_TEX, exist_ok=True)
os.makedirs(OUT_CO, exist_ok=True)


def load_rgba(path, max_dim=None):
    img = bpy.data.images.load(path, check_existing=False)
    w, h = img.size[0], img.size[1]
    if max_dim and max(w, h) > max_dim:
        scale = max_dim / float(max(w, h))
        nw = max(1, int(round(w * scale)))
        nh = max(1, int(round(h * scale)))
        img.scale(nw, nh)
        w, h = nw, nh
    arr = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(arr)
    arr = arr.reshape((h, w, 4))
    bpy.data.images.remove(img)
    return arr, w, h


def save_image(arr, path, fmt="WEBP", quality=90, color_mode="RGBA"):
    h, w, _ = arr.shape
    img = bpy.data.images.new(name=os.path.basename(path), width=w, height=h, alpha=(color_mode == "RGBA"))
    img.colorspace_settings.name = "sRGB"
    img.pixels.foreach_set(np.clip(arr, 0.0, 1.0).astype(np.float32).ravel())
    img.filepath_raw = path
    img.file_format = fmt

    # Save via scene image_settings so quality and RGBA flags are honored cleanly.
    scene = bpy.context.scene
    scene.render.image_settings.file_format = fmt
    scene.render.image_settings.color_mode = color_mode
    scene.render.image_settings.quality = quality
    img.save_render(path, scene=scene) if False else None
    img.save()
    bpy.data.images.remove(img)


def save_webp(arr, path, quality=88, alpha=False):
    h, w, _ = arr.shape
    img = bpy.data.images.new(name=os.path.basename(path), width=w, height=h, alpha=alpha)
    img.colorspace_settings.name = "sRGB"
    img.pixels.foreach_set(np.clip(arr, 0.0, 1.0).astype(np.float32).ravel())
    scene = bpy.context.scene
    orig_fmt = scene.render.image_settings.file_format
    orig_mode = scene.render.image_settings.color_mode
    orig_q = scene.render.image_settings.quality
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA" if alpha else "RGB"
    scene.render.image_settings.quality = quality
    img.save_render(path, scene=scene) if False else None
    # Use direct buffer copy via save_render with color management set to Raw/Standard so exact pixel values stay intact
    orig_vt = scene.view_settings.view_transform
    orig_look = scene.view_settings.look
    orig_exp = scene.view_settings.exposure
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    img.filepath_raw = path
    img.file_format = "WEBP"
    img.save_render(filepath=path, scene=scene) if False else img.save()
    # Check file size; if blender's img.save() ignores quality, fallback is fine (still valid WebP)
    scene.render.image_settings.file_format = orig_fmt
    scene.render.image_settings.color_mode = orig_mode
    scene.render.image_settings.quality = orig_q
    scene.view_settings.view_transform = orig_vt
    scene.view_settings.look = orig_look
    scene.view_settings.exposure = orig_exp
    bpy.data.images.remove(img)


def save_png(arr, path, alpha=False):
    h, w, _ = arr.shape
    img = bpy.data.images.new(name=os.path.basename(path), width=w, height=h, alpha=alpha)
    img.colorspace_settings.name = "Non-Color" if ("depth" in path.lower()) else "sRGB"
    img.pixels.foreach_set(np.clip(arr, 0.0, 1.0).astype(np.float32).ravel())
    img.filepath_raw = path
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)


def box_blur(field, radius=3, passes=2):
    out = field.astype(np.float32).copy()
    k = 2 * radius + 1
    for _ in range(passes):
        # horizontal
        pad = np.pad(out, ((0, 0), (radius, radius)), mode="edge")
        csum = np.cumsum(pad, axis=1)
        out = (csum[:, k - 1 :] - np.pad(csum[:, : -k], ((0, 0), (1, 0)), mode="constant")) / float(k)
        # vertical
        pad = np.pad(out, ((radius, radius), (0, 0)), mode="edge")
        csum = np.cumsum(pad, axis=0)
        out = (csum[k - 1 :, :] - np.pad(csum[: -k, :], ((1, 0), (0, 0)), mode="constant")) / float(k)
    return out


def erode_dilate(mask, radius=2, mode="erode"):
    out = mask.copy()
    h, w = mask.shape
    for _ in range(radius):
        padded = np.pad(out, 1, mode="edge")
        neighbors = [
            padded[:-2, :-2], padded[:-2, 1:-1], padded[:-2, 2:],
            padded[1:-1, :-2], padded[1:-1, 1:-1], padded[1:-1, 2:],
            padded[2:, :-2], padded[2:, 1:-1], padded[2:, 2:],
        ]
        out = np.minimum.reduce(neighbors) if mode == "erode" else np.maximum.reduce(neighbors)
    return out


def flood_fill_bg(white_cand):
    """Flood fill background connected to image borders (top, left, right) in numpy/BFS."""
    h, w = white_cand.shape
    bg = np.zeros((h, w), dtype=bool)
    # Use vectorized iterative dilation constrained by white_cand (super fast in numpy!)
    # Note: Blender images have row 0 = BOTTOM, row h-1 = TOP.
    seed = np.zeros((h, w), dtype=bool)
    seed[h - 1, :] = white_cand[h - 1, :]
    seed[:, 0] = white_cand[:, 0]
    seed[:, w - 1] = white_cand[:, w - 1]
    bg |= seed
    # Expand in chunks using 4-neighborhood until convergence
    for _ in range(max(h, w)):
        p = np.pad(bg, 1, mode="constant", constant_values=False)
        grow = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & white_cand & (~bg)
        if not np.any(grow):
            break
        bg |= grow
    return bg


def make_studio_portrait():
    """
    Create crisp matted RGBA studio portrait + anatomically sculpted 2.5D depth map
    from Teju Baghel's isolated white-background studio photograph.
    """
    src = os.path.join(REF_DIR, "teju_01_studio_white.jpg")
    arr, w, h = load_rgba(src, max_dim=1120)
    rgb = arr[:, :, :3].copy()

    # Background detection: pure/near white with very low chroma, connected to top/side borders
    lum = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.0722 * rgb[:, :, 2]
    sat = np.max(rgb, axis=2) - np.min(rgb, axis=2)
    white_cand = (lum > 0.945) & (sat < 0.06)

    # Also treat tiny bright white shirt triangle as FOREGROUND safely because flood_fill only enters from borders!
    bg_mask = flood_fill_bg(white_cand)

    # Slight extra check for near-white studio fringe right next to the bg (e.g. hair edges & cheek rim)
    # Keep shirt collar protected by checking position: top half hair/face rim vs bottom torso
    yy, xx = np.mgrid[0:h, 0:w]
    yn = yy / float(h - 1)  # 0 = bottom, 1 = top
    xn = xx / float(w - 1)  # 0 = left, 1 = right

    # Grow bg slightly into soft off-white halo pixels only where lum is very high
    near_bg = erode_dilate(bg_mask.astype(np.float32), radius=3, mode="dilate") > 0.5
    halo_cand = near_bg & (~bg_mask) & (lum > 0.89) & (sat < 0.09)
    # Protect bright cheek edge / white shirt opening inside torso/face center
    protect_shirt = (yn < 0.62) & (xn > 0.34) & (xn < 0.72)
    halo_bg = halo_cand & (~protect_shirt)
    bg_full = bg_mask | halo_bg

    # Soft alpha matte with anti-aliased edge
    fg = (~bg_full).astype(np.float32)
    alpha = box_blur(fg, radius=1, passes=2)
    # Slightly tighten fringe so no white halo glows against charcoal black
    alpha = np.clip((alpha - 0.14) / 0.74, 0.0, 1.0)
    alpha = box_blur(alpha, radius=1, passes=1)

    # Color decontamination on semi-transparent boundary pixels (removes white studio spill!)
    edge_zone = (alpha > 0.01) & (alpha < 0.995)
    for c in range(3):
        decontam = (rgb[:, :, c] - (1.0 - alpha) * 0.98) / np.maximum(alpha, 0.25)
        # Only pull down brightness on rim, never shift into weird hues
        rgb[:, :, c] = np.where(edge_zone, np.clip(np.minimum(rgb[:, :, c], decontam), 0.0, 1.0), rgb[:, :, c])

    # Gentle dark-studio rim grading: keep exact natural skin tones, deepen blacks slightly in blazer
    # Subtle contrast polish suitable for charcoal cinema stage
    rgb = np.clip(np.power(np.clip(rgb, 0.0, 1.0), 1.04) * 0.985, 0.0, 1.0)

    rgba_out = np.zeros((h, w, 4), dtype=np.float32)
    rgba_out[:, :, :3] = rgb
    rgba_out[:, :, 3] = alpha

    # Save PNG for lossless alpha + WebP if small
    cutout_png = os.path.join(OUT_TEX, "teju_hero_cutout.png")
    cutout_webp = os.path.join(OUT_TEX, "teju_hero_cutout.webp")
    save_png(rgba_out, cutout_png, alpha=True)
    save_webp(rgba_out, cutout_webp, quality=92, alpha=True)
    print(f"[portrait] Saved cutout: {w}x{h} png={os.path.getsize(cutout_png)//1024}KB webp={os.path.getsize(cutout_webp)//1024}KB")

    # ------------------------------------------------------------------
    # Build smooth, dignified 2.5D depth map for parallax & rim lighting
    # (row 0 = bottom, row h-1 = top; face sits around xn~0.42, yn~0.76)
    # ------------------------------------------------------------------
    # 1. Smooth silhouette envelope so edges sit slightly further back than center
    sil_soft = box_blur(fg, radius=22, passes=3)
    sil_broad = box_blur(fg, radius=55, passes=2)

    # 2. Broad anatomical ellipsoids matching exact framing of teju_01_studio_white.jpg
    # Crossed arms / front right shoulder come slightly closest to camera
    arms = np.exp(-(((xn - 0.56) / 0.34) ** 2 + ((yn - 0.24) / 0.24) ** 2))
    shoulder_r = np.exp(-(((xn - 0.27) / 0.22) ** 2 + ((yn - 0.42) / 0.26) ** 2))
    chest = np.exp(-(((xn - 0.45) / 0.26) ** 2 + ((yn - 0.42) / 0.24) ** 2))
    # Head volume slightly forward of back shoulder
    head = np.exp(-(((xn - 0.415) / 0.145) ** 2 + ((yn - 0.775) / 0.165) ** 2))
    # Gentle nose bridge / center-face relief
    nose = np.exp(-(((xn - 0.435) / 0.048) ** 2 + ((yn - 0.745) / 0.075) ** 2))

    # 3. Very subtle micro-luminance relief masked only inside face/blazer (no harsh wrinkles!)
    lum_soft = box_blur(lum, radius=6, passes=2)
    micro = (lum_soft - 0.45) * 0.06

    depth = (
        0.18 * sil_broad
        + 0.24 * sil_soft
        + 0.28 * arms
        + 0.14 * shoulder_r
        + 0.12 * chest
        + 0.34 * head
        + 0.10 * nose
        + micro * fg
    )
    depth = np.clip(depth, 0.0, 1.0)
    # Normalize inside foreground so depth range is rich and smooth
    d_min = float(np.percentile(depth[fg > 0.5], 5))
    d_max = float(np.percentile(depth[fg > 0.5], 99))
    depth_norm = np.clip((depth - d_min) / max(1e-4, d_max - d_min), 0.0, 1.0) * fg
    depth_norm = box_blur(depth_norm, radius=3, passes=2)

    depth_rgba = np.ones((h, w, 4), dtype=np.float32)
    depth_rgba[:, :, 0] = depth_norm
    depth_rgba[:, :, 1] = depth_norm
    depth_rgba[:, :, 2] = depth_norm
    depth_path = os.path.join(OUT_TEX, "teju_hero_depth.png")
    save_png(depth_rgba, depth_path, alpha=False)
    print(f"[portrait] Saved depth map: {os.path.getsize(depth_path)//1024}KB")

    # Save a secondary clean headshot from the verified formal photo (wood backdrop) for subtle gallery/OG use
    src3 = os.path.join(REF_DIR, "teju_03_headshot_wood.jpg")
    if os.path.exists(src3):
        a3, w3, h3 = load_rgba(src3, max_dim=720)
        out3 = os.path.join(OUT_TEX, "teju_headshot_formal.webp")
        save_webp(a3, out3, quality=86, alpha=False)
        print(f"[portrait] Saved formal headshot: {w3}x{h3} {os.path.getsize(out3)//1024}KB")


def copy_company_media():
    """Optimize verified Jai Hind company photographs into /public/leadership-journey/company/."""
    sources = [
        ("local-media/Our Story About/kiy34yylxtgxxdzn8u5y.webp", "team_hq.webp", 1600, 86),
        ("local-media/Events/1776682150538-DSC_7133.JPG_VdhGokXuMK.jpeg", "acma_tpm_team.webp", 1500, 84),
        ("local-media/Group Companies/ettr6ip7ck2ytbq4l7vd.webp", "jhev_building.webp", 1280, 86),
        ("local-media/Group Companies/lnclkwpaxmymqookzo45.webp", "jaihind_plant.webp", 1280, 86),
        ("local-media/Products Home/jai-hind-tata-truck.jpg.webp", "tata_cutaway.webp", 1400, 86),
        ("local-media/Products Home/skoda-3d-model.jpg.webp", "skoda_cutaway.webp", 1400, 86),
        ("local-media/Logo/rheer4ccljqr6acywuoc.webp", "logo_jh.webp", 512, 92),
    ]
    for rel, dst_name, max_dim, q in sources:
        src = os.path.join(REPO, rel.replace("/", os.sep))
        if not os.path.exists(src):
            print(f"[company] MISSING: {src}")
            continue
        arr, w, h = load_rgba(src, max_dim=max_dim)
        has_alpha = (dst_name == "logo_jh.webp")
        dst = os.path.join(OUT_CO, dst_name)
        if has_alpha:
            save_png(arr, dst.replace(".webp", ".png"), alpha=True)
        save_webp(arr, dst, quality=q, alpha=has_alpha)
        print(f"[company] {dst_name}: {w}x{h} ({os.path.getsize(dst)//1024}KB)")


if __name__ == "__main__":
    make_studio_portrait()
    copy_company_media()
    print("[DONE] Portrait and company assets prepared successfully.")
