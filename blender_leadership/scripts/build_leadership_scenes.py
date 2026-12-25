"""
Teju Baghel — Immersive 3D Leadership Journey
Blender 5.3.1 Programmatic 3D Scene Builder, GLB Exporter & Plate Renderer

Builds 5 distinct, cinema-grade editable .blend scenes in blender_leadership/sources/blend/:
  1. 01_roots_geography.blend   -> roots_terrain.glb + renders/roots_hero.webp
  2. 02_foundation_1987.blend   -> foundation_1987.glb + renders/workshop_1987.webp
  3. 03_ev_powertrain.blend     -> ev_powertrain.glb + renders/modern_plant.webp
  4. 04_vision_2035.blend       -> vision_2035.glb + renders/vision_2035.webp
  5. 05_portrait_stage.blend    -> renders/portrait_stage.webp

All visual environments are artistic visualizations designed in a cohesive charcoal,
metallic titanium, warm champagne-gold, and Jai Hind wine/cobalt palette.
"""

import math
import os
import random
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REPO = os.path.abspath(os.path.join(ROOT, ".."))
BLEND_DIR = os.path.join(ROOT, "sources", "blend")
OUT_MODELS = os.path.join(REPO, "frontend", "public", "leadership-journey", "models")
OUT_RENDERS = os.path.join(REPO, "frontend", "public", "leadership-journey", "renders")

FONT_DISPLAY = r"C:\Windows\Fonts\bahnschrift.ttf"
FONT_SERIF = r"C:\Windows\Fonts\georgiab.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"

os.makedirs(BLEND_DIR, exist_ok=True)
os.makedirs(OUT_MODELS, exist_ok=True)
os.makedirs(OUT_RENDERS, exist_ok=True)

rng = random.Random(1987)

# Palette (linear approximations of our sRGB cinema palette)
COL_CHARCOAL = (0.025, 0.028, 0.035, 1.0)
COL_OBSIDIAN = (0.012, 0.014, 0.019, 1.0)
COL_SLATE = (0.075, 0.085, 0.105, 1.0)
COL_TITANIUM = (0.42, 0.45, 0.49, 1.0)
COL_BRUSHED_STEEL = (0.58, 0.61, 0.66, 1.0)
COL_GOLD = (0.82, 0.60, 0.24, 1.0)
COL_GOLD_BRIGHT = (1.0, 0.78, 0.36, 1.0)
COL_COPPER = (0.76, 0.34, 0.14, 1.0)
COL_WINE = (0.48, 0.04, 0.16, 1.0)
COL_COBALT = (0.05, 0.20, 0.48, 1.0)
COL_EV_CYAN = (0.14, 0.62, 0.95, 1.0)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 24
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - High Contrast"
    except Exception:
        scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    world = bpy.data.worlds.new("CinemaWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.008, 0.010, 0.015, 1.0)
        bg.inputs["Strength"].default_value = 0.55
    return scene


def make_mat(name, color, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
    if emission is not None and emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def add_col(name):
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c


def mesh_from_bm(name, bm, mat, col, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False):
    bm.normal_update()
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    col.objects.link(obj)
    if smooth and len(me.polygons):
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.update()
    return obj


def add_box(name, size, loc, mat, col, rot=(0, 0, 0), bevel=0.0):
    sx, sy, sz = size
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((sx, sy, sz, 1.0)))
    if bevel > 0.0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect="EDGES", clamp_overlap=True)
    return mesh_from_bm(name, bm, mat, col, loc, rot, smooth=(bevel > 0.0))


def add_cyl(name, radius, depth, loc, mat, col, rot=(0, 0, 0), segs=32, smooth=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=radius, radius2=radius, depth=depth)
    return mesh_from_bm(name, bm, mat, col, loc, rot, smooth=smooth)


def add_tube_ring(name, r_outer, r_inner, depth, loc, mat, col, rot=(0, 0, 0), segs=48):
    bm = bmesh.new()
    z0, z1 = -depth * 0.5, depth * 0.5
    vo0, vo1, vi0, vi1 = [], [], [], []
    for i in range(segs):
        a = (2.0 * math.pi * i) / segs
        ca, sa = math.cos(a), math.sin(a)
        vo0.append(bm.verts.new((r_outer * ca, r_outer * sa, z0)))
        vo1.append(bm.verts.new((r_outer * ca, r_outer * sa, z1)))
        vi0.append(bm.verts.new((r_inner * ca, r_inner * sa, z0)))
        vi1.append(bm.verts.new((r_inner * ca, r_inner * sa, z1)))
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new((vo0[i], vo0[j], vo1[j], vo1[i]))
        bm.faces.new((vi0[j], vi0[i], vi1[i], vi1[j]))
        bm.faces.new((vo1[i], vo1[j], vi1[j], vi1[i]))
        bm.faces.new((vi0[i], vi0[j], vo0[j], vo0[i]))
    return mesh_from_bm(name, bm, mat, col, loc, rot, smooth=True)


def add_text_3d(name, body, size, extrude, bevel, mat, col, loc=(0, 0, 0), rot=(math.pi * 0.5, 0, 0), font_path=FONT_DISPLAY):
    curve = bpy.data.curves.new(name=name + "_Curve", type="FONT")
    curve.body = body
    curve.size = size
    curve.extrude = extrude
    curve.bevel_depth = bevel
    curve.bevel_resolution = 2
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.space_character = 1.06
    if os.path.exists(font_path):
        curve.font = bpy.data.fonts.load(font_path, check_existing=True)
    tmp = bpy.data.objects.new(name + "_Tmp", curve)
    bpy.context.scene.collection.objects.link(tmp)
    deps = bpy.context.evaluated_depsgraph_get()
    eval_obj = tmp.evaluated_get(deps)
    me = bpy.data.meshes.new_from_object(eval_obj)
    me.name = name
    bpy.context.scene.collection.objects.unlink(tmp)
    bpy.data.objects.remove(tmp)
    bpy.data.curves.remove(curve)
    obj = bpy.data.objects.new(name, me)
    obj.location = loc
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    col.objects.link(obj)
    return obj


