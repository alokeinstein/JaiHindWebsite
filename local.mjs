import { registerHooks } from 'node:module'
import { randomBytes } from 'node:crypto'
import {existsSync} from 'node:fs'
import net from 'node:net'
import { fileURLToPath } from 'node:url'

const origin = 'http://127.0.0.1:5173'
const src = new URL('./backend/src/', import.meta.url).href
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
for (const key of Object.keys(process.env)) {
  if (/^(DB_|REDIS_|SMTP_|IMAGEKIT_|N8N_|PROD_URL|ACCESS_TOKEN_|REFRESH_TOKEN_)/i.test(key)) delete process.env[key]
}
for (const type of ['ACCESS','REFRESH']) {
  process.env[type+'_TOKEN_SECRET'] = randomBytes(32).toString('hex')
  process.env[type+'_TOKEN_EXPIRY'] = '15m'
}
function blocked() { throw Error('Outbound connections disabled in local preview') }
const services = existsSync('.local/preview.json') && !process.argv.includes('--snapshot')
const local = services ? await import('./local-services.mjs') : null
net.Socket.prototype.connect = services ? local.localConnect : blocked
globalThis.fetch = blocked

// Substitute integrations before module evaluation, including Redis auto-connect.
const deps = existsSync('backend/node_modules/express') ? './backend/' : './nodejs/nodejs/'
const mocks = {
  'DB/DB.js': 'export {pool} from '+JSON.stringify(new URL('./local-db.mjs',import.meta.url).href),
  'Configs/redisClient.js': 'export default {async get(){return null}, async ttl(){return -2}}',
  'Configs/imageKit.js': `
    export function uploadToImageKit(){throw Error('Uploads disabled')}
    export function deleteFromImageKit(){throw Error('Deletes disabled')}
  `,
  'Utility/sendOtpEmail.js': "export function sendOTPEmail(){throw Error('Email disabled')}"
}
if (services) {
  await local.configure()
  delete mocks['DB/DB.js']
  delete mocks['Configs/redisClient.js']
}
registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.startsWith(src) && /^[a-z@]/.test(specifier)) {
      return next(specifier,{...context,parentURL:new URL(deps+'src/app.js',import.meta.url).href})
    }
    return next(specifier,context)
  },
  load(url, context, next) {
    if (!url.startsWith(src)) return next(url, context)
    const path = url.slice(src.length)
    if (Object.hasOwn(mocks,path)) return {format:'module',source:mocks[path],shortCircuit:true}
    const result = next(url,context)
    result.source = result.source.toString()
      .replaceAll('https://www.jaihindautotech.com',origin)
      .replaceAll('hr@jaihindautotech.com','hr@example.invalid')
    return result
  }
})
const {default:express} = await import(deps+'node_modules/express/index.js')
const server = express()
server.use((req,res,next)=>{
  res.set('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: data:; worker-src 'self' blob:; form-action 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'")
  res.set('X-DNS-Prefetch-Control','off')
  next()
})
server.use('/assets', express.static('local-ui/dist/assets', { maxAge: '365d', immutable: true, etag: true }))
server.use('/cinematic', express.static('local-ui/dist/cinematic', {
  maxAge: '365d',
  immutable: true,
  etag: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.json')) res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800')
  },
}))
server.use('/models', express.static('local-ui/dist/models', { maxAge: '365d', immutable: true, etag: true }))
server.use('/leadership-journey', express.static('local-ui/dist/leadership-journey', { maxAge: '365d', immutable: true, etag: true }))
server.use(express.static('local-ui/dist', {
  etag: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
    else if (/\.(webp|png|jpg|jpeg|avif|mp4|webm|woff2)$/i.test(filePath)) res.setHeader('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=604800')
  },
}))
server.use((req,res,next)=>{
  if(req.method==='GET' && !/^\/(api|media|disabled|assets|cinematic|models|leadership-journey)(\/|$)/.test(req.path) && req.accepts('html')) {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
    return res.sendFile(fileURLToPath(new URL('./local-ui/dist/index.html',import.meta.url)))
  }
  next()
})
// Windows strips the trailing space in this ImageKit directory name.
server.use('/media',(req,res,next)=>{
  req.url=req.url.replace('/Our%20Story%20About%20/','/Our%20Story%20About/')
  next()
},express.static('local-media',{index:false,redirect:false,maxAge:'30d',immutable:false,etag:true}), (req,res)=>res.sendStatus(404))
server.use((req,res,next)=>{
  if (req.method==='GET' && /^\/api\/v1\/content\/[\w/-]+\/public$/.test(req.path)) {
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
    return next()
  }
  return req.method==='GET' && req.path==='/' ? next() : res.sendStatus(403)
})
if (services) {
  const { connectDB } = await import(src+'DB/DB.js')
  await connectDB()
  const { default: cache } = await import(src+'Configs/redisClient.js')
  if (await cache.ping() !== 'PONG') throw Error('Local cache unavailable')
}
const { app } = await import(src+'app.js')
server.use(app).listen(5173,'127.0.0.1',()=>console.log(origin+(services ? ' (local MySQL + Garnet)' : ' (local snapshot)')))
