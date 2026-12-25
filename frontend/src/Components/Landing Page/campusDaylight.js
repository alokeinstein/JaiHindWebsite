import * as T from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { obstacle, cameraAt, pose, footprint, parkedBoxes } from "./campusDrive"

// Merge rigid parts in their parent's local space, keeping steering and wheel pivots.
export function batch(root, campus=false) {
  root.updateMatrixWorld(true)
  const groups=new Map()
  root.traverseVisible(o=>{
    if(!o.isMesh || o.material.transparent || o.name.startsWith('Turbo_Vent')) return
    const pivot=campus ? root : o.parent
    const key=[pivot.id,o.material.id,o.castShadow,Object.keys(o.geometry.attributes).join(),!!o.geometry.index].join('/')
    if(!groups.has(key))groups.set(key,{pivot,parts:[]})
    groups.get(key).parts.push(o)
  })
  for(const {pivot,parts} of groups.values()) {
    if(parts.length<2)continue
    const inverse=pivot.matrixWorld.clone().invert()
    const geo=mergeGeometries(parts.map(o=>o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld))))
    if(!geo)continue
    const mesh=new T.Mesh(geo,parts[0].material)
    mesh.castShadow=parts[0].castShadow
    mesh.receiveShadow=true
    pivot.add(mesh)
    parts.forEach(o=>{o.removeFromParent();o.geometry.dispose()})
  }
}

export function contact(root,w,l) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.filter='blur(9px)'
  ctx.fillStyle='rgba(21,22,24,.84)'
  ctx.fillRect(21,19,86,90)
  const mesh=new T.Mesh(new T.PlaneGeometry(w*1.5,l*1.42),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
  }))
  mesh.rotation.x=-Math.PI/2
  mesh.position.y=.009
  root.add(mesh)
}

