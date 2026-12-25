"""
Jaihind Autotech Manufacturing Campus — Pass 4 Ultra-Realistic Drone-Verified Build
Blender 5.3.1 headless / Python API script.

Coordinate system (Blender Z-up, meters):
  - Public street runs horizontally along X (Y = -7.0, facing south -Y)
  - Gate No. 01 (Main Entrance) is on the LEFT (X = -30.5..-21.5, Y = 0)
  - Gate No. 02 (Car Parking Gate) is on the RIGHT (X = +24.0..+31.8, Y = 0)
  - Stepped Blue Glass Admin HQ sits center-right (X = -1.6..+19.0, Y = 11.2..25.6)
  - Twin massive weathered-taupe PEB factory sheds extend north behind lawn & HQ:
      * West Bay Shed: X = -24.5..-3.0, Y = 22.0..65.0
      * East Bay Shed: X = -2.8..+18.8, Y = 25.6..67.0
"""

import math
import os
import random
import bpy
import bmesh
from mathutils import Vector, Matrix

ROOT = os.path.dirname(os.path.abspath(__file__))
TEX_DIR = os.path.join(ROOT, "textures")
RENDER_DIR = os.path.join(ROOT, "renders")
BLEND_PATH = os.path.join(ROOT, "jaihind_campus.blend")
GLB_PATH = os.path.abspath(os.path.join(ROOT, "..", "frontend", "public", "models", "jaihind_campus.glb"))

FONT_SERIF_BOLD = r"C:\Windows\Fonts\georgiab.ttf"
FONT_SANS_BOLD = r"C:\Windows\Fonts\arialbd.ttf"

os.makedirs(RENDER_DIR, exist_ok=True)
os.makedirs(os.path.dirname(GLB_PATH), exist_ok=True)

rng = random.Random(2026)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1.0
    return scene

def make_collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col

def link_only(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj

def set_smooth(obj, smooth=True):
    if obj.type != 'MESH' or not obj.data.polygons:
        return
    obj.data.polygons.foreach_set("use_smooth", [smooth] * len(obj.data.polygons))
    obj.data.update()

def new_mesh_obj(name, bm, mat, col, location=(0, 0, 0), rotation=(0, 0, 0), smooth=False):
    mesh = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    obj.rotation_euler = rotation
    if mat is not None:
        obj.data.materials.append(mat)
    col.objects.link(obj)
    if smooth:
        set_smooth(obj, True)
    return obj

def box_obj(name, size, loc, mat, col, rot=(0, 0, 0), bevel=0.0, uv_scale=None, smooth=False):
    sx, sy, sz = size
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((sx, sy, sz, 1.0)))
    if bevel > 0.0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect='EDGES', clamp_overlap=True)
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        n = f.normal
        for loop in f.loops:
            co = loop.vert.co
            if abs(n.x) > 0.7:
                u, v = (co.y + sy * 0.5), (co.z + sz * 0.5)
            elif abs(n.y) > 0.7:
                u, v = (co.x + sx * 0.5), (co.z + sz * 0.5)
            else:
                u, v = (co.x + sx * 0.5), (co.y + sy * 0.5)
            if uv_scale is not None:
                u /= uv_scale[0]
                v /= uv_scale[1]
            loop[uv_layer].uv = (u, v)
    return new_mesh_obj(name, bm, mat, col, loc, rot, smooth=smooth)

def quad_sign(name, width, height, loc, normal_dir, mat, col):
    bm = bmesh.new()
    hw, hh = width * 0.5, height * 0.5
    if normal_dir == '-y':
        verts = [(-hw, 0, -hh), (hw, 0, -hh), (hw, 0, hh), (-hw, 0, hh)]
    elif normal_dir == '+y':
        verts = [(hw, 0, -hh), (-hw, 0, -hh), (-hw, 0, hh), (hw, 0, hh)]
    elif normal_dir == '+x':
        verts = [(0, -hw, -hh), (0, hw, -hh), (0, hw, hh), (0, -hw, hh)]
    elif normal_dir == '-x':
        verts = [(0, hw, -hh), (0, -hw, -hh), (0, -hw, hh), (0, hw, hh)]
    else:
        verts = [(-hw, -hh, 0), (hw, -hh, 0), (hw, hh, 0), (-hw, hh, 0)]
    bvs = [bm.verts.new(v) for v in verts]
    face = bm.faces.new(bvs)
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for loop, uv in zip(face.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        loop[uv_layer].uv = uv
    return new_mesh_obj(name, bm, mat, col, loc)

def cyl_obj(name, r1, r2, height, segs, loc, mat, col, rot=(0, 0, 0), smooth=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=segs,
        radius1=r1, radius2=r2, depth=height
    )
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            u = (math.atan2(co.y, co.x) / (2 * math.pi)) + 0.5
            v = (co.z / height) + 0.5
            loop[uv_layer].uv = (u, v)
    return new_mesh_obj(name, bm, mat, col, loc, rot, smooth=smooth)

def organic_blob(name, sx, sy, sz, loc, mat, col, seed=0, amp=0.25, subdiv=2):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z
        n = (
            math.sin(x * 3.3 + seed) * math.cos(y * 2.8 - seed * 0.7)
            + 0.55 * math.sin(z * 4.5 + x * 2.4 + seed * 1.3)
        )
        s = 1.0 + amp * n
        v.co = Vector((x * sx * s, y * sy * s, z * sz * s))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            loop[uv_layer].uv = (co.x * 0.42 + co.z * 0.25, co.y * 0.42 + co.z * 0.25)
    return new_mesh_obj(name, bm, mat, col, loc, smooth=True)

def sag_rope(name, p0, p1, sag, mat, col, radius=0.018):
    bm = bmesh.new()
    segs = 6
    v0, v1 = Vector(p0), Vector(p1)
    pts = [v0.lerp(v1, i / segs) - Vector((0, 0, sag * 4.0 * (i / segs) * (1.0 - i / segs))) for i in range(segs + 1)]
    for i in range(segs):
        a, b = pts[i], pts[i + 1]
        d = b - a
        q = d.normalized().to_track_quat('Z', 'Y')
        m = Matrix.Translation((a + b) * 0.5) @ q.to_matrix().to_4x4() @ Matrix.Diagonal((radius * 2, radius * 2, d.length * 1.04, 1.0))
        bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    return new_mesh_obj(name, bm, mat, col)

def extruded_profile_x(name, profile_yz, width_x, loc, yaw, mat, col, parent=None, bevel=0.04):
    bm = bmesh.new()
    hx = width_x * 0.5
    front = [bm.verts.new((-hx, y, z)) for (y, z) in profile_yz]
    back = [bm.verts.new((hx, y, z)) for (y, z) in profile_yz]
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    n = len(profile_yz)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((front[i], back[i], back[j], front[j]))
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect='EDGES', clamp_overlap=True)
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for loop in f.loops:
            loop[uv_layer].uv = (loop.vert.co.y * 0.5, loop.vert.co.z * 0.5)
    obj = new_mesh_obj(name, bm, mat, col, loc, (0, 0, yaw), smooth=True)
    if parent:
        obj.parent = parent
    return obj

def make_3d_text_mesh(name, text, font_path, size, extrude, bevel, loc, rot, face_mat, side_mat, col, align_x='CENTER', space_char=1.0):
    """Create crisp real 3D typography mesh with dark face & silver/white extruded returns!"""
    cd = bpy.data.curves.new(name + "_Curve", type='FONT')
    cd.body = text
    if os.path.exists(font_path):
        cd.font = bpy.data.fonts.load(font_path, check_existing=True)
    cd.size = size
    cd.extrude = extrude
    cd.bevel_depth = bevel
    cd.bevel_resolution = 1
    cd.align_x = align_x
    cd.align_y = 'CENTER'
    cd.space_character = space_char
    cd.resolution_u = 4

    tmp = bpy.data.objects.new(name + "_Tmp", cd)
    col.objects.link(tmp)
    depsgraph = bpy.context.evaluated_depsgraph_get()
    eval_obj = tmp.evaluated_get(depsgraph)
    mesh = bpy.data.meshes.new_from_object(eval_obj)
    mesh.name = name

    # Clean up temporary curve object
    col.objects.unlink(tmp)
    bpy.data.objects.remove(tmp)
    bpy.data.curves.remove(cd)

    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(face_mat)
    obj.data.materials.append(side_mat)

    # Assign front/back faces -> face_mat (0), extruded return sides -> side_mat (1)
    # Note: In Blender FONT curves, local Z points out of the flat letter face.
    f0 = f1 = 0
    for p in obj.data.polygons:
        if abs(p.normal.z) > 0.5:
            p.material_index = 0
            f0 += 1
        else:
            p.material_index = 1
            f1 += 1
    print(f"LOGO_SLOTS {name}: front_faces={f0} side_faces={f1}")
    obj.data.update()
    col.objects.link(obj)
    return obj

# ---------------------------------------------------------------------------
# PBR Materials
# ---------------------------------------------------------------------------
def load_image(filename):
    path = os.path.join(TEX_DIR, filename)
    img = bpy.data.images.load(path, check_existing=True)
    try:
        img.pack()
    except Exception:
        pass
    return img