def add_camera(loc, target, lens=38.0):
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.lens = lens
    cam_data.clip_start = 0.05
    cam_data.clip_end = 500.0
    cam = bpy.data.objects.new("Camera", cam_data)
    bpy.context.scene.collection.objects.link(cam)
    cam.location = Vector(loc)
    direction = Vector(target) - Vector(loc)
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam
    return cam


def add_light(name, ltype, loc, energy, color=(1, 1, 1), size=2.0, target=None, spot_deg=45.0):
    ld = bpy.data.lights.new(name, type=ltype)
    ld.energy = energy
    ld.color = color
    if ltype == "AREA":
        ld.size = size
    elif ltype == "SPOT":
        ld.spot_size = math.radians(spot_deg)
        ld.spot_blend = 0.45
        ld.shadow_soft_size = size
    obj = bpy.data.objects.new(name, ld)
    obj.location = Vector(loc)
    if target is not None:
        d = Vector(target) - Vector(loc)
        obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(obj)
    return obj


def render_webp(path, w=1280, h=720, quality=86):
    scene = bpy.context.scene
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.quality = quality
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print(f"[render] {os.path.basename(path)} ({os.path.getsize(path)//1024}KB)")


def export_glb(path, export_objects=None):
    bpy.ops.object.select_all(action="DESELECT")
    targets = export_objects if export_objects is not None else [o for o in bpy.data.objects if o.type == "MESH"]
    for o in targets:
        o.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_lights=False,
        export_cameras=False,
        export_texcoords=True,
        export_normals=True,
    )
    print(f"[glb] {os.path.basename(path)} ({os.path.getsize(path)//1024}KB)")


