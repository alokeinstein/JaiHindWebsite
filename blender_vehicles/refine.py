"""Blender -b -t 6 -P blender_vehicles/refine.py. Keep original masters intact."""
import bpy, math, os, sys
from mathutils import Vector
from pathlib import Path

base = Path(__file__).parent
sys.path.insert(0, str(base))
import build_vehicles as kit

out = base / "daylight"
out.mkdir(exist_ok=True)
models = Path(kit.OUT_MODELS) / "daylight"
models.mkdir(exist_ok=True)
pi = math.pi

def tube(name, points, radius, mat, parent=None):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 1
    curve.resolution_u = 3
    spline = curve.splines.new('POLY')
    spline.points.add(len(points)-1)
    for p, co in zip(spline.points, points):
        p.co = (*co, 1)
    o = bpy.data.objects.new(name, curve)
    kit.link_obj(o, parent or root)
    curve.materials.append(M[mat])
    return o

def trim(size, loc, mat='Trim_MatteBlack', rot=(0,0,0)):
    return kit.box('detail',size,loc,M[mat],rot,bevel=min(size)*.35,parent=root)

def car(half, axle, radius, belt):
    glc = 'glc' in name
    alloy = 'Alloy_Machined' if glc else 'Alloy_Gunmetal'
    if glc:
        for h in [.39,.44,.49,.54]:
            trim((1.02,.025,.029),(0,2.326,h))
        trim((1.32,.1,.13),(0,-2.302,.537),'Paint_PearlWhite')
        trim((1.31,.06,.029),(0,-2.365,.49),alloy)
        for s in [-1,1]:
            for i in range(6):
                trim((.063,.021,.009),(s*(.46+i*.06),-2.338,.974),'LED_TailRed')
            tube('rocker',[(s*.92,-.93,.4),(s*.934,-.25,.432),(s*.925,.95,.44)],.021,'Paint_PearlWhite')
    for side in [-1,1]:
        x = side*half
        for y in ([-.42,.58] if half<.9 else [-1.06,-.11,.91]):
            tube('door gap',[(x,y+.05,.56),(x,y,.73),(x,y,belt)],.006,'Trim_MatteBlack')
        for y in ([-.22] if half<.9 else [-.92,.04]):
            trim((.036,.19,.042),(x,y,belt-.105),alloy)
            trim((.01,.12,.012),(x+side*.018,y,belt-.112))
        for a in (-axle,axle):
            tube('arch',[(side*(half+.012),a+(radius+.058)*math.cos(t*pi/32),radius+(radius+.058)*math.sin(t*pi/32)) for t in range(33)],.028 if glc else .044,'Trim_MatteBlack')
        if glc:
            # Quarter glass, beltline, B and C pillars and window surrounds
            coords=[(-1.82,1.19),(-1.45,1.49),(-1.24,1.54),(.3,1.54),(.84,1.105),(-1.73,1.12)]
            o=kit.extruded_profile_x('quarter',coords,.025,(side*.799,0,0),M['Glass_Tinted'],.008,parent=root)
            tube('brightwork',[(side*.812,y,z) for y,z in coords+[coords[0]]],.012,alloy)
            for y in (-1.18,-.29):
                trim((.03,.065,.42),(side*.813,y,1.32),'Trim_GlossBlack')
            trim((.16,.075,.05),(side*.85,.56,1.132))
            tube('bonnet ridge',[(side*.54,1,1.077),(side*.48,1.72,1.013),(side*.43,2.18,.965)],.009,'Paint_PearlWhite')
            for y in (.6,.78):
                kit.cyl('projector',.05,.05,.027,(side*y,2.288,.868),M[alloy],rot=(pi/2,0,0),parent=root)
            for h in [.46,.5,.54]:
                trim((.276,.024,.009),(side*.69,2.307,h),alloy)
    for w in ['wheel_fl','wheel_fr','wheel_rl','wheel_rr']:
        hub=O[w]
        side=-1 if w.endswith('l') else 1
        width=min(O[w+'_tire'].dimensions)
        if glc and w=='wheel_fl':
            for part in hub.children:
                part.location.x*=-1
        cal=O[w+'_caliper']
        cal.parent=hub.parent
        cal.location+=hub.location
        for i in range(5):
            a=i*2*pi/5
            kit.cyl('lug',.011,.011,.017,(side*width*.45,.042*math.cos(a),.042*math.sin(a)),M[alloy],rot=(0,pi/2,0),segs=8,parent=hub)
        tube('sidewall',[(side*width*.522,radius*.8*math.cos(t*pi/24),radius*.8*math.sin(t*pi/24)) for t in range(49)],.004,'Tire_Rubber',hub)
        for k in [-1,1]:
            tube('tread',[(k*width*.21,radius*math.cos(t*pi/32),radius*math.sin(t*pi/32)) for t in range(65)],.004,'Trim_MatteBlack',hub)
    if glc:
        for o in list(root.children):
            if o.name.startswith('glc_swin'): bpy.data.objects.remove(o,do_unlink=True)
        O['glc_rw'].location=(0,-2.064,1.31)
        O['glc_rw'].rotation_euler.x=-.05
        O['glc_rw'].dimensions.z=.33
        trim((1.49,.26,.046),(0,-1.956,1.507),'Paint_PearlWhite')
        trim((.64,.02,.024),(0,-2.09,1.498),'LED_TailRed')
        trim((1.33,.024,.023),(0,-2.317,1.04),alloy)
        trim((.43,.035,.022),(-.06,-2.105,1.194))
        kit.ring('rear star',.077,.067,.02,(0,-2.31,.954),M[alloy],rot=(pi/2,0,0),parent=root)
        for a in (0,2*pi/3,4*pi/3):
            tube('star',[(0,-2.323,.954),(.07*math.sin(a),-2.323,.954+.07*math.cos(a))],.008,alloy)
        # Round off the greenhouse and body shoulders with sectional deformation.
        for part in ('glc_body','glc_greenhouse'):
            o=O[part]
            import bmesh
            bm=bmesh.new()
            bm.from_mesh(o.data)
            bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=.064,segments=4,affect="EDGES",clamp_overlap=True)
            bmesh.ops.triangulate(bm,faces=bm.faces[:])
            bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=1,use_grid_fill=True)
            for v in bm.verts:
                x,y,z=v.co
                if part=='glc_body':
                    v.co.x*=1+.033*math.sin(pi*max(0,min(1,(z-.38)/.73)))-.07*max(0,abs(y)-1.7)**2
                else:
                    v.co.x*=1+.127*max(0,1-(z-1.06)/.1)-.065*max(0,(z-1.47)/.15)
            bm.to_mesh(o.data)
            bm.free()
    elif half>.9:
        trim((1.54,.036,.52),(0,-2.29,1.535),'Glass_Tinted')
        for s in [-1,1]:
            trim((.052,.22,.59),(s*.94,-1.35,1.54),'Paint_PearlWhite')
    else:
        trim((1.41,.045,.47),(0,-1.67,1.5),'Glass_Tinted')
        for v in O['hardtop_cabin'].data.vertices:
            if v.co.y>.25: v.co.y=.55-.22*(v.co.z-1.16)