def mat_pbr(name, color, roughness=0.65, metallic=0.0, coat=0.0, emit=None, emit_strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in bsdf.inputs and coat > 0:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emit is not None and emit_strength > 0:
        bsdf.inputs["Emission Color"].default_value = (*emit, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    return m

def mat_tex(name, filename, roughness=0.55, metallic=0.0, repeat=(1.0, 1.0), emit_strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = load_image(filename)
    if repeat != (1.0, 1.0):
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (repeat[0], repeat[1], 1.0)
        nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if emit_strength > 0:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    return m

def build_materials():
    M = {}
    M["asphalt"] = mat_tex("Asphalt_Ext", "asphalt_albedo.png", roughness=0.88, repeat=(18.0, 2.5))
    M["road_concrete"] = mat_tex("Road_Concrete", "concrete_road_albedo.png", roughness=0.80)
    M["campus_slab"] = mat_pbr("Campus_Concrete", (0.50, 0.50, 0.47), roughness=0.88)
    M["dust_shoulder"] = mat_pbr("Dust_Shoulder", (0.46, 0.40, 0.32), roughness=0.96)
    M["curb_red"] = mat_pbr("Curb_Red", (0.64, 0.09, 0.09), roughness=0.72)
    M["curb_white"] = mat_pbr("Curb_White", (0.86, 0.86, 0.83), roughness=0.76)
    M["curb_green"] = mat_pbr("Curb_Green", (0.09, 0.40, 0.14), roughness=0.72)
    M["line_white"] = mat_pbr("Road_Line_White", (0.88, 0.88, 0.84), roughness=0.76)
    M["line_yellow"] = mat_pbr("Parking_Line_Yellow", (0.88, 0.64, 0.08), roughness=0.72)
    M["lawn"] = mat_tex("Lawn_Grass", "lawn_grass_albedo.png", roughness=0.95, repeat=(14.0, 14.0))
    M["lawn_front"] = mat_tex("Lawn_Front", "lawn_grass_albedo.png", roughness=0.93, repeat=(3.5, 3.0))
    M["foliage_dark"] = mat_tex("Tree_Canopy_Dark", "foliage_leaf_albedo.png", roughness=0.88, repeat=(2.2, 2.2))
    M["canopy_mid"] = mat_pbr("Tree_Canopy_Mid", (0.042, 0.105, 0.028), roughness=0.90)
    M["canopy_light"] = mat_pbr("Tree_Canopy_Light", (0.068, 0.145, 0.038), roughness=0.88)
    M["canopy_palm"] = mat_pbr("Palm_Frond", (0.045, 0.125, 0.030), roughness=0.82)
    M["pine_green"] = mat_pbr("Pine_Green", (0.032, 0.095, 0.028), roughness=0.90)
    M["hedge"] = mat_tex("Hedge_Green", "foliage_leaf_albedo.png", roughness=0.90, repeat=(1.8, 1.8))
    M["bark"] = mat_pbr("Tree_Bark", (0.18, 0.13, 0.09), roughness=0.94)
    M["palm_trunk"] = mat_tex("Palm_Trunk_Tricolor", "palm_trunk_albedo.png", roughness=0.88)
    M["wall_ext"] = mat_tex("Boundary_Wall", "concrete_wall_albedo.png", roughness=0.86)
    M["cabin_white"] = mat_pbr("Cabin_White", (0.76, 0.76, 0.73), roughness=0.84)
    M["cabin_blue"] = mat_pbr("Cabin_Blue", (0.05, 0.18, 0.44), roughness=0.60)
    M["awning_grey"] = mat_pbr("Awning_Grey", (0.42, 0.46, 0.50), roughness=0.45, metallic=0.48)
    M["awning_poly"] = mat_pbr("Awning_Blue_Poly", (0.10, 0.34, 0.64), roughness=0.20, metallic=0.12, coat=0.65)
    M["canopy_sky_blue"] = mat_pbr("Loading_Canopy_Blue", (0.14, 0.42, 0.74), roughness=0.36, metallic=0.38)
    M["iron_black"] = mat_pbr("Iron_Black", (0.05, 0.055, 0.065), roughness=0.40, metallic=0.82)
    M["metal_silver"] = mat_pbr("Metal_Silver", (0.76, 0.79, 0.82), roughness=0.26, metallic=0.86)
    M["metal_dark"] = mat_pbr("Metal_Dark_Mullion", (0.07, 0.09, 0.12), roughness=0.34, metallic=0.84)
    M["glass_blue"] = mat_tex("Admin_Blue_Glass", "glass_curtain_albedo.png", roughness=0.06, metallic=0.90)
    M["awning_glass"] = mat_pbr("Awning_Single_Glass", (0.08, 0.28, 0.60), roughness=0.06, metallic=0.88, coat=0.9)
    M["shed_white"] = mat_tex("Shed_Corrugated_White", "corrugated_white_albedo.png", roughness=0.50, metallic=0.26)
    M["shed_blue"] = mat_pbr("Shed_Dado_Blue", (0.05, 0.18, 0.42), roughness=0.58, metallic=0.14)
    M["roof_taupe"] = mat_tex("Roof_PEB_Taupe", "peb_roof_taupe.png", roughness=0.68, metallic=0.34)
    M["roof_concrete"] = mat_tex("Roof_Concrete_Slab", "roof_concrete_albedo.png", roughness=0.86, repeat=(4.0, 3.0))
    M["roof_vent"] = mat_pbr("Roof_Vent_Dark", (0.20, 0.19, 0.18), roughness=0.55, metallic=0.55)
    M["skylight"] = mat_pbr("Roof_Skylight", (0.82, 0.86, 0.88), roughness=0.26, emit=(0.86, 0.90, 0.96), emit_strength=0.18)
    M["post_red"] = mat_pbr("Post_Red", (0.68, 0.08, 0.08), roughness=0.44, metallic=0.32)
    M["post_green"] = mat_pbr("Post_Green", (0.08, 0.42, 0.16), roughness=0.48, metallic=0.26)
    M["rope_yellow"] = mat_pbr("Rope_Yellow", (0.86, 0.66, 0.08), roughness=0.82)
    M["terracotta"] = mat_pbr("Terracotta_Pot", (0.54, 0.19, 0.10), roughness=0.84)
    M["wicker"] = mat_pbr("Wicker_Cane", (0.48, 0.32, 0.15), roughness=0.82)
    M["granite"] = mat_pbr("Granite_Black", (0.06, 0.065, 0.075), roughness=0.22, coat=0.6)
    M["lamp_glow"] = mat_pbr("Warm_Lamp_Glow", (1.0, 0.90, 0.68), roughness=0.2, emit=(1.0, 0.84, 0.52), emit_strength=3.5)
    M["warm_white_glow"] = mat_pbr("Lobby_Light_Glow", (1.0, 0.94, 0.82), roughness=0.2, emit=(1.0, 0.90, 0.70), emit_strength=2.2)

    # EXACT official company logo 3D materials — deep glossy charcoal & rich crimson (AgX calibrated!)
    M["logo_charcoal"] = mat_pbr("Logo_Charcoal_Face", (0.018, 0.018, 0.022), roughness=0.22, metallic=0.06, coat=0.75)
    M["logo_red"] = mat_pbr("Logo_Crimson_J", (0.68, 0.028, 0.042), roughness=0.24, metallic=0.02, coat=0.80)
    M["logo_side_white"] = mat_pbr("Logo_Return_White", (0.92, 0.92, 0.90), roughness=0.35, metallic=0.08)

    # Signage textures
    M["sign_main"] = mat_tex("Sign_Main", "main_signboard.png", roughness=0.42, emit_strength=0.05)
    M["sign_gate01"] = mat_tex("Sign_Gate01", "gate_01_sign.png", roughness=0.38)
    M["sign_sews"] = mat_tex("Sign_SEWS", "member_sews_sign.png", roughness=0.38)
    M["sign_security"] = mat_tex("Sign_Security", "security_point_sign.png", roughness=0.38)
    M["sign_dept"] = mat_tex("Sign_DeptBoard", "dept_direction_board.png", roughness=0.40)
    M["sign_safety"] = mat_tex("Sign_SafetyCal", "safety_calendar_board.png", roughness=0.42)
    M["sign_servo"] = mat_tex("Sign_Servo", "servo_sign.png", roughness=0.38)
    M["entrance_glass"] = mat_tex("Entrance_Glass_Decal", "entrance_glass_decal.png", roughness=0.12, metallic=0.45, emit_strength=0.08)
    M["reception_wall"] = mat_tex("Reception_Slat_Wall", "reception_slat_wall.png", roughness=0.48, emit_strength=0.80)

    # Vehicles
    M["car_white"] = mat_pbr("Car_White", (0.90, 0.91, 0.93), roughness=0.16, metallic=0.20, coat=0.92)
    M["car_silver"] = mat_pbr("Car_Silver", (0.58, 0.61, 0.65), roughness=0.20, metallic=0.68, coat=0.88)
    M["car_dark"] = mat_pbr("Car_Dark", (0.10, 0.12, 0.15), roughness=0.18, metallic=0.48, coat=0.90)
    M["car_glass"] = mat_pbr("Car_Glass", (0.04, 0.07, 0.11), roughness=0.06, metallic=0.55, coat=0.9)
    M["tire_rubber"] = mat_pbr("Tire_Rubber", (0.045, 0.045, 0.05), roughness=0.88)
    M["bike_orange"] = mat_pbr("Bike_Orange", (0.86, 0.22, 0.05), roughness=0.20, metallic=0.38, coat=0.85)
    M["bike_grey"] = mat_pbr("Bike_Grey", (0.34, 0.36, 0.40), roughness=0.28, metallic=0.58, coat=0.65)
    M["bike_blue"] = mat_pbr("Bike_Blue", (0.07, 0.20, 0.56), roughness=0.24, metallic=0.48, coat=0.75)
    M["bike_red"] = mat_pbr("Bike_Red", (0.62, 0.06, 0.09), roughness=0.25, metallic=0.42, coat=0.75)
    M["truck_white"] = mat_pbr("Truck_White", (0.86, 0.87, 0.89), roughness=0.32, metallic=0.16, coat=0.5)
    M["fire_red"] = mat_pbr("Fire_Red", (0.76, 0.06, 0.06), roughness=0.28, metallic=0.35)

    # Real Sidcul Neighboring Plants (from drone photo media_1798107399794_2f8a10cc.jpg!)
    M["nbr_grey_wall"] = mat_pbr("Nbr_Grey_Wall", (0.64, 0.65, 0.66), roughness=0.78)
    M["nbr_blue_fascia"] = mat_pbr("Nbr_Blue_Fascia", (0.10, 0.32, 0.64), roughness=0.56, metallic=0.22)
    M["nbr_blue_roof"] = mat_pbr("Nbr_Blue_Roof", (0.42, 0.52, 0.64), roughness=0.62, metallic=0.32)
    M["nbr_brown_roof"] = mat_pbr("Nbr_Brown_Roof", (0.36, 0.34, 0.32), roughness=0.76, metallic=0.22)
    return M

# ---------------------------------------------------------------------------
# Roads, Ground & Zebra Crossings (Exact Drone Layout!)
# ---------------------------------------------------------------------------
def build_ground_and_roads(M, col):
    # Strictly staggered Z-heights and butt-jointed XY edges -> ZERO Z-fighting / flickering anywhere!
    # Terrain top Z = -0.10
    box_obj("Surrounding_Terrain", (320, 280, 0.20), (5, 45, -0.20), M["lawn"], col, uv_scale=(24.0, 24.0))

    # Main public asphalt avenue across bottom (Y = -12.95..-1.45), top Z = +0.025
    box_obj("Exterior_Road", (300, 11.5, 0.12), (5, -7.2, -0.035), M["asphalt"], col, uv_scale=(14.0, 14.0))
    # Shoulders butt-jointed cleanly outside road Y bounds, top Z = +0.005 (2cm below road)
    box_obj("Ext_Shoulder_N", (300, 1.45, 0.10), (5, -0.725, -0.045), M["dust_shoulder"], col)
    box_obj("Ext_Shoulder_S", (300, 2.45, 0.10), (5, -14.175, -0.045), M["dust_shoulder"], col)

    # Side service lanes start cleanly at Y = -1.45 (north edge of Exterior_Road), top Z = +0.012
    box_obj("West_Service_Lane", (7.5, 78.45, 0.10), (-36.2, 37.775, -0.038), M["asphalt"], col, uv_scale=(8.0, 12.0))
    box_obj("East_Service_Lane", (11.0, 88.45, 0.10), (38.8, 42.775, -0.038), M["dust_shoulder"], col)

    # Campus paved plot base slab (X = -32..+33, Y = 0..70), top Z = +0.018
    box_obj("Campus_Slab", (65.0, 70.0, 0.14), (0.5, 35.0, -0.052), M["campus_slab"], col)

    # Internal concrete road network — ALL butt-jointed with ZERO XY overlap, top Z = +0.055
    # 1) Gate 01 entry stub (X=-29.9..-23.1, Y=-1.45..11.4)
    box_obj("Gate01_Entry_Road", (6.8, 12.85, 0.08), (-26.5, 4.975, 0.015), M["road_concrete"], col, uv_scale=(6.0, 6.0))
    # 2) Long East-West Main Driveway (X=-23.1..19.0, Y=5.6..11.4)
    box_obj("Main_Driveway_EW", (42.1, 5.8, 0.08), (-2.05, 8.5, 0.015), M["road_concrete"], col, uv_scale=(8.0, 5.8))
    for x in range(-21, 19, 4):
        box_obj(f"Road_Dash_EW_{x}", (1.8, 0.16, 0.025), (x, 8.5, 0.072), M["line_white"], col)

    # 3) East Car Parking Court (X=19.0..32.6, Y=-1.45..26.0)
    box_obj("Car_Parking_Court", (13.6, 27.45, 0.08), (25.8, 12.275, 0.015), M["road_concrete"], col, uv_scale=(6.0, 6.0))
    # 4) East Two-Wheeler & Service Lane (X=19.0..32.6, Y=26.0..68.0)
    box_obj("East_Side_Lane", (13.6, 42.0, 0.08), (25.8, 47.0, 0.015), M["road_concrete"], col, uv_scale=(6.0, 6.0))
    # Storm drain grate across side lane (top Z = 0.084)
    for i in range(18):
        box_obj(f"Drain_Bar_{i}", (0.42, 0.08, 0.028), (20.2 + i * 0.25, 34.0, 0.070), M["iron_black"], col)
    # Yellow two-wheeler parking bay lines along east wall (top Z = 0.082)
    for i in range(9):
        box_obj(f"Park_Line_{i}", (2.4, 0.08, 0.024), (20.2, 31.5 + i * 1.65, 0.070), M["line_yellow"], col)

    # Yellow/White Zebra Speed-Breaker Crosswalk inside Gate No. 01 (top Z = 0.082)
    for i in range(6):
        mat = M["line_yellow"] if i % 2 == 0 else M["line_white"]
        box_obj(f"Zebra_G1_{i}", (0.72, 2.2, 0.026), (-28.6 + i * 0.85, 2.8, 0.070), mat, col)
    # Yellow/White Zebra Crosswalk inside Gate No. 02 (top Z = 0.082)
    for i in range(6):
        mat = M["line_yellow"] if i % 2 == 0 else M["line_white"]
        box_obj(f"Zebra_G2_{i}", (0.75, 2.1, 0.026), (25.2 + i * 0.90, 2.4, 0.070), mat, col)

    # Front manicured lawn west of Blue Glass HQ (X=-22..-1.8, Y=11.6..21.8)
    box_obj("Front_Lawn", (20.4, 10.6, 0.16), (-11.9, 16.7, 0.06), M["lawn_front"], col, uv_scale=(4.0, 3.0))
    # Front landscaped garden strip between street (Y=0) and EW driveway (Y=5.6)
    box_obj("Front_Boulevard_Strip", (40.5, 5.2, 0.16), (2.2, 2.9, 0.06), M["lawn_front"], col, uv_scale=(6.0, 2.0))

    # Red/white/green sawtooth curbs lining the EW main driveway (DSC_0951!)
    curb_mats = [M["curb_red"], M["curb_white"], M["curb_green"]]
    idx = 0
    for k in range(36):
        cx = -20.5 + k * 0.72
        if cx > 18.0:
            break
        box_obj(f"Curb_N_{idx}", (0.60, 0.26, 0.22), (cx, 11.45, 0.12), curb_mats[idx % 3], col)
        box_obj(f"Curb_S_{idx}", (0.60, 0.26, 0.22), (cx, 5.55, 0.12), curb_mats[idx % 3], col)
        idx += 1

    # Red tubular bollards with sagging yellow safety ropes along driveway
    prev_x = None
    for idx, bx in enumerate(range(-18, 17, 3)):
        cyl_obj(f"Bollard_N_{idx}", 0.035, 0.035, 1.08, 8, (bx, 11.65, 0.54), M["post_red"], col)
        cyl_obj(f"Bollard_S_{idx}", 0.035, 0.035, 1.08, 8, (bx, 5.35, 0.54), M["post_red"], col)
        if prev_x is not None:
            sag_rope(f"Rope_N_{idx}", (prev_x, 11.65, 0.90), (bx, 11.65, 0.90), 0.12, M["rope_yellow"], col)
            sag_rope(f"Rope_S_{idx}", (prev_x, 5.35, 0.90), (bx, 5.35, 0.90), 0.12, M["rope_yellow"], col)
        prev_x = bx

# ---------------------------------------------------------------------------
# Perimeter Walls, Gates 01 & 02, Security Cabin & Signage
# ---------------------------------------------------------------------------
def make_iron_gate_leaf(prefix, x0, x1, y, height, yaw, M, col):
    w = abs(x1 - x0)
    cx = (x0 + x1) * 0.5
    bm = bmesh.new()
    def bar(lx, ly, lz, sx, sy, sz):
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((lx, ly, lz)) @ Matrix.Diagonal((sx, sy, sz, 1.0)))
    bar(0, 0, height - 0.04, w, 0.06, 0.08)
    bar(0, 0, height - 0.52, w, 0.05, 0.06)
    bar(0, 0, 0.42, w, 0.05, 0.06)
    bar(0, 0, 0.12, w, 0.06, 0.08)
    bar(-w * 0.5 + 0.04, 0, height * 0.5, 0.08, 0.08, height)
    bar(w * 0.5 - 0.04, 0, height * 0.5, 0.08, 0.08, height)
    cnt = max(4, int(w / 0.22))
    for i in range(1, cnt):
        bar(-w * 0.5 + i * (w / cnt), 0, height * 0.5 - 0.02, 0.032, 0.032, height - 0.18)
    n_d = max(3, int(w / 0.44))
    dw = w / n_d
    for i in range(n_d):
        px = -w * 0.5 + (i + 0.5) * dw
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((px, 0, height - 0.28)) @ Matrix.Rotation(math.radians(40), 4, 'Y') @ Matrix.Diagonal((0.028, 0.028, 0.62, 1.0)))
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((px, 0, height - 0.28)) @ Matrix.Rotation(math.radians(-40), 4, 'Y') @ Matrix.Diagonal((0.028, 0.028, 0.62, 1.0)))
    return new_mesh_obj(prefix, bm, M["iron_black"], col, (cx, y, 0.08), (0, 0, yaw))