# ==============================================================================
# SCENE 1: CHAPTER 2 — THE ROOTS (Topographic Regional Journey)
# Connects: Faridabad (Haryana) -> Mathura & Barsana (UP) -> Rudrapur (UK)
# ==============================================================================
def build_roots_scene():
    scene = reset_scene()
    col = add_col("Roots")
    mat_terrain = make_mat("Terrain_Obsidian", (0.042, 0.048, 0.062, 1.0), metallic=0.35, roughness=0.58)
    mat_ridge = make_mat("Terrain_GridGold", (0.68, 0.48, 0.18, 1.0), metallic=0.85, roughness=0.3, emission=(0.95, 0.66, 0.22, 1.0), emission_strength=0.45)
    mat_gold = make_mat("Route_Gold", COL_GOLD, metallic=0.92, roughness=0.22, emission=COL_GOLD_BRIGHT, emission_strength=3.6)
    mat_wine = make_mat("Pin_Wine", COL_WINE, metallic=0.6, roughness=0.25, emission=(0.92, 0.16, 0.36, 1.0), emission_strength=3.0)
    mat_metal = make_mat("Mini_Titanium", (0.34, 0.38, 0.44, 1.0), metallic=0.88, roughness=0.32)
    mat_cyan = make_mat("Hub_Cobalt", COL_EV_CYAN, metallic=0.5, roughness=0.2, emission=(0.18, 0.68, 1.0, 1.0), emission_strength=2.8)
    mat_water = make_mat("River_Yamuna", (0.03, 0.12, 0.26, 1.0), metallic=0.75, roughness=0.12)

    # Sculpted topographic relief plate (18m x 12m representing Haryana -> UP -> Uttarakhand foothills)
    nx, ny = 76, 52
    sx, sy = 16.0, 11.0
    bm = bmesh.new()
    verts = []

    def terrain_h(x, y):
        # Foothills / Shivalik range rising toward the north-east (Rudrapur/Uttarakhand)
        h = 0.0
        if y > 1.2 or x > 1.8:
            t = max(0.0, (y - 0.6) * 0.22 + (x - 1.5) * 0.16)
            h += 1.65 * (1.0 - math.exp(-t * t * 0.45)) * (
                0.78 + 0.22 * math.sin(x * 0.95 + 0.4) * math.cos(y * 0.85 - 0.3)
            )
            # Layered Himalayan ridge ripples behind Rudrapur
            h += 0.42 * max(0.0, math.sin(x * 1.45 - y * 0.8)) * max(0.0, (y - 1.8) / 3.8)
        # Gentle river valley carved down the west-central region (Yamuna flowing south-east)
        river_x = -2.2 + 0.42 * y + 0.55 * math.sin(y * 0.55)
        dist_r = abs(x - river_x)
        h -= 0.16 * math.exp(-(dist_r ** 2) / 0.55)
        # Soft rolling Aravalli hills near Faridabad/Barsana
        h += 0.28 * math.exp(-(((x + 4.4) ** 2 + (y + 0.8) ** 2) / 4.2))
        h += 0.32 * math.exp(-(((x + 2.8) ** 2 + (y + 3.2) ** 2) / 2.2))
        # Subtle micro elevation
        h += 0.06 * math.sin(x * 1.9) * math.sin(y * 1.7)
        # Taper softly to zero at frame edges
        edge_x = max(0.0, 1.0 - (abs(x) / (sx * 0.49)) ** 6)
        edge_y = max(0.0, 1.0 - (abs(y) / (sy * 0.49)) ** 6)
        return h * edge_x * edge_y

    for j in range(ny):
        row = []
        y = (j / (ny - 1) - 0.5) * sy
        for i in range(nx):
            x = (i / (nx - 1) - 0.5) * sx
            row.append(bm.verts.new((x, y, terrain_h(x, y))))
        verts.append(row)
    for j in range(ny - 1):
        for i in range(nx - 1):
            bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
    mesh_from_bm("roots_terrain_mesh", bm, mat_terrain, col, smooth=True)

    # Dark architectural plinth rim underneath terrain
    add_box("roots_plinth", (sx + 0.5, sy + 0.5, 0.55), (0, 0, -0.34), make_mat("Plinth_Dark", COL_OBSIDIAN, metallic=0.6, roughness=0.45), col, bevel=0.05)

    # Subtle golden topographic contour latitude ribs
    for row_idx in range(4, ny - 4, 5):
        y = (row_idx / (ny - 1) - 0.5) * sy
        curve = bpy.data.curves.new(f"Contour_{row_idx}", type="CURVE")
        curve.dimensions = "3D"
        curve.bevel_depth = 0.012
        curve.bevel_resolution = 1
        sp = curve.splines.new("POLY")
        pts = [( (i / 48 - 0.5) * sx * 0.94, y, terrain_h((i / 48 - 0.5) * sx * 0.94, y) + 0.02 ) for i in range(49)]
        sp.points.add(len(pts) - 1)
        for k, (px, py, pz) in enumerate(pts):
            sp.points[k].co = (px, py, pz, 1.0)
        tmp = bpy.data.objects.new(f"contour_line_{row_idx}", curve)
        tmp.data.materials.append(mat_ridge)
        bpy.context.scene.collection.objects.link(tmp)
        deps = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(tmp.evaluated_get(deps))
        bpy.context.scene.collection.objects.unlink(tmp)
        bpy.data.objects.remove(tmp)
        bpy.data.curves.remove(curve)
        obj = bpy.data.objects.new(f"contour_{row_idx}", me)
        obj.data.materials.append(mat_ridge)
        col.objects.link(obj)

    # Yamuna river ribbon
    rc = bpy.data.curves.new("Yamuna", type="CURVE")
    rc.dimensions = "3D"
    rc.bevel_depth = 0.075
    rsp = rc.splines.new("POLY")
    rpts = []
    for k in range(40):
        ry = (k / 39 - 0.5) * sy * 0.92
        rx = -2.2 + 0.42 * ry + 0.55 * math.sin(ry * 0.55)
        rpts.append((rx, ry, terrain_h(rx, ry) + 0.03))
    rsp.points.add(len(rpts) - 1)
    for k, (px, py, pz) in enumerate(rpts):
        rsp.points[k].co = (px, py, pz, 1.0)
    rtmp = bpy.data.objects.new("YamunaTmp", rc)
    rtmp.data.materials.append(mat_water)
    bpy.context.scene.collection.objects.link(rtmp)
    deps = bpy.context.evaluated_depsgraph_get()
    rme = bpy.data.meshes.new_from_object(rtmp.evaluated_get(deps))
    bpy.context.scene.collection.objects.unlink(rtmp)
    bpy.data.objects.remove(rtmp)
    bpy.data.curves.remove(rc)
    robj = bpy.data.objects.new("yamuna_river", rme)
    robj.data.materials.append(mat_water)
    col.objects.link(robj)

    # Node coordinates matching approximate relative geography on the plate
    nodes = [
        ("faridabad", (-3.5, -0.45), mat_wine, "birth"),
        ("mathura_barsana", (-1.1, -2.55), mat_gold, "roots"),
        ("rudrapur", (3.65, 2.05), mat_cyan, "hub"),
    ]

    pts3 = []
    for name, (nxp, nyp), nmat, kind in nodes:
        nz = terrain_h(nxp, nyp)
        pts3.append(Vector((nxp, nyp, nz)))
        # Base glowing ring
        add_tube_ring(f"pin_ring_{name}", 0.55, 0.43, 0.05, (nxp, nyp, nz + 0.04), nmat, col, segs=36)
        add_tube_ring(f"pin_ring_outer_{name}", 0.85, 0.80, 0.02, (nxp, nyp, nz + 0.025), mat_ridge, col, segs=40)
        # Vertical beacon spire
        add_cyl(f"pin_spire_{name}", 0.045, 1.35, (nxp, nyp, nz + 0.68), nmat, col, segs=16)
        # Floating diamond cap
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.14)
        mesh_from_bm(f"pin_cap_{name}", bm, nmat, col, loc=(nxp, nyp, nz + 1.44), smooth=False)

        # Symbolic miniature architectural silhouettes
        if kind == "birth":
            # Faridabad: clean industrial workshop silhouettes
            add_box("mini_fbd_1", (0.48, 0.32, 0.24), (nxp - 0.55, nyp + 0.35, nz + 0.12), mat_metal, col, bevel=0.02)
            add_box("mini_fbd_2", (0.30, 0.30, 0.36), (nxp - 0.15, nyp + 0.52, nz + 0.18), mat_metal, col, bevel=0.02)
            add_cyl("mini_fbd_stack", 0.045, 0.58, (nxp - 0.66, nyp + 0.48, nz + 0.29), mat_metal, col, segs=12)
        elif kind == "roots":
            # Mathura & Barsana: symbolic stepped sandstone shrine / ghat arches
            add_box("mini_mth_base", (0.62, 0.48, 0.14), (nxp + 0.55, nyp - 0.25, nz + 0.07), mat_metal, col, bevel=0.02)
            add_box("mini_mth_mid", (0.38, 0.34, 0.24), (nxp + 0.55, nyp - 0.25, nz + 0.26), mat_metal, col, bevel=0.02)
            bm_s = bmesh.new()
            bmesh.ops.create_cone(bm_s, cap_ends=True, segments=8, radius1=0.22, radius2=0.03, depth=0.45)
            mesh_from_bm("mini_mth_spire", bm_s, mat_gold, col, loc=(nxp + 0.55, nyp - 0.25, nz + 0.60), smooth=False)
        else:
            # Rudrapur: modern twin-bay Jai Hind manufacturing campus silhouette
            add_box("mini_rdp_hq", (0.52, 0.42, 0.44), (nxp - 0.58, nyp - 0.32, nz + 0.22), mat_cyan, col, bevel=0.02)
            add_box("mini_rdp_bay1", (0.72, 0.46, 0.28), (nxp + 0.08, nyp - 0.52, nz + 0.14), mat_metal, col, bevel=0.02)
            add_box("mini_rdp_bay2", (0.72, 0.46, 0.28), (nxp + 0.08, nyp + 0.02, nz + 0.14), mat_metal, col, bevel=0.02)

    # Elevated golden journey arc connecting Faridabad -> Mathura/Barsana -> Rudrapur
    def make_arc(name, p0, p1, arch_h, mat):
        ac = bpy.data.curves.new(name, type="CURVE")
        ac.dimensions = "3D"
        ac.bevel_depth = 0.042
        ac.bevel_resolution = 4
        sp = ac.splines.new("POLY")
        steps = 40
        sp.points.add(steps)
        for i in range(steps + 1):
            t = i / float(steps)
            p = p0.lerp(p1, t)
            p.z += math.sin(t * math.pi) * arch_h + 0.12
            sp.points[i].co = (p.x, p.y, p.z, 1.0)
        tmp = bpy.data.objects.new(name + "_tmp", ac)
        tmp.data.materials.append(mat)
        bpy.context.scene.collection.objects.link(tmp)
        deps = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(tmp.evaluated_get(deps))
        bpy.context.scene.collection.objects.unlink(tmp)
        bpy.data.objects.remove(tmp)
        bpy.data.curves.remove(ac)
        obj = bpy.data.objects.new(name, me)
        obj.data.materials.append(mat)
        col.objects.link(obj)

    make_arc("route_arc_1", pts3[0], pts3[1], 1.15, mat_gold)
    make_arc("route_arc_2", pts3[1], pts3[2], 2.05, mat_gold)

    # Dramatic studio lighting
    add_camera((-6.8, -12.6, 8.8), (0.3, 0.2, 0.6), lens=36)
    add_light("Key", "AREA", (6.0, -7.5, 11.0), 1600, (1.0, 0.88, 0.68), size=5.0, target=(0, 0, 0.5))
    add_light("Rim", "AREA", (-9.0, 7.0, 8.5), 1100, (0.35, 0.62, 1.0), size=6.0, target=(0, 0, 0.5))
    add_light("Accent", "POINT", (3.6, 2.0, 3.0), 260, (0.2, 0.7, 1.0))

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, "01_roots_geography.blend"))
    export_glb(os.path.join(OUT_MODELS, "roots_terrain.glb"))
    render_webp(os.path.join(OUT_RENDERS, "roots_hero.webp"), 1280, 720, 84)


