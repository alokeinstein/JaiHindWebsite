import fs from 'node:fs'
import path from 'node:path'
const src='frontend/src'
const input=fs.readFileSync('JAIHIND_DB.sql','utf8').split('\n').filter(x=>/^INSERT INTO .(?!user|admin_|contact_|daily_|job_applications|page_views|popular_pages)/.test(x))
for(const file of fs.readdirSync(src,{recursive:true})) if(/\.(jsx?|css)$/.test(file)) input.push(fs.readFileSync(path.join(src,file),'utf8'))
const paths=new Set()
for(const text of input) for(const [,name] of text.matchAll(/https:\/\/ik\.imagekit\.io\/jaihind\/([^'"?\s]+)/g)){
  const parts=decodeURIComponent(name).split('/')
  if(parts.some(p=>!p.trim()||/^\.|[<>:"\\|?*]|resume|user_profile|private/i.test(p))||!/[.](webp|png|webm|gif|jpe?g|jfif|mp4)$/i.test(name)) { console.log('Skipped',name.slice(0,80));continue }
  paths.add(parts.map(encodeURIComponent).join('/').replaceAll('%26','&'))
}
console.log(paths.size,'unique files')
let ok=0,failed=0
const queue=[...paths]
async function worker(){
  while(queue.length){
    const name=queue.shift()
    const file=path.join('local-media',...decodeURIComponent(name).split('/').map(x=>x.trimEnd()))
    if(fs.existsSync(file))continue
    try{
      const res=await fetch('https://ik.imagekit.io/jaihind/'+name,{redirect:'error',signal:AbortSignal.timeout(90000)})
      if(!res.ok||! /^(image|video)\//.test(res.headers.get('content-type')))throw Error(res.status+' '+res.headers.get('content-type'))
      const bytes=Buffer.from(await res.arrayBuffer())
      if(!bytes.length)throw Error('empty')
      fs.mkdirSync(path.dirname(file),{recursive:true})
      fs.writeFileSync(file,bytes,{flag:'wx'})
      if(++ok%40===0)console.log(ok,'saved')
    }catch(e){console.log(name,e.cause?.code??e.message);if(++failed>=10)queue.length=0}
  }
}
if(process.argv.includes('--download'))await Promise.all(Array.from({length:5},worker))
console.log(ok,'saved',failed,'failed')