def bike():
    root.rotation_euler.y=-.12
    root.location.z=.013
    bpy.data.objects.remove(O['hd_kickstand'],do_unlink=True)
    tube('stand',[(-.12,.03,.31),(-.32,.12,.032),(-.43,.15,.054)],.014,'Metal_Chrome')
    for y in [-.8325,.8325]:
        width=.128 if y<0 else .089
        for i in range(-4,5):
            tube('mudguard',[(i*width/4,y+.385*math.cos(a*pi/36),.338+.385*math.sin(a*pi/36)-.002*i*i) for a in range(7 if y>0 else 12,32)],width/6,'Paint_SilverChrome')
    for y in [-.8325,.8325]:
        for s in (-1,1):
            tube('rim',[(s*(.092 if y<0 else .058),y+.197*math.cos(a*pi/24),.34+.197*math.sin(a*pi/24)) for a in range(49)],.01,'Metal_Chrome')
    for s in [-1,1]:
        tube('frame',[(s*.11,-.82,.335),(s*.12,-.31,.22),(s*.12,.34,.22),(s*.11,.46,.84)],.023,'Trim_GlossBlack')
        tube('seat piping',[(s*.154,-.45+i*.027,.695+i*.003) for i in range(14)],.004,'Metal_Chrome')
        for i in range(10):
            kit.cyl('fin',.112,.112,.007,(0,.08+s*(.038+i*.008),.46+i*.02),M['Metal_Chrome'],rot=(-s*.39,0,0),segs=24,parent=root)
    for i in range(2):
        tube('header',[(.102,.18-i*.19,.61),(.19,.26-i*.23,.56),(.224,.31-i*.23,.49),(.225,.28-i*.23,.39-i*.14),(.225,-.14,.39-i*.14)],.035,'Metal_Chrome')
    for v in O['hd_tank'].data.vertices:
        v.co.x*=1+.55*v.co.y
    O['hd_tank'].rotation_euler.x=.17
    O['hd_tank_console'].rotation_euler.x=.17