def build_perimeter_and_gates(M, col):
    # East perimeter boundary wall (weathered concrete, barbed wire — DSC_0958!)
    box_obj("Wall_East", (0.35, 70.0, 2.65), (32.4, 35.0, 1.325), M["wall_ext"], col, uv_scale=(4.0, 2.65))
    box_obj("Wall_East_Cap", (0.46, 70.2, 0.12), (32.4, 35.0, 2.7), M["cabin_white"], col)
    # North rear wall
    box_obj("Wall_North", (64.8, 0.35, 2.75), (0.2, 70.0, 1.375), M["wall_ext"], col, uv_scale=(4.0, 2.75))
    box_obj("Wall_North_Cap", (65.0, 0.46, 0.12), (0.2, 70.0, 2.8), M["cabin_white"], col)
    # West wall
    box_obj("Wall_West", (0.35, 70.0, 2.65), (-32.0, 35.0, 1.325), M["wall_ext"], col, uv_scale=(4.0, 2.65))
    # Front south low wall + ornamental black fence sections (starts cleanly RIGHT of security cabin at X=-17.5!)
    box_obj("Wall_South_Low", (40.5, 0.35, 1.25), (2.7, 0.0, 0.625), M["wall_ext"], col, uv_scale=(4.0, 1.25))
    box_obj("Wall_South_Cap", (40.7, 0.44, 0.10), (2.7, 0.0, 1.30), M["cabin_white"], col)
    for x0, x1 in [(-17.4, -10.5), (-10.3, -3.4), (-3.2, 3.8), (4.0, 11.0), (11.2, 18.2), (18.4, 22.8)]:
        make_iron_gate_leaf(f"Front_Fence_{x0:.1f}", x0, x1, 0.0, 1.15, 0.0, M, col)
    # Barbed wire top rails on east wall
    for idx, y in enumerate(range(10, 70, 3)):
        cyl_obj(f"Wire_Post_E_{idx}", 0.025, 0.025, 0.72, 6, (32.4, y, 3.0), M["metal_dark"], col)
    box_obj("Wire_Rail_1", (0.16, 60.0, 0.04), (32.4, 40.0, 3.12), M["metal_dark"], col)
    box_obj("Wire_Rail_2", (0.16, 60.0, 0.04), (32.4, 40.0, 3.34), M["metal_dark"], col)

    # Red fire hydrant standpipes along east wall (DSC_0958)
    for idx, hy in enumerate([30.0, 44.0, 58.0]):
        cyl_obj(f"Hydrant_Pipe_{idx}", 0.075, 0.075, 1.15, 10, (31.7, hy, 0.58), M["fire_red"], col)
        cyl_obj(f"Hydrant_Top_{idx}", 0.11, 0.09, 0.18, 10, (31.7, hy, 1.18), M["fire_red"], col)
        cyl_obj(f"Hydrant_Out_{idx}", 0.06, 0.06, 0.34, 8, (31.5, hy, 0.92), M["fire_red"], col, (0, math.pi * 0.5, 0))

    # --- GATE NO. 01 (Left Main Entrance, X = -31.8..-22.8, Y = 0) ---
    box_obj("G1_Pillar_W", (0.65, 0.65, 2.8), (-31.8, 0.0, 1.4), M["cabin_white"], col)
    box_obj("G1_Pillar_E", (0.34, 0.34, 2.65), (-22.8, 0.0, 1.325), M["iron_black"], col)
    make_iron_gate_leaf("Gate1_Leaf_W1", -31.4, -28.0, 0.0, 2.55, 0.0, M, col)
    # Right leaf swung open inward so camera drives cleanly through!
    make_iron_gate_leaf("Gate1_Leaf_Open", -25.4, -22.9, 1.25, 2.55, math.radians(78), M, col)
    quad_sign("Sign_Gate01", 0.72, 0.48, (-23.15, -0.10, 1.85), '-y', M["sign_gate01"], col)
    quad_sign("Sign_SEWS", 0.54, 0.74, (-22.45, -0.14, 1.72), '-y', M["sign_sews"], col)

    # --- GATE NO. 02 (Right Car Parking Gate, X = +23.2..+32.0, Y = 0) ---
    box_obj("G2_Pillar_W", (0.65, 0.65, 2.8), (23.0, 0.0, 1.4), M["cabin_white"], col)
    box_obj("G2_Pillar_E", (0.65, 0.65, 2.8), (32.2, 0.0, 1.4), M["cabin_white"], col)
    make_iron_gate_leaf("Gate2_Leaf_Closed", 23.4, 27.6, 0.0, 2.45, 0.0, M, col)
    make_iron_gate_leaf("Gate2_Leaf_Open", 28.0, 31.8, 1.6, 2.45, math.radians(76), M, col)

    # --- Security Control Point Cabin (Right side of Gate No. 01!) ---
    cx, cy = -20.2, 2.15
    box_obj("Sec_Cabin_Body", (4.8, 3.8, 3.05), (cx, cy, 1.525), M["cabin_white"], col, bevel=0.03)
    box_obj("Sec_Cabin_Roof", (5.35, 4.4, 0.24), (cx, cy - 0.1, 3.12), M["cabin_blue"], col)
    box_obj("Sec_Awning_Front", (5.1, 1.05, 0.06), (cx, -0.32, 2.66), M["awning_grey"], col, (math.radians(18), 0, 0))
    box_obj("Sec_Awning_Side", (1.2, 3.5, 0.06), (cx - 2.85, cy, 2.55), M["awning_poly"], col, (0, math.radians(-22), 0))
    box_obj("Sec_Door_Frame", (1.02, 0.14, 2.15), (cx - 1.25, 0.22, 1.075), M["cabin_blue"], col)
    box_obj("Sec_Door_Void", (0.86, 0.18, 2.02), (cx - 1.25, 0.20, 1.01), M["iron_black"], col)
    box_obj("Sec_Window_Frame", (1.32, 0.14, 1.12), (cx + 0.78, 0.22, 1.62), M["metal_dark"], col)
    box_obj("Sec_Window_Glass", (1.18, 0.16, 0.98), (cx + 0.78, 0.20, 1.62), M["car_glass"], col)
    for bz in [1.35, 1.62, 1.89]:
        box_obj(f"Sec_Win_Bar_{bz:.2f}", (1.22, 0.03, 0.03), (cx + 0.78, 0.12, bz), M["metal_silver"], col)
    quad_sign("Sign_Security_Point", 0.96, 0.46, (cx - 1.25, 0.18, 2.38), '-y', M["sign_security"], col)
    cyl_obj("Sec_Fire_Ext", 0.09, 0.09, 0.56, 10, (cx + 1.82, 0.14, 1.24), M["fire_red"], col)
    box_obj("Sec_Cooler", (0.68, 0.84, 0.95), (cx + 2.68, 1.75, 1.48), M["awning_grey"], col)
    box_obj("Sec_Blue_Cart", (0.82, 0.58, 0.78), (cx - 2.15, -0.35, 0.46), M["cabin_blue"], col)

    # Iconic roof signboard atop security cabin (corrected exact logo!)
    box_obj("Main_Sign_Box", (5.8, 0.28, 1.46), (cx + 0.1, 0.15, 3.96), M["curb_white"], col)
    quad_sign("Main_Sign_Front", 5.72, 1.40, (cx + 0.1, 0.0, 3.96), '-y', M["sign_main"], col)
    quad_sign("Main_Sign_Back", 5.72, 1.40, (cx + 0.1, 0.30, 3.96), '+y', M["sign_main"], col)
    cyl_obj("Solar_Mast", 0.04, 0.03, 2.35, 8, (cx - 2.65, 0.3, 5.1), M["metal_dark"], col)
    box_obj("Solar_Glow", (0.14, 0.30, 0.06), (cx - 2.65, 0.14, 6.24), M["lamp_glow"], col)

    # Department Direction Board & Safety Calendar facing visitors entering Gate 01!
    for x in [-18.2, -17.1]:
        cyl_obj(f"Dept_Post_{x:.1f}", 0.035, 0.035, 2.35, 8, (x, 12.1, 1.18), M["post_green"], col)
    box_obj("Dept_Board_Box", (1.18, 0.06, 1.72), (-17.65, 12.1, 1.38), M["cabin_blue"], col)
    quad_sign("Dept_Board_Front", 1.12, 1.66, (-17.65, 12.06, 1.38), '-y', M["sign_dept"], col)
    for x in [-15.8, -14.5]:
        cyl_obj(f"Safe_Post_{x:.1f}", 0.035, 0.035, 2.25, 8, (x, 12.1, 1.12), M["post_green"], col)
    box_obj("Safe_Board_Box", (1.35, 0.06, 1.62), (-15.15, 12.1, 1.32), M["curb_white"], col)
    quad_sign("Safe_Board_Front", 1.29, 1.56, (-15.15, 12.06, 1.32), '-y', M["sign_safety"], col)