# ==============================================================================
# SCENE 2: CHAPTER 3 — THE FOUNDATION (Monumental 1987 & Symbolic Workshop)
# ==============================================================================
def build_foundation_scene():
    scene = reset_scene()
    col = add_col("Foundation")
    mat_floor = make_mat("Concrete_Dark", (0.045, 0.046, 0.052, 1.0), metallic=0.12, roughness=0.42)
    mat_steel = make_mat("Steel_Dark", (0.085, 0.092, 0.105, 1.0), metallic=0.88, roughness=0.36)
    mat_bronze = make_mat("Bronze_1987", (0.86, 0.61, 0.24, 1.0), metallic=0.95, roughness=0.22)
    mat_iron = make_mat("CastIron", (0.14, 0.15, 0.17, 1.0), metallic=0.82, roughness=0.52)
    mat_warm_emit = make_mat("Tungsten_Lamp", (1.0, 0.78, 0.42, 1.0), emission=(1.0, 0.72, 0.30, 1.0), emission_strength=9.0)
    mat_brass_trim = make_mat("Brass_Trim", COL_GOLD, metallic=0.95, roughness=0.20, emission=(0.9, 0.62, 0.2, 1.0), emission_strength=0.4)

    # Workshop floor & architectural plinth
    add_box("workshop_floor", (24.0, 16.0, 0.2), (0, 0, -0.1), mat_floor, col)
    add_box("plinth_1987", (8.2, 2.2, 0.42), (0, 0.4, 0.21), mat_iron, col, bevel=0.05)
    add_box("plinth_trim", (8.32, 2.32, 0.04), (0, 0.4, 0.43), mat_brass_trim, col)

    # Monumental 3D typography: 1987
    t_obj = add_text_3d(
        "year_1987", "1987", size=3.35, extrude=0.34, bevel=0.04,
        mat=mat_bronze, col=col, loc=(0, 0.4, 1.72), font_path=FONT_SERIF
    )

    # Symbolic steel workshop structural portal frames / trusses
    for xi in (-7.2, -3.6, 3.6, 7.2):
        add_box(f"col_back_{xi}", (0.34, 0.34, 6.4), (xi, 4.4, 3.2), mat_steel, col, bevel=0.02)
        add_box(f"col_front_{xi}", (0.28, 0.28, 6.4), (xi, -4.6, 3.2), mat_steel, col, bevel=0.02)
        add_box(f"beam_{xi}", (0.28, 9.2, 0.32), (xi, -0.1, 6.35), mat_steel, col, bevel=0.02)
        # Diagonal gusset braces
        add_box(f"brace_{xi}", (0.14, 1.6, 0.14), (xi, 3.6, 5.55), mat_steel, col, rot=(0.78, 0, 0))

    # Longitudinal gantry rail beam
    add_box("gantry_beam", (18.5, 0.42, 0.42), (0, 2.8, 5.45), mat_steel, col, bevel=0.02)
    add_box("back_wall", (22.0, 0.35, 7.0), (0, 5.2, 3.5), make_mat("Wall_WarmCharcoal", (0.048, 0.044, 0.042, 1.0), metallic=0.1, roughness=0.72), col)

    # Symbolic vintage lathe / press silhouettes flanking the plinth
    # Left: vintage C-frame mechanical press
    add_box("press_base", (1.6, 1.3, 0.55), (-5.2, 1.2, 0.275), mat_iron, col, bevel=0.04)
    add_box("press_col", (0.75, 0.9, 2.1), (-5.4, 1.45, 1.45), mat_iron, col, bevel=0.04)
    add_box("press_head", (1.2, 1.0, 0.72), (-5.1, 1.25, 2.35), mat_iron, col, bevel=0.04)
    add_cyl("press_flywheel", 0.68, 0.18, (-5.78, 1.45, 2.32), mat_bronze, col, rot=(0, math.pi * 0.5, 0), segs=28)

    # Right: precision steel gear stack & workbench
    add_box("bench_top", (2.4, 1.05, 0.10), (5.2, 1.2, 1.05), mat_iron, col, bevel=0.02)
    for lx in (4.2, 6.2):
        for ly in (0.82, 1.58):
            add_box(f"bench_leg_{lx}_{ly}", (0.10, 0.10, 1.0), (lx, ly, 0.5), mat_steel, col)
    add_tube_ring("bench_gear_1", 0.56, 0.28, 0.14, (4.85, 1.22, 1.22), mat_bronze, col, rot=(0, 0, 0), segs=24)
    add_tube_ring("bench_gear_2", 0.36, 0.16, 0.12, (5.72, 1.18, 1.18), mat_steel, col, rot=(0, 0, 0), segs=18)

    # Overhead tungsten pendant lamps
    for lx in (-4.4, 0.0, 4.4):
        add_cyl(f"cord_{lx}", 0.025, 1.55, (lx, 0.5, 5.55), mat_steel, col, segs=8)
        bm_s = bmesh.new()
        bmesh.ops.create_cone(bm_s, cap_ends=False, segments=20, radius1=0.45, radius2=0.14, depth=0.28)
        mesh_from_bm(f"shade_{lx}", bm_s, mat_iron, col, loc=(lx, 0.5, 4.68), smooth=True)
        add_cyl(f"bulb_{lx}", 0.14, 0.10, (lx, 0.5, 4.56), mat_warm_emit, col, segs=12)

    add_camera((-2.6, -10.4, 2.45), (0.0, 0.4, 1.65), lens=34)
    add_light("WarmKey", "SPOT", (0.0, -3.2, 6.2), 3200, (1.0, 0.80, 0.48), size=1.8, target=(0, 0.4, 1.6), spot_deg=72)
    add_light("LeftFill", "AREA", (-6.2, -3.6, 3.8), 1150, (1.0, 0.78, 0.46), size=3.4, target=(-2.6, 0.6, 1.6))
    add_light("LeftLamp", "SPOT", (-4.4, 0.5, 4.5), 1150, (1.0, 0.74, 0.40), size=0.9, target=(-5.2, 1.2, 1.2), spot_deg=70)
    add_light("RightLamp", "SPOT", (4.4, 0.5, 4.5), 1050, (1.0, 0.76, 0.42), size=0.9, target=(5.2, 1.2, 1.1), spot_deg=70)
    add_light("CoolBackRim", "AREA", (6.5, 4.0, 3.8), 750, (0.38, 0.58, 0.92), size=4.0, target=(0, 0.4, 1.7))

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, "02_foundation_1987.blend"))
    export_glb(os.path.join(OUT_MODELS, "foundation_1987.glb"))
    render_webp(os.path.join(OUT_RENDERS, "workshop_1987.webp"), 1280, 720, 84)