def sculpt_body():
    glc='glc' in name
    thar='thar' in name
    if not glc:
        # Sculpted arch extensions with sills and recessed grille mesh.
        half,axle,r,belt=params
        for sign in [-1,1]:
            for y in [-axle,axle]:
                for layer in range(3):
                    tube('flare',[(sign*(half+.025+layer*.036),y+(r+.068)*math.cos(i*pi/32),r+(r+.068)*math.sin(i*pi/32)) for i in range(33)],.047,'Trim_MatteBlack')
            trim((.105,1.45 if thar else 1.98,.075),(sign*(half+.057),0,.375),'Trim_MatteBlack')
            if not thar:
                for i in range(5):
                    trim((.024,.168,.012),(sign*.992,1.06,.88+i*.044),'Alloy_Gunmetal')
        if not thar:
            for i in range(-12,13):
                trim((.009,.015,.094),(i*.04,2.361,1.02),'Alloy_Gunmetal')
    else:
        for sign in [-1,1]:
            tube('shoulder',[(sign*.922,y,.945-.04*y) for y in [-1.82,-1.35,-.5,.5,1.2,1.77]],.012,'Paint_PearlWhite')
            tube('light surround',[(sign*x,2.328,z) for x,z in [(.54,.92),(.79,.93),(.856,.894),(.845,.824),(.59,.806),(.54,.845)]],.011,'LED_DRL_White')
    bpy.context.view_layer.update()

def fair_panels():
    glc='glc' in name
    thar='thar' in name
    # Fair consecutive horizontal sections together, including the trim and lenses.
    # Keep wheel and steering assemblies in their original axle coordinates.
    import bmesh
    bpy.context.view_layer.update()
    for o in list(root.children):
        if o.type!='MESH' or o.name.startswith(('wheel','glc_liner')): continue
        local=o.matrix_local.copy()
        inv=local.inverted()
        bm=bmesh.new()
        bm.from_mesh(o.data)
        edges=[e for e in bm.edges if e.calc_length()>.32]
        if edges:
            bmesh.ops.subdivide_edges(bm,edges=edges,cuts=3,use_grid_fill=True)
        for v in bm.verts:
            x,y,z=local@v.co
            if not glc:
                roof=max(0,min(1,(z-1.17)/.65))
                corner=max(0,(abs(x)-.52)/.48)
                end=max(0,min(1,(abs(y)-(1.46 if thar else 1.99))/.36))
                xx=x*(1-(.047 if thar else .069)*roof-.048*end**2)
                yy=y-math.copysign(.128*corner**2*end,y)
                zz=z+roof*(.035-.055*x*x)
                v.co=inv@Vector((xx,yy,zz))
                continue
            roof=max(0,min(1,(z-1.06)/.58))
            end=max(0,min(1,(abs(y)-1.72)/.62))
            corner=max(0,(abs(x)-.36)/.58)
            tail=max(0,min(1,(-y-1.15)/.82))
            yy=y+tail*(.63*roof-.115*min(1,max(0,(z-1.01)/.09)))-math.copysign(.25*corner**2*end,y)
            xx=x*(1-.138*roof-.102*end**2+.024*math.exp(-((z-.89)/.13)**2))
            zz=z+roof*(.066-.118*x*x-.078*(y+.52)**2)
            if y>.94:
                zz-=.14*end**2*max(0,z-.35)
            v.co=inv@Vector((xx,yy,zz))
        bm.normal_update()
        bm.to_mesh(o.data)
        bm.free()

