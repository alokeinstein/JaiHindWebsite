import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'

const db = new DatabaseSync(':memory:')
const dump = readFileSync(new URL('./JAIHIND_DB.sql',import.meta.url),'utf8')
const skip = /^(admin_|contact_|daily_|job_applications|page_views|popular_pages|user)/
let count = 0
// Parse literal values only. Never execute SQL from the dump.
for (const [,table,definition] of dump.matchAll(/^CREATE TABLE `(\w+)` \(([\s\S]*?)^\)/gm)) {
  if (skip.test(table)) continue
  const cols = [...definition.matchAll(/^\s*`(\w+)`/gm)].map(m=>'"'+m[1]+'"')
  db.exec('CREATE TABLE "'+table+'" ('+cols.join(',')+')')
  const insert = db.prepare('INSERT INTO "'+table+'" VALUES ('+cols.map(()=>'?').join(',')+')')
  const prefix = 'INSERT INTO `'+table+'` VALUES '
  for (const line of dump.split('\n')) {
    if (!line.startsWith(prefix)) continue
    const token = /(?:'((?:\\.|[^'\\])*)'|(NULL|-?\d+(?:\.\d+)?))([,)])/y
    let pos = prefix.length
    while (line[pos]==='(') {
      token.lastIndex = pos+1
      const row = []
      while (true) {
        const m = token.exec(line)
        if (!m) throw Error('Unsupported literal in '+table)
        row.push(m[1]===undefined ? (m[2]==='NULL'?null:Number(m[2])) :
          m[1].replace(/\\(.)/g,(_,c)=>({n:'\n',r:'\r',t:'\t'}[c]??c))
            .replace(/https?:\/\/ik\.imagekit\.io\/[^/]+\//gi,'/media/')
            .replace(/https?:\/\/[^\s"'<>]+/gi,'#'))
        if (m[3]===')') break
      }
      insert.run(...row)
      count++
      pos = token.lastIndex+1
    }
  }
}
console.log(count,'public content rows loaded')
async function read(sql,args=[]) {
  if (!/^\s*select\b/i.test(sql)) throw Error('Read only')
  return [db.prepare(sql).all(...args.map(value => typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value)),[]]
}
export const pool = {query:read,execute:read}