# ---------------------------------------------------------------------------
# Hero U-Shaped Stepped Blue Glass Admin HQ + EXACT 3D JH AUTOTECH LOGO!
# ---------------------------------------------------------------------------
def build_admin_building(M, col):
    # Matches drone photos (media_1798107399794_2f8a10cc.jpg & media_1798107706685_17f0d420.jpg)!
    # Overall footprint: X = -1.6..+19.0 (20.6m wide), Y = 11.4..25.6 (14.2m deep)
    # Recessed dark-grey concrete flat roof surrounded by tall stepped white-capped parapet walls!
    floor_h = 11.4
    parapet_front_side = 12.6
    parapet_center = 12.0

    # Core glass body (slightly recessed in center between left & right projecting corner wings)
    box_obj("Admin_Core_Glass", (20.2, 13.6, floor_h), (8.7, 18.6, floor_h * 0.5), M["glass_blue"], col, uv_scale=(20.2, floor_h))
    # Left projecting front wing (X = -1.6..+3.0, Y = 11.2..25.6)
    box_obj("Admin_Wing_L_Glass", (4.6, 14.4, floor_h), (0.7, 18.4, floor_h * 0.5), M["glass_blue"], col, uv_scale=(4.6, floor_h))
    # Right projecting front wing (X = +14.4..+19.0, Y = 11.2..25.6)
    box_obj("Admin_Wing_R_Glass", (4.6, 14.4, floor_h), (16.7, 18.4, floor_h * 0.5), M["glass_blue"], col, uv_scale=(4.6, floor_h))
    # Crisp white plinth base
    box_obj("Admin_Plinth", (20.8, 14.6, 0.42), (8.7, 18.4, 0.21), M["curb_white"], col)

    # Recessed dark-grey waterproofed concrete flat roof slab (drone photo!)
    box_obj("Admin_Flat_Roof", (19.6, 13.4, 0.30), (8.7, 18.6, floor_h - 0.1), M["roof_concrete"], col, uv_scale=(6.0, 6.0))
    # Stepped white parapet walls framing the flat roof (signature look in drone shot!)
    box_obj("Parapet_L_Wall", (0.48, 14.4, 1.35), (-1.45, 18.4, floor_h + 0.55), M["cabin_white"], col)
    box_obj("Parapet_R_Wall", (0.48, 14.4, 1.35), (18.85, 18.4, floor_h + 0.55), M["cabin_white"], col)
    box_obj("Parapet_Front_L", (4.6, 0.46, 1.35), (0.7, 11.42, floor_h + 0.55), M["cabin_white"], col)
    box_obj("Parapet_Front_R", (4.6, 0.46, 1.35), (16.7, 11.42, floor_h + 0.55), M["cabin_white"], col)
    box_obj("Parapet_Front_Mid", (11.8, 0.46, 0.85), (8.7, 11.98, floor_h + 0.30), M["cabin_white"], col)
    # Bright crisp aluminum parapet coping trim
    box_obj("Coping_L", (0.58, 14.6, 0.14), (-1.45, 18.4, floor_h + 1.24), M["metal_silver"], col)
    box_obj("Coping_R", (0.58, 14.6, 0.14), (18.85, 18.4, floor_h + 1.24), M["metal_silver"], col)
    box_obj("Coping_Front_L", (4.8, 0.56, 0.14), (0.7, 11.42, floor_h + 1.24), M["metal_silver"], col)
    box_obj("Coping_Front_R", (4.8, 0.56, 0.14), (16.7, 11.42, floor_h + 1.24), M["metal_silver"], col)
    box_obj("Coping_Front_Mid", (11.8, 0.56, 0.14), (8.7, 11.98, floor_h + 0.74), M["metal_silver"], col)

    # Rooftop HVAC condenser units & clean industrial access box
    for idx, rx in enumerate([2.2, 4.2, 13.5, 15.2]):
        box_obj(f"Roof_HVAC_{idx}", (0.95, 1.15, 0.88), (rx, 21.8, floor_h + 0.48), M["cabin_white"], col)
        box_obj(f"Roof_HVAC_Top_{idx}", (0.72, 0.72, 0.08), (rx, 21.8, floor_h + 0.94), M["iron_black"], col)

    # Physical 3D curtain-wall mullions wrapping all exposed blue glass facades
    bm = bmesh.new()
    def mul(x, y, z, sx, sy, sz):
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((x, y, z)) @ Matrix.Diagonal((sx, sy, sz, 1.0)))
    # South front center (Y = 11.8)
    for i in range(9):
        mul(3.0 + i * 1.425, 11.78, floor_h * 0.5, 0.07, 0.08, floor_h)
    for j in range(5):
        mul(8.7, 11.78, 0.4 + j * (floor_h / 4.2), 11.4, 0.08, 0.07)
    # South front left & right projecting wings (Y = 11.18)
    for wx0, wx1 in [(-1.6, 3.0), (14.4, 19.0)]:
        for i in range(4):
            mul(wx0 + i * ((wx1 - wx0) / 3.0), 11.18, floor_h * 0.5, 0.07, 0.08, floor_h)
        for j in range(5):
            mul((wx0 + wx1) * 0.5, 11.18, 0.4 + j * (floor_h / 4.2), wx1 - wx0, 0.08, 0.07)
    # East face (X = 19.02) & West face (X = -1.62)
    for side_x in [19.02, -1.62]:
        for i in range(9):
            mul(side_x, 11.2 + i * (14.4 / 8.0), floor_h * 0.5, 0.08, 0.07, floor_h)
        for j in range(5):
            mul(side_x, 18.4, 0.4 + j * (floor_h / 4.2), 0.08, 14.4, 0.07)
    new_mesh_obj("Admin_Curtain_Mullions", bm, M["metal_dark"], col)

    # Subtle propped-open ground-floor awning windows (mounted flush on glass facade!)
    for ax in [5.4, 12.0]:
        box_obj(f"Awning_Win_S_{ax:.1f}", (1.35, 0.04, 0.72), (ax, 11.68, 2.05), M["awning_glass"], col, (math.radians(14), 0, 0))
    box_obj("Awning_Win_E", (0.04, 1.35, 0.72), (19.12, 15.2, 2.05), M["awning_glass"], col, (0, math.radians(-14), 0))

    # --- EXACT 3D EXTRUDED COMPANY LOGO on Blue Glass Front Facade (media_1798107353109_1da9609a.jpg!) ---
    # Centered high across the recessed cobalt-blue glass curtain wall facing -Y!
    logo_y = 11.66
    logo_rot = (math.pi * 0.5, 0, 0)
    # Dark glossy charcoal serif 'H' with white extruded returns
    make_3d_text_mesh(
        "Logo_3D_H", "H", FONT_SERIF_BOLD,
        size=2.65, extrude=0.11, bevel=0.015,
        loc=(8.7, logo_y, 8.95), rot=logo_rot,
        face_mat=M["logo_charcoal"], side_mat=M["logo_side_white"], col=col
    )
    # Crimson-red serif 'J' overlapping center of 'H' — taller top serif & dipping hook!
    make_3d_text_mesh(
        "Logo_3D_J", "J", FONT_SERIF_BOLD,
        size=2.45, extrude=0.13, bevel=0.015,
        loc=(8.72, logo_y - 0.04, 9.25), rot=logo_rot,
        face_mat=M["logo_red"], side_mat=M["logo_side_white"], col=col
    )
    # Stacked bold "JAI HIND" and "AUTOTECH" with dark charcoal gloss face & crisp white sides!
    make_3d_text_mesh(
        "Logo_3D_JaiHind", "JAI HIND", FONT_SANS_BOLD,
        size=0.92, extrude=0.08, bevel=0.01,
        loc=(8.7, logo_y, 6.95), rot=logo_rot,
        face_mat=M["logo_charcoal"], side_mat=M["logo_side_white"], col=col, space_char=1.08
    )
    make_3d_text_mesh(
        "Logo_3D_Autotech", "AUTOTECH", FONT_SANS_BOLD,
        size=0.92, extrude=0.08, bevel=0.01,
        loc=(8.7, logo_y, 5.98), rot=logo_rot,
        face_mat=M["logo_charcoal"], side_mat=M["logo_side_white"], col=col, space_char=1.06
    )

    # --- Projecting Main Entrance Canopy & Frosted JH Doors (facing -Y toward main road!) ---
    ex = 8.7
    box_obj("Entrance_Canopy", (5.4, 2.05, 0.16), (ex, 10.8, 3.65), M["metal_silver"], col)
    box_obj("Entrance_Step_1", (4.8, 1.65, 0.18), (ex, 10.95, 0.09), M["granite"], col)
    box_obj("Entrance_Step_2", (4.2, 1.25, 0.18), (ex, 11.18, 0.27), M["granite"], col)
    box_obj("Entrance_Frame_L", (0.12, 0.14, 3.3), (ex - 1.32, 11.74, 1.95), M["metal_silver"], col)
    box_obj("Entrance_Frame_R", (0.12, 0.14, 3.3), (ex + 1.32, 11.74, 1.95), M["metal_silver"], col)
    box_obj("Entrance_Frame_Top", (2.76, 0.14, 0.12), (ex, 11.74, 3.55), M["metal_silver"], col)
    quad_sign("Entrance_Glass_Doors", 2.54, 3.18, (ex, 11.72, 1.94), '-y', M["entrance_glass"], col)
    quad_sign("Entrance_Reception_Glow", 1.85, 2.15, (ex, 11.77, 2.0), '-y', M["reception_wall"], col)
    for dx in [-1.5, 0.0, 1.5]:
        cyl_obj(f"Canopy_Light_{dx:.1f}", 0.09, 0.09, 0.03, 10, (ex + dx, 10.7, 3.56), M["warm_white_glow"], col)
    box_obj("Canopy_CCTV_1", (0.10, 0.22, 0.10), (ex - 2.4, 9.95, 3.50), M["curb_white"], col)
    box_obj("Canopy_CCTV_2", (0.10, 0.22, 0.10), (ex + 2.4, 9.95, 3.50), M["curb_white"], col)
    for idx, px in enumerate([ex - 2.15, ex - 1.65, ex + 1.65, ex + 2.15]):
        cyl_obj(f"Ent_Pot_{idx}", 0.16, 0.22, 0.42, 10, (px, 11.3, 0.36), M["terracotta"], col)
        organic_blob(f"Ent_Plant_{idx}", 0.34, 0.34, 0.28, (px, 11.3, 0.72), M["canopy_light"], col, seed=idx * 2.1, amp=0.35, subdiv=2)

