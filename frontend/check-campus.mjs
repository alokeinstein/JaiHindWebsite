// Run with Node 22+ from frontend after installing dependencies or from the local preview mirror.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { pose, cameraAt, validate, obstacle, parkedBoxes, footprint, total } from './src/Components/Landing Page/campusDrive.js'
const require = createRequire(new URL(existsSync(new URL('./node_modules/three',import.meta.url))?'./package.json':'../local-ui/package.json',import.meta.url))
const { GLTFLoader }=await import(pathToFileURL(require.resolve('three/examples/jsm/loaders/GLTFLoader.js')))
const {Box3}=await import(pathToFileURL(require.resolve('three').replace('three.cjs','three.module.js')))
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
async function load(file) {
  const b=readFileSync(new URL('./public/models/'+file+'.glb',import.meta.url))
  return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene
}
const campus=await load('jaihind_campus')
const boxes=[]
campus.traverse(o=>{
  if(!o.isMesh || /^(Parked_Car_|Mango_Tree_0|Norfolk_Pine_Main)/.test(o.name))return
  const b=new Box3().setFromObject(o,true)
  const palm=o.name.match(/^Royal_Palm_([6-9])_/)
  if(palm)b.translate({x:0,y:0,z:[15.2,16.4,15.4,18.2][Number(palm[1])-6]-16.82})
  if(o.name.startsWith('Lawn_Chair_Back_')){
    const side=o.name.endsWith('0')?-1:1
    b.translate({x:side*.51,y:0,z:-side*.08})
  }
  boxes.push(obstacle(o.name,...b.min.toArray(),...b.max.toArray()))
})
const cars=['mahindra_thar','land_rover_defender','harley_fatboy','mercedes_glc']
for(const [i,file] of cars.entries()){
  const root=await load('vehicles/daylight/'+file)
  const {w,l,Y}=parkedBoxes[i]||footprint(pose(0))
  for(let j=0;j<=(i===3?60:0);j++){
    if(i===3)for(const s of ['l','r'])root.getObjectByName('steer_f'+s).rotation.y=(j-30)*.02
    const {min,max}=new Box3().setFromObject(root,true)
    assert(Math.max(-min.x,max.x)<=w && Math.max(-min.z,max.z)<=l && max.y-min.y+.055<=Y,file)
  }
}
const result=validate(boxes)
console.log({total,samples:6401,...result})
assert(result.safe)
const rect=(b,color)=>`<rect transform="translate(${b.x} ${b.z}) rotate(${-b.angle*180/Math.PI})" x="${-b.w}" y="${-b.l}" width="${2*b.w}" height="${2*b.l}" fill="${color}"/>`
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-35 -31 71 44" width="1420" height="880"><rect x="-35" y="-31" width="71" height="44" fill="#eeeae0"/>'
for(const o of boxes.filter(b=>b.y<1.8 && b.Y>.09))svg+=rect(o,'#849794')
for(const o of parkedBoxes)svg+=rect(o,'#a22541')
for(let i=0;i<=500;i++)svg+=rect(footprint(pose(i/500)),'#33b493')
svg+=rect(footprint(pose(1)),'#14576b')
for(let i=0;i<=200;i++){
  const [x,,z]=cameraAt(i/200)
  svg+='<circle cx="'+x+'" cy="'+z+'" r=".085" fill="#814ba3"/>'
}
for(const [x,z,label] of [[-31,2,'Gate 01'],[-14,-6,'Driveway'],[3,-18,'Headquarters'],[24,-23,'GLC bay'],[25,-15,'Defender'],[28,-5,'Thar'],[21,-4,'Harley'],[-17,9,'Green = swept vehicle envelope    •    Purple = camera track']])
  svg+='<text font-family="Arial" font-size=".92" fill="#172c3d" x="'+x+'" y="'+z+'">'+label+'</text>'
writeFileSync(new URL('../blender_vehicles/daylight/route.svg',import.meta.url),svg+'</svg>')