for name,params in [('mercedes_glc',(.912,1.4365,.375,1.077)),('harley_fatboy',None),('mahindra_thar',(.811,1.225,.415,1.154)),('land_rover_defender',(.962,1.51,.425,1.2))]:
    if "--glc-only" in sys.argv and name!="mercedes_glc": continue
    if "--suv-only" in sys.argv and not params: continue
    bpy.ops.wm.open_mainfile(filepath=str(base/'blend'/(name+'.blend')))
    bpy.context.preferences.filepaths.save_version=0
    scene=bpy.context.scene
    M=bpy.data.materials
    O=bpy.data.objects
    root=next(o for o in O if o.type=='EMPTY' and not o.parent)
    if params:
        car(*params)
        sculpt_body()
    else: bike()
    bpy.context.view_layer.update()
    for o in list(O):
        if o.type=='CURVE':
            mesh=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
            part=bpy.data.objects.new(o.name,mesh)
            kit.link_obj(part,o.parent)
            bpy.data.objects.remove(o,do_unlink=True)
    for o in list(O):
        if o.name.startswith('fender_'):
            bpy.data.objects.remove(o,do_unlink=True)
            continue
        if o.name.startswith('glc_hl'):
            o.location.y=2.207
        if o.name.startswith('glc_drl'):
            o.location.y=2.32
        if o.name.startswith('projector'): o.location.y=2.323
        if o.type=='MESH' and len(o.data.polygons)>5:
            if not o.name.startswith(('wheel','detail','plate','lug')) and len(o.data.polygons)<=24 and min(o.dimensions)>.028:
                bevel=o.modifiers.new('Highlight rolloff','BEVEL')
                bevel.width=min(.095,min(o.dimensions)*.29)
                bevel.segments=2
                bevel.angle_limit=.6
                bevel.harden_normals=True
            o.modifiers.new('Panel normals','WEIGHTED_NORMAL').weight=70
    if params: fair_panels()
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(models/(name+'.glb')),export_apply=True,export_yup=True)
    scene.render.engine='CYCLES'
    scene.cycles.samples=6
    scene.cycles.use_denoising=True
    scene.render.resolution_percentage=70
    span=1 if params else .54
    kit.add_showroom_stage_and_render(scene,name,(4.7*span,5.6*span,2.38*span),(0,0,.85 if params else .62),str(out/(name+'-front.webp')),42)
    cam=scene.camera
    kit.box('floor',(24,24,.1),(0,0,-.05),M['Show_Floor'],bevel=0)
    for shot,loc,target in [('rear',(-4.7*span,-5.6*span,2.6*span),(0,0,.85 if params else .62)),('detail',(2.21,3.52,1.04) if params else (1.58,.13,.67),(.65,1.84,.76) if params else (0,-.14,.46))]:
        cam.location=loc
        cam.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(out/(name+'-'+shot+'.webp'))
        bpy.ops.render.render(write_still=True)