# ==============================================================================
# SCENE 3: CHAPTER 4 — LEADERSHIP & EV POWERTRAIN (Explodable CAD Assembly)
# Named parts allow Three.js + GSAP ScrollTrigger to smoothly explode them!
# ==============================================================================
def build_ev_powertrain_scene():
    scene = reset_scene()
    col = add_col("EVPowertrain")

    mat_alu = make_mat("Alu_Machined", (0.64, 0.67, 0.71, 1.0), metallic=0.94, roughness=0.26)
    mat_dark_alu = make_mat("Alu_Anodized", (0.12, 0.14, 0.18, 1.0), metallic=0.88, roughness=0.34)
    mat_copper = make_mat("Copper_Winding", COL_COPPER, metallic=0.96, roughness=0.22)
    mat_titanium = make_mat("Titanium_Shaft", (0.72, 0.74, 0.78, 1.0), metallic=0.98, roughness=0.18)
    mat_gold = make_mat("Gold_Busbar", COL_GOLD, metallic=0.95, roughness=0.22)
    mat_ev_glow = make_mat("EV_CyanGlow", COL_EV_CYAN, metallic=0.3, roughness=0.2, emission=(0.14, 0.68, 1.0, 1.0), emission_strength=4.5)
    mat_wine = make_mat("Caliper_Wine", (0.30, 0.025, 0.08, 1.0), metallic=0.82, roughness=0.22)
    mat_steel = make_mat("Rotor_Steel", (0.48, 0.50, 0.54, 1.0), metallic=0.92, roughness=0.30)

    # All parts centered around (0, 0, 1.45), oriented along the X-axis so exploding along X looks iconic!
    cz = 1.45
    rot_x = (0, math.pi * 0.5, 0)

    # 1. Central finned aluminum motor housing shell
    bm_h = bmesh.new()
    segs = 48
    r_in, r_out, depth = 0.78, 0.90, 1.25
    z0, z1 = -depth * 0.5, depth * 0.5
    vo0, vo1, vi0, vi1 = [], [], [], []
    for i in range(segs):
        a = 2 * math.pi * i / segs
        fin = 0.08 if (i % 2 == 0) else 0.0
        ca, sa = math.cos(a), math.sin(a)
        vo0.append(bm_h.verts.new(((r_out + fin) * ca, (r_out + fin) * sa, z0)))
        vo1.append(bm_h.verts.new(((r_out + fin) * ca, (r_out + fin) * sa, z1)))
        vi0.append(bm_h.verts.new((r_in * ca, r_in * sa, z0)))
        vi1.append(bm_h.verts.new((r_in * ca, r_in * sa, z1)))
    for i in range(segs):
        j = (i + 1) % segs
        bm_h.faces.new((vo0[i], vo0[j], vo1[j], vo1[i]))
        bm_h.faces.new((vi0[j], vi0[i], vi1[i], vi1[j]))
        bm_h.faces.new((vo1[i], vo1[j], vi1[j], vi1[i]))
        bm_h.faces.new((vi0[i], vi0[j], vo0[j], vo0[i]))
    mesh_from_bm("housing_shell", bm_h, mat_dark_alu, col, loc=(0, 0, cz), rot=rot_x, smooth=False)

    # 2. Copper-wound stator core (real radial coil teeth!)
    bm_s = bmesh.new()
    bmesh.ops.create_cone(bm_s, cap_ends=True, segments=36, radius1=0.72, radius2=0.72, depth=0.95)
    # Build as ring instead via add_tube_ring and merge coils
    bm_s.free()
    stator_ring = add_tube_ring("stator_core", 0.74, 0.56, 0.96, (0, 0, cz), mat_alu, col, rot=rot_x, segs=36)
    bm_c = bmesh.new()
    n_coils = 18
    for i in range(n_coils):
        a = 2 * math.pi * i / n_coils
        m = (
            Matrix.Translation((math.cos(a) * 0.61, math.sin(a) * 0.61, 0.0))
            @ Matrix.Rotation(a, 4, "Z")
            @ Matrix.Diagonal((0.16, 0.11, 1.08, 1.0))
        )
        bmesh.ops.create_cube(bm_c, size=1.0, matrix=m)
    mesh_from_bm("stator_copper", bm_c, mat_copper, col, loc=(0, 0, cz), rot=rot_x, smooth=True)

    # 3. Titanium rotor shaft + magnet drum
    add_cyl("rotor_shaft", 0.13, 2.95, (0, 0, cz), mat_titanium, col, rot=rot_x, segs=28)
    add_tube_ring("rotor_drum", 0.44, 0.14, 0.88, (0, 0, cz), mat_dark_alu, col, rot=rot_x, segs=32)
    add_tube_ring("rotor_ring_glow", 0.46, 0.43, 0.08, (0, 0, cz), mat_ev_glow, col, rot=rot_x, segs=32)

    # 4. Rear end-cap bell housing
    add_tube_ring("end_cap_rear", 0.92, 0.16, 0.16, (-0.78, 0, cz), mat_alu, col, rot=rot_x, segs=40)

    # 5. Front end-cap + mounting flange
    add_tube_ring("end_cap_front", 0.92, 0.22, 0.16, (0.78, 0, cz), mat_alu, col, rot=rot_x, segs=40)

    # 6. Planetary reduction gear ring (real toothed silhouette!)
    bm_g = bmesh.new()
    teeth = 24
    for i in range(teeth):
        a = 2 * math.pi * i / teeth
        m = (
            Matrix.Translation((math.cos(a) * 0.56, math.sin(a) * 0.56, 0.0))
            @ Matrix.Rotation(a, 4, "Z")
            @ Matrix.Diagonal((0.12, 0.07, 0.22, 1.0))
        )
        bmesh.ops.create_cube(bm_g, size=1.0, matrix=m)
    mesh_from_bm("gear_ring", bm_g, mat_gold, col, loc=(1.08, 0, cz), rot=rot_x, smooth=False)
    add_tube_ring("gear_ring_body", 0.52, 0.34, 0.20, (1.08, 0, cz), mat_titanium, col, rot=rot_x, segs=32)

    # 7. Automotive ventilated brake rotor + Jai Hind wine caliper
    add_tube_ring("brake_rotor", 0.86, 0.32, 0.075, (1.42, 0, cz), mat_steel, col, rot=rot_x, segs=48)
    add_tube_ring("brake_hat", 0.38, 0.15, 0.16, (1.42, 0, cz), mat_dark_alu, col, rot=rot_x, segs=28)
    add_box("brake_caliper", (0.28, 0.42, 0.68), (1.42, -0.78, cz + 0.18), mat_wine, col, rot=(0.24, 0, 0), bevel=0.05)

    # 8. High-voltage EV battery pack module tray underneath
    add_box("battery_pack_base", (2.65, 1.75, 0.26), (0, 0, 0.22), mat_dark_alu, col, bevel=0.04)
    for cx in (-0.9, -0.3, 0.3, 0.9):
        add_box(f"battery_cell_{cx}", (0.48, 1.48, 0.14), (cx, 0, 0.41), mat_alu, col, bevel=0.02)
    add_box("battery_glow_rail", (2.55, 0.06, 0.05), (0, -0.89, 0.26), mat_ev_glow, col)
    add_box("battery_glow_rail_back", (2.55, 0.06, 0.05), (0, 0.89, 0.26), mat_ev_glow, col)

    # Dark studio render floor (not exported, only for plate render)
    floor = add_box("render_floor", (30, 30, 0.1), (0, 0, -0.05), make_mat("StageFloor", (0.015, 0.018, 0.024, 1.0), metallic=0.5, roughness=0.22), col)

    # Camera framed on dramatic 3/4 view with complete exploded assembly in view
    add_camera((4.5, -5.8, 2.85), (0.65, 0.0, 1.25), lens=36)
    add_light("Key", "AREA", (4.5, -3.5, 4.5), 1100, (0.95, 0.96, 1.0), size=3.5, target=(0, 0, 1.35))
    add_light("GoldRim", "AREA", (-4.5, 3.0, 3.2), 950, (1.0, 0.78, 0.42), size=3.0, target=(0, 0, 1.35))
    add_light("EVCyan", "AREA", (0.0, -2.5, 0.7), 340, (0.20, 0.72, 1.0), size=2.4, target=(0, 0, 1.2))

    # Export clean un-exploded assembly (without render floor!) so JS can animate explosion smoothly
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, "03_ev_powertrain.blend"))
    export_objs = [o for o in bpy.data.objects if o.type == "MESH" and o.name != "render_floor"]
    export_glb(os.path.join(OUT_MODELS, "ev_powertrain.glb"), export_objects=export_objs)

    # Temporarily explode slightly for the fallback WebP hero render!
    offsets = {
        "end_cap_rear": -0.75,
        "stator_core": -0.25,
        "stator_copper": -0.25,
        "rotor_shaft": 0.15,
        "end_cap_front": 0.65,
        "gear_ring": 0.98,
        "gear_ring_body": 0.98,
        "brake_rotor": 1.35,
        "brake_hat": 1.35,
        "brake_caliper": 1.35,
    }
    for n, dx in offsets.items():
        obj = bpy.data.objects.get(n)
        if obj:
            obj.location.x += dx
    render_webp(os.path.join(OUT_RENDERS, "modern_plant.webp"), 1280, 720, 86)