# ---------------------------------------------------------------------------
# Twin Massive PEB Factory Sheds (Exact Drone Photo Silhouette!)
# ---------------------------------------------------------------------------
def build_single_peb_bay(prefix, x0, x1, y0, y1, wall_h, ridge_h, M, col, skylights=True, vent_cols=2, vent_rows=7):
    w = x1 - x0
    d = y1 - y0
    cx = (x0 + x1) * 0.5
    cy = (y0 + y1) * 0.5
    dado_h = 2.65
    clad_h = wall_h - dado_h

    box_obj(prefix + "_Dado", (w, d, dado_h), (cx, cy, dado_h * 0.5), M["shed_blue"], col)
    box_obj(prefix + "_Clad", (w, d, clad_h), (cx, cy, dado_h + clad_h * 0.5), M["shed_white"], col, uv_scale=(4.0, 4.0))

    # Gable triangle end walls + weathered warm taupe/brown gabled PEB roof (exact drone look!)
    bm = bmesh.new()
    v0 = bm.verts.new((x0 - 0.35, y0 - 0.35, wall_h))
    v1 = bm.verts.new((cx, y0 - 0.35, wall_h + ridge_h))
    v2 = bm.verts.new((x1 + 0.35, y0 - 0.35, wall_h))
    v3 = bm.verts.new((x0 - 0.35, y1 + 0.35, wall_h))
    v4 = bm.verts.new((cx, y1 + 0.35, wall_h + ridge_h))
    v5 = bm.verts.new((x1 + 0.35, y1 + 0.35, wall_h))
    f_l = bm.faces.new((v0, v1, v4, v3))
    f_r = bm.faces.new((v1, v2, v5, v4))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for face in (f_l, f_r):
        for loop in face.loops:
            co = loop.vert.co
            loop[uv_layer].uv = ((co.x - x0) / 10.0, (co.y - y0) / 10.0)
    new_mesh_obj(prefix + "_Roof", bm, M["roof_taupe"], col)

    # White gable wall triangles
    bm_g = bmesh.new()
    a0 = bm_g.verts.new((x0, y0, wall_h)); a1 = bm_g.verts.new((x1, y0, wall_h)); a2 = bm_g.verts.new((cx, y0, wall_h + ridge_h))
    b0 = bm_g.verts.new((x0, y1, wall_h)); b1 = bm_g.verts.new((x1, y1, wall_h)); b2 = bm_g.verts.new((cx, y1, wall_h + ridge_h))
    bm_g.faces.new((a0, a1, a2))
    bm_g.faces.new((b1, b0, b2))
    new_mesh_obj(prefix + "_Gables", bm_g, M["shed_white"], col)

    # Bright white translucent roof skylight panels in two neat longitudinal rows!
    slope_ang = math.atan2(ridge_h, w * 0.5)
    if skylights:
        for side in (-1, 1):
            for r in range(vent_rows):
                sy = y0 + 4.5 + r * ((d - 9.0) / max(1, vent_rows - 1))
                sx = cx + side * (w * 0.25)
                sz = wall_h + ridge_h * 0.52 + 0.06
                box_obj(f"{prefix}_Sky_{side}_{r}", (3.4, 1.05, 0.06), (sx, sy, sz), M["skylight"], col, (0, -side * slope_ang, 0))

    # Realistic dark industrial roof exhaust turbo/cowl vents (exact drone photo signature!)
    for ci in range(vent_cols):
        vx_off = -w * 0.16 if ci == 0 else w * 0.16
        for ri in range(vent_rows):
            vy = y0 + 5.2 + ri * ((d - 10.4) / max(1, vent_rows - 1))
            vz = wall_h + ridge_h * (1.0 - abs(vx_off) / (w * 0.5)) + 0.42
            cyl_obj(f"{prefix}_VentBase_{ci}_{ri}", 0.52, 0.34, 0.72, 10, (cx + vx_off, vy, vz), M["roof_vent"], col)
            cyl_obj(f"{prefix}_VentCap_{ci}_{ri}", 0.56, 0.56, 0.10, 10, (cx + vx_off, vy, vz + 0.38), M["roof_vent"], col)

    # Ridge cap strip
    box_obj(prefix + "_Ridge", (0.48, d + 0.7, 0.14), (cx, cy, wall_h + ridge_h + 0.06), M["metal_silver"], col)