export function landscape(model,lightweight) {
  let seed=1729
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const vertices=[],colors=[],boxes=[],clusters=[],hues=[]
  function blade(a,b,dx,dz,tint,brightness) {
    vertices.push(a.x-dx,a.y,a.z-dz,a.x+dx,a.y,a.z+dz,b.x,b.y,b.z)
    const col=new T.Color(tint).multiplyScalar(brightness)
    for (const scale of [.62,.75,1.3])colors.push(col.r*scale,col.g*scale,col.b*scale)
  }
  const grain=new Uint8Array(256*256*4)
  for(let i=0;i<grain.length;i+=4){
    const v=random()
    grain.set([116+random()*24,176+v*79,245,255],i)
  }
  const texture=new T.DataTexture(grain,256,256)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.repeat.set(5,5)
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.needsUpdate=true
  const seen=new Set()
  model.traverse(o=>{
    if(/^Norfolk_Pine_Main/.test(o.name))o.visible=false
    const palm=o.name.match(/^Royal_Palm_([6-9])_/)
    if(palm)o.position.z+=[15.2,16.4,15.4,18.2][Number(palm[1])-6]-16.82
    if(o.name.startsWith('Lawn_Chair_Back_')){
      const side=o.name.endsWith('0')?-1:1
      o.position.x+=side*.51
      o.position.z-=side*.08
    }
  })
  model.updateMatrixWorld(true)
  model.traverseVisible(o=>{
    if(!o.isMesh)return
    const box=new T.Box3().setFromObject(o,true)
    boxes.push(obstacle(o.name,...box.min.toArray(),...box.max.toArray()))
    const c=box.getCenter(new T.Vector3()),r=box.getSize(new T.Vector3()).multiplyScalar(.5)
    const m=o.material
    if(!seen.has(m)){
      seen.add(m)
      if(m.map)m.map.anisotropy=4
      if(/Road_Concrete|Asphalt_Ext|Lawn_|Boundary_Wall|Cabin_White|Roof_PEB|Curb_|Bark|Campus_Concrete|Shed_/.test(m.name)){
        m.roughnessMap=texture
        m.bumpMap=texture
        m.bumpScale=/Lawn/.test(m.name)?.12:.033
      }
      if(m.name==='Road_Concrete')m.color.set('#c5c1bb')
      if(m.name==='Admin_Blue_Glass'){
        m.color.set('#c0e6ff')
        m.metalness=.39
        m.roughness=.16
        m.envMapIntensity=1.65
      }
      if(m.name==='Roof_PEB_Taupe'){m.metalness=.32;m.roughness=.61}
      if(/Tree_Canopy|Hedge/.test(m.name))m.color.set(m.map?'#abb773':'#435829')
    }
    if(o.name.endsWith('_Fronds')){
      o.visible=false
      const phase=random()*6
      for(let j=0;j<19;j++){
        const a=j*2.4+phase, dx=Math.cos(a),dz=Math.sin(a), h=random()
        function frond(t){
          const d=(3.32-h*.98)*t
          return new T.Vector3(c.x+dx*d,c.y+.42+(.96+h)*Math.sin(t*2.58)-1.92*t*t,c.z+dz*d)
        }
        const N=lightweight?17:29
        for(let k=0;k<N;k++){
          const t=k/N, p=frond(t)
          blade(p,frond(t+1.8/N),-dz*.07,dx*.07,0x61712e,.85)
          for(const s of [-1,1]){
            const w=(.36+random()*.15)*Math.sin(Math.PI*t)**.52*s
            blade(p,frond(t+.105).add(new T.Vector3(-dz*w,-.33*Math.abs(w),dx*w)),dx*.084,dz*.084,0x647e32,.64+h*.53+random()*.27)
          }
        }
      }
    }
    if(/Bough_|Topiary_Head|Ent_Plant/.test(o.name)){
      // Leaf sprays around the measured crown, with an open silhouette.
      o.visible=false
      const count=lightweight?90:155
      for(let j=0;j<count;j++){
        const p=new T.Vector3(random()-.5,random()-.5,random()-.5).normalize()
        const a=p.clone().multiply(r).multiplyScalar(.41+random()*.53).add(c)
        const size=r.x*(.55+.29*random())
        const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(random()*3,random()*6,random()*3))
        matrix.scale(new T.Vector3(size,size,1)).setPosition(a)
        clusters.push(matrix)
        hues.push(new T.Color(0x729552).multiplyScalar(.56+.3*p.y+random()*.6))
      }
    }
    if(m.name==='Lawn_Front'){
      for(let j=0;j<(lightweight?2700:11000);j++){
        const a=new T.Vector3(c.x+(random()-.5)*2*r.x,box.max.y,c.z+(random()-.5)*2*r.z)
        blade(a,a.clone().add(new T.Vector3(.028,.016+random()*.04,.016)),.007,.005,0x77914a,.4+random()*.85)
      }
    }
  })
  batch(model,true)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const time={value:0}
  const leaves=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  leaves.onBeforeCompile=shader=>{
    shader.uniforms.windTime=time
    shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.x += min(0.055, position.y*.006)*sin(position.x*.7+position.z+windTime*1.35);')
  }
  const mesh=new T.Mesh(geo,leaves)
  mesh.castShadow=mesh.receiveShadow=true
  model.add(mesh)
  const canvas=document.createElement("canvas")
  canvas.width=canvas.height=512
  const ctx=canvas.getContext("2d")
  ctx.translate(256,256)
  for(let j=0;j<18;j++){
    const a=j*2.4,d=80+random()*102
    ctx.save()
    ctx.rotate(a)
    ctx.strokeStyle='#766449'
    ctx.lineWidth=3
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(d*.7,-24,d,0);ctx.stroke()
    for(let k=0;k<14;k++){
      ctx.save()
      ctx.translate(d*(.38+.043*k),-10)
      ctx.rotate((k%2?1:-1)*(.35+random()*.9))
      const l=38+random()*35
      const grad=ctx.createLinearGradient(0,-13,0,13)
      grad.addColorStop(0,'#607449');grad.addColorStop(.5,'#d5efad');grad.addColorStop(.54,'#8ca16e');grad.addColorStop(1,'#bed58b')
      ctx.fillStyle=grad
      ctx.beginPath();ctx.moveTo(0,0)
      ctx.bezierCurveTo(l*.3,-21,l*.74,-9,l,9)
      ctx.bezierCurveTo(l*.7,5,l*.35,21,0,0)
      ctx.fill();ctx.restore()
    }
    ctx.restore()
  }
  const sprays=new T.MeshLambertMaterial({map:new T.CanvasTexture(canvas),alphaTest:.34,side:T.DoubleSide})
  sprays.onBeforeCompile=leaves.onBeforeCompile
  sprays.customProgramCacheKey=()=>'sprays'
  const canopy=new T.InstancedMesh(new T.PlaneGeometry(),sprays,clusters.length)
  clusters.forEach((matrix,i)=>{canopy.setMatrixAt(i,matrix);canopy.setColorAt(i,hues[i])})
  canopy.castShadow=canopy.receiveShadow=true
  model.add(canopy)
  roses(model,random,lightweight)
  // Thin painted dividers run parallel to each parking bay.
  const paint=new T.MeshStandardMaterial({color:0xe9dfbd,roughness:.86})
  const stripes=new T.InstancedMesh(new T.PlaneGeometry(.084,5.4),paint,5)
  const matrix=new T.Matrix4()
  ;[-6.3,-10.4,-14.7,-18.6,-22.2].forEach((z,i)=>{
    matrix.makeRotationY(i<3 ? 66*Math.PI/180 : -1.18)
    matrix.multiply(new T.Matrix4().makeRotationX(-Math.PI/2))
    stripes.setMatrixAt(i,matrix.setPosition(28.3,.061,z))
  })
  stripes.receiveShadow=true
  model.add(stripes)
  return {boxes,time}
}