# ==============================================================================
# SCENE 4: CHAPTER 5 — VISION 2035 (Futuristic Industrial Campus & Monument)
# ==============================================================================
def build_vision_2035_scene():
    scene = reset_scene()
    col = add_col("Vision2035")

    mat_plaza = make_mat("Plaza_Obsidian", (0.02, 0.024, 0.032, 1.0), metallic=0.65, roughness=0.22)
    mat_glass = make_mat("Glass_Cobalt", (0.06, 0.22, 0.45, 1.0), metallic=0.92, roughness=0.10)
    mat_steel = make_mat("Tower_Steel", (0.36, 0.40, 0.46, 1.0), metallic=0.90, roughness=0.28)
    mat_gold = make_mat("Monument_Gold", (0.94, 0.72, 0.30, 1.0), metallic=0.96, roughness=0.18)
    mat_gold_glow = make_mat("Gold_Ribbon", (1.0, 0.78, 0.34, 1.0), emission=(1.0, 0.72, 0.28, 1.0), emission_strength=4.2)
    mat_cyan_glow = make_mat("Cyan_Ribbon", (0.20, 0.72, 1.0, 1.0), emission=(0.18, 0.68, 1.0, 1.0), emission_strength=3.6)

    # Reflective obsidian plaza
    add_box("plaza", (36.0, 32.0, 0.2), (0, 2.0, -0.1), mat_plaza, col)

    # Glowing architectural light corridors leading toward the horizon monument
    for sx in (-2.8, 2.8):
        add_box(f"corridor_gold_{sx}", (0.09, 20.0, 0.03), (sx, -1.0, 0.02), mat_gold_glow, col)
    for sx in (-5.6, 5.6):
        add_box(f"corridor_cyan_{sx}", (0.06, 22.0, 0.03), (sx, 0.5, 0.02), mat_cyan_glow, col)

    # Futuristic stepped twin glass HQ towers + skybridge (echoing real Jai Hind HQ elevated to 2035!)
    towers = [
        ("tower_l_1", (3.6, 4.4, 8.8), (-7.2, 6.2, 4.4), mat_glass),
        ("tower_l_2", (2.6, 3.8, 11.4), (-9.6, 7.2, 5.7), mat_steel),
        ("tower_r_1", (3.8, 4.2, 9.6), (7.4, 6.2, 4.8), mat_glass),
        ("tower_r_2", (2.8, 3.6, 12.2), (9.8, 7.4, 6.1), mat_steel),
        ("wing_l", (5.4, 4.8, 3.4), (-6.8, 1.8, 1.7), mat_steel),
        ("wing_r", (5.4, 4.8, 3.4), (6.8, 1.8, 1.7), mat_steel),
    ]
    for name, sz, loc, mat in towers:
        add_box(name, sz, loc, mat, col, bevel=0.06)
        # Edge gold accent stripe
        add_box(name + "_trim", (sz[0] + 0.08, 0.08, 0.12), (loc[0], loc[1] - sz[1] * 0.5, sz[2] - 0.15), mat_gold_glow, col)

    # Sleek elevated connecting bridge
    add_box("skybridge", (11.6, 1.4, 0.65), (0, 6.2, 6.8), mat_glass, col, bevel=0.04)
    add_box("skybridge_glow", (11.6, 0.08, 0.08), (0, 5.48, 6.52), mat_cyan_glow, col)

    # Solar canopy arrays flanking front avenue
    for side in (-1, 1):
        for iy in (-3.2, -1.0, 1.2):
            px = side * 4.8
            add_cyl(f"canopy_post_{side}_{iy}", 0.08, 2.2, (px, iy, 1.1), mat_steel, col, segs=12)
            add_box(f"canopy_panel_{side}_{iy}", (2.4, 1.5, 0.07), (px, iy, 2.25), mat_glass, col, rot=(0.14, 0, 0), bevel=0.01)

    # Distant industrial skyline silhouettes for deep perspective
    for i in range(14):
        bx = (i - 6.5) * 2.5
        if abs(bx) < 5.5:
            continue
        bh = 2.6 + rng.random() * 5.8
        add_box(f"skyline_{i}", (1.8, 2.4, bh), (bx, 13.5 + rng.random() * 2.5, bh * 0.5), make_mat(f"SkyMat_{i}", (0.04, 0.05, 0.07, 1.0), metallic=0.8, roughness=0.35), col)

    # Monumental 3D hero typography: 2035
    add_text_3d(
        "year_2035", "2035", size=3.45, extrude=0.40, bevel=0.045,
        mat=mat_gold, col=col, loc=(0, 3.0, 2.35), font_path=FONT_DISPLAY
    )
    add_box("monument_plinth", (9.2, 2.0, 0.42), (0, 3.0, 0.21), mat_steel, col, bevel=0.04)
    add_box("monument_glow_bar", (9.2, 0.08, 0.07), (0, 1.98, 0.44), mat_gold_glow, col)

    # Framing ring arch behind 2035 (sized cleanly inside frame)
    add_tube_ring("vision_halo", 4.15, 4.03, 0.14, (0, 4.3, 2.35), mat_gold_glow, col, rot=(math.pi * 0.5, 0, 0), segs=64)

    add_camera((0.0, -12.6, 2.55), (0.0, 3.8, 3.05), lens=30)
    add_light("GoldKey", "AREA", (6.0, -5.5, 8.5), 2200, (1.0, 0.84, 0.52), size=6.0, target=(0, 3.0, 2.6))
    add_light("CobaltFill", "AREA", (-8.0, -4.0, 6.0), 1700, (0.28, 0.64, 1.0), size=6.0, target=(0, 4.0, 3.0))
    add_light("TowerBackL", "AREA", (-9.0, 2.0, 8.0), 1400, (0.20, 0.58, 1.0), size=5.0, target=(-7.5, 6.2, 5.5))
    add_light("TowerBackR", "AREA", (9.0, 2.0, 8.0), 1400, (0.20, 0.58, 1.0), size=5.0, target=(7.5, 6.2, 5.5))
    add_light("HorizonGlow", "AREA", (0.0, 11.0, 4.5), 1800, (1.0, 0.72, 0.34), size=10.0, target=(0, 2.0, 2.0))

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, "04_vision_2035.blend"))
    export_glb(os.path.join(OUT_MODELS, "vision_2035.glb"))
    render_webp(os.path.join(OUT_RENDERS, "vision_2035.webp"), 1280, 720, 86)