def build_factory_twin_sheds(M, col):
    # WEST BAY SHED (behind landscaped lawn & blue loading canopy!)
    build_single_peb_bay("Shed_West", -24.5, -2.9, 22.0, 65.0, 8.8, 2.35, M, col, skylights=True, vent_cols=2, vent_rows=4)
    # Iconic sky-blue corrugated loading canopy along front south face of West Bay (drone photo!)
    box_obj("West_Blue_Canopy", (22.6, 5.2, 0.24), (-13.6, 19.8, 5.15), M["canopy_sky_blue"], col, (math.radians(-6), 0, 0))
    for px in [-23.8, -18.5, -13.2, -7.8, -3.2]:
        cyl_obj(f"WCan_Col_{px:.1f}", 0.12, 0.12, 5.1, 8, (px, 17.5, 2.55), M["iron_black"], col)

    # EAST BAY SHED (directly behind the stepped Blue Glass HQ!)
    build_single_peb_bay("Shed_East", -2.7, 18.8, 25.4, 67.0, 9.2, 2.45, M, col, skylights=True, vent_cols=2, vent_rows=8)

    # Structural white pilasters, dark-blue eave trim, shutter door & SERVO booth along East wall (DSC_0958!)
    for y in [30.0, 38.0, 46.0, 54.0, 62.0]:
        box_obj(f"East_Pilaster_{y:.0f}", (0.28, 0.34, 9.2), (18.92, y, 4.6), M["curb_white"], col)
    box_obj("East_Eave_Trim", (0.45, 42.0, 0.38), (19.05, 46.2, 9.3), M["shed_blue"], col)
    box_obj("Shed_Shutter_E", (0.14, 3.6, 3.8), (18.86, 40.5, 1.9), M["awning_grey"], col)
    box_obj("Servo_Booth", (1.65, 2.8, 3.2), (19.65, 45.5, 1.6), M["post_red"], col)
    box_obj("Servo_Roof", (2.1, 3.2, 0.14), (19.75, 45.5, 3.28), M["awning_grey"], col, (0, math.radians(8), 0))
    quad_sign("Sign_Servo", 1.15, 0.56, (20.50, 45.5, 2.35), '+x', M["sign_servo"], col)
    for idx, ay in enumerate([27.5, 28.8]):
        box_obj(f"AC_East_{idx}", (0.45, 0.82, 0.58), (19.08, ay, 3.3), M["cabin_white"], col)

# ---------------------------------------------------------------------------
# Authentic Surrounding Sidcul Neighboring Plants (from drone photo!)
# ---------------------------------------------------------------------------
def build_neighbors(M, col):
    def add_plant(name, x0, x1, y0, y1, h, ridge, wall_mat, roof_mat, fascia_mat=None):
        w, d = x1 - x0, y1 - y0
        cx, cy = (x0 + x1) * 0.5, (y0 + y1) * 0.5
        box_obj(name + "_Body", (w, d, h), (cx, cy, h * 0.5), wall_mat, col)
        if fascia_mat:
            box_obj(name + "_Fascia", (w + 0.3, d + 0.3, 2.4), (cx, cy, h - 1.1), fascia_mat, col)
        bm = bmesh.new()
        v0 = bm.verts.new((x0 - 0.4, y0 - 0.4, h)); v1 = bm.verts.new((cx, y0 - 0.4, h + ridge)); v2 = bm.verts.new((x1 + 0.4, y0 - 0.4, h))
        v3 = bm.verts.new((x0 - 0.4, y1 + 0.4, h)); v4 = bm.verts.new((cx, y1 + 0.4, h + ridge)); v5 = bm.verts.new((x1 + 0.4, y1 + 0.4, h))
        bm.faces.new((v0, v1, v4, v3)); bm.faces.new((v1, v2, v5, v4))
        bm.faces.new((v0, v2, v1)); bm.faces.new((v3, v4, v5))
        new_mesh_obj(name + "_Roof", bm, roof_mat, col)

    # Left/West weathered brown-roofed shed
    add_plant("Nbr_West", -62, -41, 8, 42, 8.2, 2.0, M["nbr_grey_wall"], M["nbr_brown_roof"])
    # North-West shed with bright blue fascia band & blue-grey roof (drone photo upper-left!)
    add_plant("Nbr_NW", -48, -6, 78, 104, 8.6, 2.2, M["nbr_grey_wall"], M["nbr_brown_roof"], M["nbr_blue_fascia"])
    # Far North very long silver-blue plant (drone photo top-center!)
    add_plant("Nbr_North_Long", -26, 46, 118, 144, 9.2, 2.0, M["nbr_grey_wall"], M["nbr_blue_roof"], M["nbr_blue_fascia"])
    # North-East huge modern warehouse with bold royal-blue upper fascia (drone photo upper-right!)
    add_plant("Nbr_NE_Modern", 44, 92, 60, 100, 10.6, 2.6, M["nbr_grey_wall"], M["nbr_brown_roof"], M["nbr_blue_fascia"])

# ---------------------------------------------------------------------------
# Vehicles (Matching Drone Shot & Ground Photos!)
# ---------------------------------------------------------------------------
def build_hatchback(name, loc, yaw, body_mat, M, col):
    root = bpy.data.objects.new(name, None)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    col.objects.link(root)
    body_prof = [(-1.92, 0.28), (-1.96, 0.72), (-1.78, 0.98), (-1.22, 1.48), (0.28, 1.50), (0.86, 1.00), (1.76, 0.84), (1.96, 0.62), (1.92, 0.26)]
    extruded_profile_x(name + "_Shell", body_prof, 1.72, (0, 0, 0), 0, body_mat, col, parent=root, bevel=0.07)
    glass_prof = [(-1.60, 0.98), (-1.16, 1.40), (0.24, 1.42), (0.76, 0.98)]
    extruded_profile_x(name + "_GlassBand", glass_prof, 1.75, (0, 0, 0), 0, M["car_glass"], col, parent=root, bevel=0.03)
    for sx in [-0.82, 0.82]:
        for sy in [-1.22, 1.24]:
            w = cyl_obj(f"{name}_W_{sx:.1f}_{sy:.1f}", 0.32, 0.32, 0.22, 14, (sx, sy, 0.32), M["tire_rubber"], col, (0, math.pi * 0.5, 0))
            w.parent = root
            r = cyl_obj(f"{name}_R_{sx:.1f}_{sy:.1f}", 0.20, 0.20, 0.24, 10, (sx, sy, 0.32), M["metal_silver"], col, (0, math.pi * 0.5, 0))
            r.parent = root

