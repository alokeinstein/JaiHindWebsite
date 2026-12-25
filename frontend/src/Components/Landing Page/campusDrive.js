// Metres in glTF coordinates. Heading zero points north (-Z).
export const parked = [
  ["thar", 28.4, -8.2, 66, 1.04, 2.06, 1.96],
  ["defender", 28.4, -12.6, 66, 1.15, 2.61, 2.12],
  ["harley", 25.6, -5.9, 42, .73, 1.23, 1.45],
]
const wb = 2.873
const halfWidth = 1.14
const halfLength = 2.41
const step = .02
const samples = []
let x = -26.25, z = 8, heading = 0, distance = 0
const roll = [0,0,0,0]

// Integrate the rear axle with linear curvature ramps at both ends of a bend.
function segment(length, turn = 0) {
  const count = Math.ceil(length / step)
  const ds = length / count
  const ramp = Math.round(1 / ds)
  for (let i=0; i<count; i++) {
    const k = turn ? turn * Math.min(1,(i+.5)/ramp,(count-i-.5)/ramp) / (length-ramp*ds) : 0
    samples.push({x,z,heading,distance,k,roll:[...roll]})
    x += ds * Math.sin(heading+k*ds/2)
    z -= ds * Math.cos(heading+k*ds/2)
    heading += k*ds
    distance += ds
    for (let j=0;j<4;j++) {
      const along = 1 - (j%2 ? .81 : -.81)*k
      roll[j] -= ds * Math.hypot(along,j<2 ? wb*k : 0) / .375
    }
  }
}
const quarter = Math.PI/2
segment(10.2)
segment(5.5*quarter+1,quarter)
segment(16.98-x)
segment(5.45*quarter+1,-quarter)
segment(5.15*1.18+1,1.18)
segment(.18)
samples.push({x,z,heading,distance,k:0,roll})
export const total = distance

const clamp = u => Math.max(0,Math.min(1,u))
export function pose(p) {
  const t = clamp((p-.045)/.76)
  const ramp = .14
  const end = Math.min(t,1-t)
  const u = (end<ramp ? end*end/(2*ramp) : end-ramp/2)/(1-ramp)
  const d = (t>.5 ? 1-u : u)*total
  let i = Math.min(samples.length-2,Math.floor(d/step))
  while (samples[i+1].distance < d) i++
  const a=samples[i], b=samples[i+1]
  const f = (d-a.distance)/(b.distance-a.distance)
  const mix = key => a[key]+(b[key]-a[key])*f
  const angle = mix('heading'), k=mix('k')
  const cx = mix('x')+wb/2*Math.sin(angle), cz = mix('z')-wb/2*Math.cos(angle)
  return {x:cx,z:cz,y:.025+.03*clamp((2.8-cz)/2.87),angle,d,
    steer:[-.81,.81].map(offset=>-Math.atan2(wb*k,1-offset*k)),
    roll:a.roll.map((v,j)=>v+(b.roll[j]-v)*f)}
}

// Camera offsets relative to the car, then absolute drone positions after parking.
const keys = [
  [0, 35,29,23, 35,5,-18],
  [.085, 5,15,13, 1,1,-4],
  [.115,1,13,6, 0,1,-3],
  [.155,-.7,3,7, 0,1,-2],
  [.245,-4.5,4.55,6, 1,1,-2],
  [.284,-7.3,3,2.3, 2,1,-.6],
  [.324,-7,3.6,2, 2,1,-.6],
  [.42,-8,2.5,1.5, 3,1.3,-.7],
  [.52,-6,4.4,4.3, 1,1.2,-1.3],
  [.59,-3.8,5,4.3, 1,1.3,-1.2],
  [.65,-6.3,5.1,3.5, 1,.65,-.3],
  [.715,-1,8.3,10, 1,.8,1],
  [.765,0,12,14, 0,.5,3],
  [.815,-5,15,17, -.5,.5,4],
  [.88,6,23,23, -10,2,1],
  [.944,20,39,28, -22,2,-6],
  [1,8,54,53, -27,1,-11],
]
export function cameraAt(p,car=pose(p)) {
  let i=0
  while (i<keys.length-2 && p>keys[i+1][0]) i++
  const a=keys[Math.max(i-1,0)], b=keys[i], c=keys[i+1], e=keys[Math.min(i+2,keys.length-1)]
  const span=c[0]-b[0], t=(p-b[0])/span
  const coords=[1,2,3,4,5,6].map(j=>{
    const left=i ? span*(c[j]-a[j])/(c[0]-a[0]) : 0
    const right=i+2<keys.length ? span*(e[j]-b[j])/(e[0]-b[0]) : 0
    return b[j]+(c[j]-b[j])*t*t*(3-2*t)+t*(1-t)*(left*(1-t)-right*t)
  })
  return coords.map((v,j)=>v+[car.x,0,car.z][j%3])
}

export function obstacle(name,x,y,z,X,Y,Z) {
  return {name,x:(x+X)/2,z:(z+Z)/2,w:(X-x)/2,l:(Z-z)/2,angle:0,y,Y}
}
export const parkedBoxes = parked.map(([name,x,z,yaw,w,l,Y])=>({name,x,z,w,l,Y,y:0,angle:-yaw*Math.PI/180}))
export const footprint = car=>({...car,w:halfWidth,l:halfLength,name:'GLC',y:0,Y:1.82})

// Largest separating-axis gap is a conservative lower bound on Euclidean clearance.
export function gap(a,b) {
  const dx=a.x-b.x, dz=a.z-b.z
  const s=Math.abs(Math.sin(a.angle-b.angle)), c=Math.abs(Math.cos(a.angle-b.angle))
  function axes(u,v) {
    const si=Math.sin(u.angle), co=Math.cos(u.angle)
    return Math.max(Math.abs(dx*co+dz*si)-u.w-c*v.w-s*v.l,
      Math.abs(dx*si-dz*co)-u.l-s*v.w-c*v.l)
  }
  return Math.max(axes(a,b),axes(b,a))
}
export function validate(boxes) {
  const all=boxes.concat(parkedBoxes)
  const lane=all.filter(o=>o.y<1.82 && o.Y>.09 && o.z+o.l>-25 && o.x+o.w>-32)
  const min={body:Infinity,camera:Infinity,parking:Infinity,harley:Infinity}
  function check(key,value,name,p) {
    if(value<min[key]) {
      min[key]=value
      min[key+'Near']=name
      min[key+'At']=p
    }
  }
  parkedBoxes.forEach((a,i)=>{
    for (const b of lane) if(!parkedBoxes.slice(0,i+1).includes(b)) check('parking',gap(a,b),a.name+' / '+b.name,1)
  })
  for(let i=0;i<=6400;i++) {
    const p=i/6400, car=pose(p), body=footprint(car)
    for(const o of lane) {
      if(Math.abs(o.x-car.x)>o.w+5 || Math.abs(o.z-car.z)>o.l+5) continue
      const g=gap(body,o)
      check('body',g,o.name,p)
      if(o.name==='harley')check('harley',g,o.name,p)
    }
    const [cx,cy,cz]=cameraAt(p,car)
    const eye={x:cx,z:cz,w:0,l:0,angle:0}
    check("camera",Math.max(cy-body.Y,gap(eye,body)),body.name,p)
    for(const o of all) {
      if(cy>o.Y+2 || cy<o.y-2 || Math.abs(cx-o.x)>o.w+o.l+2)continue
      check('camera',Math.max(cy-o.Y,o.y-cy,gap(eye,o)),o.name,p)
    }
  }
  min.safe=min.body>.08 && min.camera>.45 && min.parking>.04
  return min
}
