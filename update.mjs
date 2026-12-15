import fs from 'node:fs'
import assert from 'node:assert/strict'
const src='https://datachart.500.com/dlt/history/newinc/history.php'
const [csv,html]=process.argv.slice(2)
const data=csv && csv!=='-'?fs.readFileSync(csv,'utf8').trim().split(/\r?\n/).slice(1).map(line=>{
 const [id,date,...n]=line.split(',')
 return [id,date,...n.slice(0,7).map(Number)]
}):JSON.parse(fs.readFileSync('draws.json'))
const page=html?fs.readFileSync(html,'utf8'):await (await fetch(src,{signal:AbortSignal.timeout(30000)})).text()
const rows=page.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').matchAll(/\b(\d{5}) ((?:\d{2} ){7})[^<>]*?(\d{4}-\d\d-\d\d)/g)
const map=new Map(data.map(r=>[r[0],r]))
let overlap=0
for(const [,id,nums,date] of rows){
 const row=[id,date,...nums.trim().split(' ').map(Number)]
 if(map.has(id)){assert.deepEqual(row,map.get(id));overlap++}
 map.set(id,row)
}
assert(overlap>0,'Missing overlap')
const all=[...map.values()].sort((a,b)=>a[1].localeCompare(b[1]))
for(const [i,[id,date,...nums]] of all.entries()){
 assert(/^\d{5}$/.test(id)&&date.slice(2,4)===id.slice(0,2)&&Date.parse(date)<=Date.now())
 if(i){
 const [prev,d]=all[i-1]
 assert(date>d && (+id===+prev+1 || (+id.slice(0,2)===+prev.slice(0,2)+1 && id.endsWith('001'))))
 }
 assert(nums.length===7)
 for(const [zone,max] of [[nums.slice(0,5),35],[nums.slice(5),12]])
 assert(zone.every((n,j)=>Number.isInteger(n)&&n>(zone[j-1]||0)&&n<=max),id)
}
console.log(all.length,all.at(-1))
fs.writeFileSync('draws.json','[\n'+all.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n')