def build_motorcycle(name, loc, yaw, color_mat, M, col, scooter=False):
    root = bpy.data.objects.new(name, None)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    col.objects.link(root)
    wr = 0.24 if scooter else 0.30
    for wy in [-0.66, 0.66]:
        w = cyl_obj(f"{name}_W_{wy:.2f}", wr, wr, 0.10, 12, (0, wy, wr), M["tire_rubber"], col, (0, math.pi * 0.5, 0)); w.parent = root
        r = cyl_obj(f"{name}_R_{wy:.2f}", wr * 0.58, wr * 0.58, 0.115, 10, (0, wy, wr), M["metal_silver"], col, (0, math.pi * 0.5, 0)); r.parent = root
    if scooter:
        prof = [(-0.82, 0.42), (-0.78, 0.78), (-0.08, 0.74), (0.14, 0.30), (0.48, 0.34), (0.60, 0.94), (0.44, 0.98), (0.34, 0.54), (-0.06, 0.42)]
        extruded_profile_x(name + "_Body", prof, 0.42, (0, 0, 0), 0, color_mat, col, parent=root, bevel=0.04)
    else:
        tank = [(-0.08, 0.62), (0.44, 0.64), (0.42, 0.94), (0.04, 0.98), (-0.22, 0.78)]
        extruded_profile_x(name + "_Tank", tank, 0.34, (0, 0, 0), 0, color_mat, col, parent=root, bevel=0.04)
        e = box_obj(name + "_Engine", (0.28, 0.54, 0.40), (0, -0.02, 0.44), M["iron_black"], col); e.parent = root
    s = box_obj(name + "_Seat", (0.30, 0.72, 0.11), (0, -0.38, 0.78), M["iron_black"], col, bevel=0.03, smooth=True); s.parent = root
    b = cyl_obj(name + "_Bar", 0.022, 0.022, 0.66, 6, (0, 0.44, 1.02), M["iron_black"], col, (0, math.pi * 0.5, 0)); b.parent = root

def build_truck(name, loc, yaw, M, col):
    root = bpy.data.objects.new(name, None)
    root.location = loc
    root.rotation_euler = (0, 0, yaw)
    col.objects.link(root)
    for nm, sz, lc, mt in [
        ("_Cargo", (2.35, 5.4, 2.55), (0, -1.2, 2.25), M["truck_white"]),
        ("_Cab", (2.22, 2.1, 2.15), (0, 2.55, 1.85), M["truck_white"]),
        ("_Glass", (1.96, 0.12, 0.82), (0, 3.58, 2.22), M["car_glass"]),
        ("_Chassis", (1.9, 7.2, 0.36), (0, 0.2, 0.82), M["iron_black"]),
    ]:
        p = box_obj(name + nm, sz, lc, mt, col, bevel=0.04); p.parent = root
    for sx in [-1.06, 1.06]:
        for sy in [-2.6, -1.6, 2.4]:
            w = cyl_obj(f"{name}_W_{sx:.1f}_{sy:.1f}", 0.50, 0.50, 0.32, 12, (sx, sy, 0.50), M["tire_rubber"], col, (0, math.pi * 0.5, 0)); w.parent = root

# ---------------------------------------------------------------------------
# Realistic Lush Foliage (Royal Palms, Deep-Olive Mango Trees, Lollipop Shrubs)
# ---------------------------------------------------------------------------
def build_royal_palm(name, loc, height, M, col):
    x, y, z = loc
    lean_x = rng.uniform(-0.04, 0.04)
    lean_y = rng.uniform(-0.04, 0.04)
    cyl_obj(name + "_Trunk", 0.30, 0.17, height, 12, (x, y, z + height * 0.5), M["palm_trunk"], col, (lean_x, lean_y, 0))
    tx = x + math.sin(lean_y) * height * 0.5
    ty = y - math.sin(lean_x) * height * 0.5
    tz = z + height + 0.9
    cyl_obj(name + "_CrownShaft", 0.21, 0.24, 1.1, 10, (tx, ty, z + height + 0.42), M["canopy_palm"], col)
    bm = bmesh.new()
    for tier, (cnt, p_base, l_rng, drop_k) in enumerate([(11, 0.12, (3.0, 3.8), 2.0), (9, 0.50, (2.4, 3.1), 1.25)]):
        for i in range(cnt):
            ang = i * (2 * math.pi / cnt) + tier * 0.32 + rng.uniform(-0.1, 0.1)
            pitch = p_base + rng.uniform(-0.08, 0.12)
            length = rng.uniform(*l_rng)
            prev_l = prev_r = None
            for s in range(6):
                t = s / 5.0
                d = t * length
                drop = -drop_k * (t * t) + math.sin(pitch) * d * 0.85
                w = 0.54 * math.sin(t * math.pi) + 0.05
                px, py = math.cos(ang) * d, math.sin(ang) * d
                nx, ny = -math.sin(ang) * w, math.cos(ang) * w
                vl = bm.verts.new((px + nx, py + ny, drop))
                vr = bm.verts.new((px - nx, py - ny, drop))
                if prev_l is not None:
                    bm.faces.new((prev_l, prev_r, vr, vl))
                prev_l, prev_r = vl, vr
    new_mesh_obj(name + "_Fronds", bm, M["canopy_palm"], col, (tx, ty, tz), smooth=True)

def build_araucaria_pine(name, loc, height, M, col):
    x, y, z = loc
    cyl_obj(name + "_Trunk", 0.24, 0.07, height, 10, (x, y, z + height * 0.5), M["bark"], col)
    bm = bmesh.new()
    for i in range(12):
        t = i / 11.0
        tz = 3.6 + t * (height - 3.8)
        branches = 7 if t < 0.7 else 5
        rad = (1.0 - t * 0.76) * 2.65
        for b in range(branches):
            ang = b * (2 * math.pi / branches) + i * 0.42
            prev_l = prev_r = None
            for s in range(4):
                u = s / 3.0
                d = 0.16 + u * rad
                dz = -0.32 * math.sin(u * math.pi) + 0.52 * (u * u)
                w = (0.36 * (1.0 - t * 0.4)) * (1.0 - u * 0.65)
                px, py = math.cos(ang) * d, math.sin(ang) * d
                nx, ny = -math.sin(ang) * w, math.cos(ang) * w
                vl = bm.verts.new((px + nx, py + ny, tz + dz))
                vr = bm.verts.new((px - nx, py - ny, tz + dz))
                if prev_l is not None:
                    bm.faces.new((prev_l, prev_r, vr, vl))
                prev_l, prev_r = vl, vr
    new_mesh_obj(name + "_Foliage", bm, M["pine_green"], col, (x, y, z), smooth=True)

def build_mango_tree(name, loc, scale, M, col):
    x, y, z = loc
    cyl_obj(name + "_Trunk", 0.34 * scale, 0.20 * scale, 3.0 * scale, 10, (x, y, z + 1.5 * scale), M["bark"], col)
    mats = [M["foliage_dark"], M["canopy_mid"], M["canopy_light"]]
    blobs = [
        (0.0, 0.0, 5.0, 2.5, 2.4, 1.9),
        (-1.6, 0.9, 4.2, 2.0, 1.8, 1.5),
        (1.6, -0.9, 4.4, 1.9, 1.9, 1.5),
        (0.6, 1.7, 4.9, 1.8, 1.7, 1.4),
        (-1.1, -1.5, 4.0, 1.8, 1.7, 1.3),
        (1.2, 1.1, 5.7, 1.5, 1.5, 1.2),
        (-1.2, 1.2, 5.4, 1.6, 1.5, 1.2),
    ]
    for i, (ox, oy, oz, sx, sy, sz) in enumerate(blobs):
        organic_blob(f"{name}_Bough_{i}", sx * scale, sy * scale, sz * scale, (x + ox * scale, y + oy * scale, z + oz * scale), mats[i % 3], col, seed=x * 0.7 + y * 0.3 + i * 1.9, amp=0.28, subdiv=2)

