// Compare l'index de travail aux sources installées, en lecture seule.
const {fs,roots,log,read,out,csv,count}=require('./core.cjs'),crypto=require('node:crypto')
const {files}=JSON.parse(fs.readFileSync(out+'/cache.json'))
let dates=[],alerts=[],tested=0
for(let {layer,f,sha256,size} of files){
if(!sha256)continue
let time=fs.statSync(roots[layer-1]+'/'+f).mtime
let actuel=crypto.createHash('sha256').update(read(f,layer)).digest('hex')
tested++
if(sha256!=actuel)alerts.push({layer,f,sha256,actuel})
if(layer==1)dates.push({layer,f,UTC:time.toISOString(),local:time.toLocaleString('fr-FR',{timeZone:'Europe/Paris',hour12:false}),sha256,conforme:sha256==actuel})
}
csv('log_datation_L1',dates.sort((a,b)=>b.UTC.localeCompare(a.UTC)))
csv('log_ecarts_fin',alerts)
log(tested,alerts.slice(0,5),dates.slice(0,2).map(x=>[x.f,x.local]))