# ==============================================================================
# SCENE 5: CHAPTERS 1 & 7 — CINEMATIC PORTRAIT ARCHITECTURAL STAGE
# Echoes the vertical slatted office aesthetic from the verified leadership photos
# ==============================================================================
def build_portrait_stage():
    scene = reset_scene()
    col = add_col("PortraitStage")
    mat_back = make_mat("Stage_Back", (0.022, 0.025, 0.032, 1.0), metallic=0.25, roughness=0.65)
    mat_slat = make_mat("Stage_Slat", (0.045, 0.048, 0.058, 1.0), metallic=0.72, roughness=0.38)
    mat_gold_arc = make_mat("Halo_Gold", (0.95, 0.70, 0.28, 1.0), emission=(1.0, 0.70, 0.24, 1.0), emission_strength=1.9)
    mat_wine_arc = make_mat("Halo_Wine", COL_WINE, emission=(0.68, 0.10, 0.24, 1.0), emission_strength=0.95)

    add_box("wall", (26.0, 0.4, 14.0), (0, 3.2, 2.0), mat_back, col)
    # Subtle architectural vertical charcoal slats (like Teju Baghel's real office wall!)
    for i in range(-22, 23):
        add_box(f"slat_{i}", (0.14, 0.22, 14.0), (i * 0.42, 2.95, 2.0), mat_slat, col, bevel=0.01)

    # Restrained halo arch behind where the real 2.5D portrait floats
    add_tube_ring("halo_main", 2.45, 2.415, 0.04, (0.0, 2.35, 1.95), mat_gold_arc, col, rot=(math.pi * 0.5, 0, 0), segs=72)
    add_tube_ring("halo_accent", 2.92, 2.895, 0.025, (0.0, 2.48, 1.95), mat_wine_arc, col, rot=(math.pi * 0.5, 0, 0), segs=72)

    add_camera((0.0, -7.2, 1.95), (0.0, 2.5, 1.95), lens=38)
    add_light("KeyGold", "SPOT", (4.8, -2.5, 4.6), 920, (1.0, 0.80, 0.48), size=2.2, target=(0, 2.5, 2.0), spot_deg=65)
    add_light("CoolRim", "SPOT", (-5.2, -1.8, 3.4), 680, (0.34, 0.56, 0.96), size=2.5, target=(0, 2.5, 2.0), spot_deg=70)

    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, "05_portrait_stage.blend"))
    render_webp(os.path.join(OUT_RENDERS, "portrait_stage.webp"), 1280, 720, 82)


if __name__ == "__main__":
    build_roots_scene()
    build_foundation_scene()
    build_ev_powertrain_scene()
    build_vision_2035_scene()
    build_portrait_stage()
    print("[DONE] All 5 Blender scenes built, GLBs exported, and WebP plates rendered!")
