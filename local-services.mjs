import {readFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {resolve} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import net from 'node:net'

const host='127.0.0.1'
const ports=[13306,16379]
const connect=net.Socket.prototype.connect

export function localConnect(options,...args) {
  const {host:target,port}=Array.isArray(options)?options[0]:options
  if(target!==host || !ports.includes(Number(port))) throw Error('Non-preview connection blocked')
  return connect.call(this,options,...args)
}

function listening(port) {
  return new Promise(done=>{
    const socket=net.createConnection({host,port})
    socket.once('error',()=>done(false))
    socket.once('connect',()=>{socket.destroy();done(true)})
  })
}

async function ensure(port,program,args) {
  if(await listening(port))return
  const child=spawn(resolve('.local',program),args,{cwd:resolve('.local'),windowsHide:true,stdio:'ignore',detached:true})
  child.unref()
  for(let i=0;i<60;i++){
    await delay(250)
    if(await listening(port))return
    if(child.exitCode!==null)break
  }
  throw Error('Local service unavailable on '+port)
}

export async function configure() {
  const {db,redis}=JSON.parse(readFileSync('.local/preview.json','utf8'))
  await ensure(13306,'mysql-8.4.11-winx64/bin/mysqld.exe',['--no-defaults','--bind-address='+host,'--port=13306','--mysqlx=OFF','--local-infile=OFF','--secure-file-priv=NULL','--datadir='+resolve('.local/mysql-data')])
  await ensure(16379,'garnet/net10.0/GarnetServer.exe',['--bind',host,'--port','16379','--config-import-path','cache.json','--auth','Password','--memory','64m','--page','2m','--index','16m','--no-obj','--no-pubsub'])
  Object.assign(process.env,{DB_HOST:host,DB_PORT:'13306',DB_NAME:'jaihind_preview',DB_USER:'preview',DB_PASSWORD:db,REDIS_HOST:host,REDIS_PORT:'16379',REDIS_PASSWORD:redis})
}