export function debugDrive(scene,boxes,result) {
  const group=new T.Group()
  scene.add(group)
  const lines=(points,color)=>group.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color})))
  const volume=(o,color)=>{
    const mesh=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(o.w*2,o.Y-o.y,o.l*2)),new T.LineBasicMaterial({color}))
    mesh.position.set(o.x,(o.Y+o.y)/2,o.z)
    mesh.rotation.y=-o.angle
    group.add(mesh)
  }
  boxes.filter(b=>b.Y>.09).forEach(b=>volume(b,0xe04837))
  parkedBoxes.forEach(b=>volume(b,0xffba38))
  const path=[],camera=[]
  for(let i=0;i<=200;i++){
    const p=i/200,car=pose(p)
    path.push(new T.Vector3(car.x,.18,car.z))
    camera.push(new T.Vector3(...cameraAt(p).slice(0,3)))
    if(i%5===0 && p<.83)volume(footprint(car),0x48ffbc)
  }
  lines(path,0x28ff72)
  lines(camera,0xff47dc)
  console.table(result)
}

export function release(root) {
  root.traverse(o=>{
    if(o.isInstancedMesh)o.dispose()
    o.geometry?.dispose()
    if(o.material){
      for(const value of Object.values(o.material))if(value?.isTexture)value.dispose()
      o.material.dispose()
    }
  })
}

function roses(model,random,lightweight){
  const shrubs=[],flowers=[]
  const transform=new T.Object3D()
  function put(list,x,y,z,sx,sy,sz,color){
    transform.position.set(x,y,z)
    transform.scale.set(sx,sy,sz)
    transform.rotation.set(random()*.5,random()*6,random()*.48)
    transform.updateMatrix()
    list.push([transform.matrix.clone(),new T.Color(color).multiplyScalar(.76+random()*.36)])
  }
  // West wall, gate garden, and the two flanks of the seating lawn.
  for(const [x,z,dx,dz,n,ground] of [
    [-31.16,-.8,0,-.59,65,.04],[-16.8,-1.04,.53,0,14,.14],
    [-16.8,-1.7,.53,0,14,.14],[-16.8,-3.76,.53,0,14,.14],
    [-21.51,-12,0,-.55,10,.14],[-2.42,-12,0,-.55,10,.14]
  ]){
    for(let i=0;i<n;i++){
      const cx=x+i*dx,cz=z+i*dz,h=.36+random()*.18
      const color=[0xe00b2e,0xff739b,0xfff8e6][Math.floor(i/3)%3]
      put(shrubs,cx,ground+h*.46,cz,.42,h*.62,.39,0x305524)
      for(let j=0;j<(lightweight?6:10);j++){
        const a=j*2.4,r=Math.sqrt(random())*.32
        const px=cx+r*Math.cos(a),pz=cz+r*Math.sin(a),py=ground+h+.09*random()-.23*r
        put(shrubs,px,py-.12,pz,.15,.135,.14,0x487431)
        const size=.066+random()*.043
        put(flowers,px,py,pz,size,size,size,color)
      }
    }
  }
  function plant(geo,list){
    const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}),list.length)
    list.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
    m.castShadow=m.receiveShadow=true
    model.add(m)
  }
  plant(new T.IcosahedronGeometry(1,0),shrubs)
  const petals=[]
  for(let j=0;j<10;j++){
    const r=1-j*.085
    const petal=new T.SphereGeometry(r,4,2,-1,2,1.22,1.56)
    petal.scale(1,.72,.72)
    petal.rotateX(.47*r)
    petal.translate(0,.5-.23*r,.14*r)
    petal.rotateY(j*2.4)
    petals.push(petal)
  }
  plant(mergeGeometries(petals),flowers)
}
