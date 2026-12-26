import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('./local-ui/', import.meta.url)))
const source = '../frontend'
for(const name of ['index.html','src','vite.config.js','postcss.config.js','tailwind.config.js']) {
  fs.cpSync(path.join(source,name), name,{recursive:true})
}
for(const name of ['IntroFinal.mp4','Logo_Header.webp','LOGO_WEBP.webp']) {
  fs.mkdirSync('public',{recursive:true})
  fs.copyFileSync(path.join(source,'public',name),'public/'+name)
}
const modelsSrc = path.join(source,'public','models')
if (fs.existsSync(modelsSrc)) {
  fs.cpSync(modelsSrc, 'public/models', {recursive:true})
}
const journeySrc = path.join(source,'public','leadership-journey')
if (fs.existsSync(journeySrc)) {
  fs.cpSync(journeySrc, 'public/leadership-journey', {recursive:true})
}
const cinematicSrc = path.join(source,'public','cinematic')
if (fs.existsSync(cinematicSrc)) {
  fs.cpSync(cinematicSrc, 'public/cinematic', {recursive:true})
}
for(const file of ['index.html',...fs.readdirSync('src',{recursive:true}).map(x=>'src/'+x)]) {
  if (!/\.(jsx?|css|html)$/.test(file)) continue
  const code=fs.readFileSync(file,'utf8')
    .replace(/<link [^>]*https:\/\/fonts[^>]*>/g,'')
    .replaceAll('https://ik.imagekit.io/jaihind/','/media/')
    .replace(/https?:\/\/[\w.-]+/g,'/disabled')
    .replace(/(?:mailto:|tel:)/g,'#')
    .replace(/import emailjs from [^;\n]+/g,'const emailjs = { send: async () => { throw Error("Offline") } }')
    .replace(/emailjs\.send\([\s\S]*?\);/g,'emailjs.send();')
    .replaceAll('import.meta.env.VITE_BASE_URL','""')
    .replace(/import\.meta\.env\.VITE_CLOUDINARY_\w+/g,'""')
  fs.writeFileSync(file,code)
}
const {build}=await import('./local-ui/node_modules/vite/dist/node/index.js')
await build({envFile:false,logLevel:'warn'})