def build_foliage_and_props(M, col):
    # Front boulevard Royal Palms (framing — keeping center sightline to 3D JH AUTOTECH logo completely clear!)
    for i, (px, py, ph) in enumerate([
        (-16.2, 2.6, 8.2), (-10.8, 2.8, 8.8), (-5.2, 2.6, 8.4), (-0.4, 2.8, 9.0),
        (15.8, 2.6, 8.4), (20.2, 2.8, 8.0),
        # Lawn palms (with tricolor painted bands!)
        (-16.5, 15.2, 8.4), (-11.8, 16.4, 9.0), (-6.8, 15.4, 8.2), (-4.2, 18.2, 7.6),
    ]):
        build_royal_palm(f"Royal_Palm_{i}", (px, py, 0.12), ph, M, col)

    # Signature trimmed lollipop shrubs lining front perimeter & lawn edge (drone photo!)
    for idx, x in enumerate(range(-18, 20, 4)):
        cyl_obj(f"Topiary_Stem_{idx}", 0.08, 0.08, 0.9, 6, (x, 4.4, 0.48), M["bark"], col)
        organic_blob(f"Topiary_Head_{idx}", 0.75, 0.75, 0.62, (x, 4.4, 1.32), M["hedge"], col, seed=idx * 1.7, amp=0.22, subdiv=2)

    # Norfolk Island pine near east lawn edge (DSC_0951!)
    build_araucaria_pine("Norfolk_Pine_Main", (-1.8, 13.8, 0.12), 13.8, M, col)

    # Signature lush broad mango trees (front-center left of HQ, along east wall & surrounding Sidcul!)
    for i, (mx, my, ms) in enumerate([
        (1.8, 4.2, 1.15),    # Lush tree right in front of blue HQ corner (drone photo!)
        (33.2, 16.0, 1.25),
        (33.0, 30.0, 1.38),
        (33.2, 42.0, 1.45),
        (33.0, 54.0, 1.38),
        (33.2, 66.0, 1.32),
        (12.0, 74.0, 1.45),
        (-12.0, 74.5, 1.40),
        (-34.2, 18.0, 1.35),
        (-34.0, 42.0, 1.42),
        (-34.2, 62.0, 1.30),
        (-28.0, -16.5, 1.55),  # Street-side south trees
        (10.0, -17.0, 1.85),
        (24.0, -16.5, 1.75),
        (46.0, 26.0, 1.45),
        (52.0, 46.0, 1.50),
    ]):
        build_mango_tree(f"Mango_Tree_{i}", (mx, my, 0.0), ms, M, col)

    # Wicker garden chairs & table on manicured front lawn (DSC_0955)
    tx, ty = -10.8, 14.5
    cyl_obj("Lawn_Table_Base", 0.24, 0.16, 0.46, 12, (tx, ty, 0.36), M["wicker"], col)
    cyl_obj("Lawn_Table_Top", 0.38, 0.38, 0.06, 14, (tx, ty, 0.62), M["wicker"], col)
    for i, (cx, cy, yaw) in enumerate([(tx - 0.85, ty - 0.1, math.radians(-80)), (tx + 0.85, ty + 0.1, math.radians(100))]):
        cyl_obj(f"Lawn_Chair_Base_{i}", 0.28, 0.20, 0.42, 12, (cx, cy, 0.34), M["wicker"], col)
        cyl_obj(f"Lawn_Chair_Seat_{i}", 0.34, 0.34, 0.08, 14, (cx, cy, 0.55), M["wicker"], col)
        box_obj(f"Lawn_Chair_Back_{i}", (0.58, 0.10, 0.52), (cx - math.sin(yaw) * 0.24, cy + math.cos(yaw) * 0.24, 0.82), M["wicker"], col, (0, 0, yaw), bevel=0.04, smooth=True)

    # Streetlamps positioned cleanly clear of all scooters, gates & logo sightlines!
    for i, (lx, ly, dir_x, dir_y) in enumerate([
        (-20.0, 11.4, 0.0, -0.45),
        (-5.8, 11.4, 0.0, -0.45),
        (18.6, 11.4, 0.0, -0.45),
        (31.4, 34.0, -0.45, 0.0),
        (31.4, 52.0, -0.45, 0.0),
        (-31.2, -2.0, 0.0, -0.45),
        (23.5, -2.0, 0.0, -0.45),
    ]):
        cyl_obj(f"Lamp_Pole_{i}", 0.075, 0.055, 6.2, 8, (lx, ly, 3.1), M["metal_dark"], col)
        box_obj(f"Lamp_Arm_{i}", (0.95 if dir_x else 0.08, 0.95 if dir_y else 0.08, 0.08), (lx + dir_x, ly + dir_y, 6.18), M["metal_dark"], col)
        box_obj(f"Lamp_Glow_{i}", (0.42 if dir_x else 0.24, 0.42 if dir_y else 0.24, 0.06), (lx + dir_x * 1.9, ly + dir_y * 1.9, 6.12), M["lamp_glow"], col)

def setup_lighting_and_world(scene):
    world = bpy.data.worlds.new("JH_GoldenHour")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = 'MULTIPLE_SCATTERING'
    if hasattr(sky, 'sun_elevation'):
        sky.sun_elevation = math.radians(28)
        sky.sun_rotation = math.radians(142)
        sky.sun_disc = True
    bg.inputs["Strength"].default_value = 0.20
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    sun_data = bpy.data.lights.new("JH_Sun", type='SUN')
    sun_data.energy = 2.6
    sun_data.color = (1.0, 0.94, 0.84)
    sun_data.angle = math.radians(1.4)
    sun = bpy.data.objects.new("JH_Sun", sun_data)
    sun.rotation_euler = (math.radians(48), math.radians(18), math.radians(-144))
    scene.collection.objects.link(sun)

    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.exposure = -0.35

def add_camera(name, loc, target, lens=26.0, col=None):
    cam_data = bpy.data.cameras.new(name)
    cam_data.lens = lens
    cam_data.clip_start = 0.1
    cam_data.clip_end = 500.0
    cam = bpy.data.objects.new(name, cam_data)
    cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    (col or bpy.context.scene.collection).objects.link(cam)
    return cam

def main():
    scene = reset_scene()
    M = build_materials()

    c_ground = make_collection("01_Ground_Roads")
    c_gate = make_collection("02_Gate_Perimeter")
    c_admin = make_collection("03_Admin_Building")
    c_factory = make_collection("04_Factory_Sheds")
    c_nbr = make_collection("05_Neighbors")
    c_veh = make_collection("06_Vehicles")
    c_fol = make_collection("07_Foliage_Props")
    c_cam = make_collection("08_Cameras")

    build_ground_and_roads(M, c_ground)
    build_perimeter_and_gates(M, c_gate)
    build_admin_building(M, c_admin)
    build_factory_twin_sheds(M, c_factory)
    build_neighbors(M, c_nbr)

    # Gate 01 orange motorcycle (DSC_0949)
    build_motorcycle("Bike_Gate_Orange", (-17.8, -1.6, 0.0), math.radians(64), M["bike_orange"], M, c_veh, scooter=False)
    # 5 angled cars parked in the East Car Parking Court (EXACT match to drone photo!)
    for i, (cx, cy, yaw, mat) in enumerate([
        (29.2, 6.2, math.radians(-110), M["car_white"]),
        (29.0, 9.2, math.radians(-110), M["car_silver"]),
        (28.8, 12.2, math.radians(-110), M["car_white"]),
        (28.6, 15.2, math.radians(-110), M["car_dark"]),
        (28.4, 18.2, math.radians(-110), M["car_white"]),
        (21.8, 22.8, math.radians(-90), M["car_silver"]),
    ]):
        build_hatchback(f"Parked_Car_{i}", (cx, cy, 0.04), yaw, mat, M, c_veh)
    # Two-wheeler row along east wall of East Bay Shed (DSC_0958!)
    b_mats = [M["bike_grey"], M["iron_black"], M["bike_blue"], M["bike_red"], M["bike_grey"], M["iron_black"], M["bike_blue"], M["bike_red"]]
    for i, bm in enumerate(b_mats):
        build_motorcycle(f"Parked_Bike_{i}", (20.4, 31.8 + i * 1.65, 0.04), math.radians(105), bm, M, c_veh, scooter=(i in (0, 4)))
    # Box truck near Gate 01 loading apron
    build_truck("Truck_Loading", (-25.5, 19.2, 0.04), math.radians(180), M, c_veh)

    build_foliage_and_props(M, c_fol)
    setup_lighting_and_world(scene)

    cams = [
        (add_camera("Cam_01_Aerial", (24.0, -48.0, 32.0), (-2.0, 28.0, 4.0), lens=26.0, col=c_cam), "p4_01_aerial.png"),
        (add_camera("Cam_02_Gate", (-24.5, -13.5, 2.5), (-22.0, 8.0, 2.8), lens=24.0, col=c_cam), "p4_02_gate.png"),
        (add_camera("Cam_03_Logo_Close", (8.7, 1.5, 7.6), (8.7, 11.7, 7.6), lens=36.0, col=c_cam), "p4_03_logo_closeup.png"),
        (add_camera("Cam_04_Driveway", (-15.0, 8.4, 2.1), (8.7, 12.2, 5.2), lens=24.0, col=c_cam), "p4_04_driveway.png"),
        (add_camera("Cam_05_HQ_Front", (14.5, 3.0, 3.8), (8.4, 12.0, 5.8), lens=24.0, col=c_cam), "p4_05_hq_front.png"),
        (add_camera("Cam_06_East_Lane", (25.5, 21.5, 2.4), (20.5, 44.0, 4.2), lens=24.0, col=c_cam), "p4_06_east_lane.png"),
        (add_camera("Cam_07_Premises_Top", (8.5, -24.0, 26.0), (0.0, 28.0, 4.5), lens=24.0, col=c_cam), "p4_07_premises.png"),
    ]
    scene.camera = cams[0][0]

    total_verts = sum(len(o.data.vertices) for o in bpy.data.objects if o.type == 'MESH')
    total_tris = sum(sum(max(1, len(p.vertices) - 2) for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH')
    print(f"SCENE_STATS: objects={len(bpy.data.objects)} verts={total_verts} tris={total_tris}")

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print(f"SAVED_BLEND: {BLEND_PATH}")

    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.image_settings.file_format = 'PNG'
    if hasattr(scene, 'eevee') and hasattr(scene.eevee, 'taa_render_samples'):
        scene.eevee.taa_render_samples = 24
    for cam, fn in cams:
        scene.camera = cam
        scene.render.filepath = os.path.join(RENDER_DIR, fn)
        bpy.ops.render.render(write_still=True)
        print(f"RENDERED: {fn}")

    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.data.objects:
        if o.type in ('MESH', 'EMPTY'):
            o.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=GLB_PATH,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_yup=True,
    )
    print(f"EXPORTED_GLB: {GLB_PATH} ({os.path.getsize(GLB_PATH) / (1024 * 1024):.2f} MB)")

if __name__ == "__main__":
    main()
