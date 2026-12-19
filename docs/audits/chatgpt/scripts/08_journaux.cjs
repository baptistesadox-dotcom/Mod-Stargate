// Ne lancer qu'après la clôture statique. Lecture bornée, sans conservation de noms de joueurs.
const {fs,path,out,K,E,V,F,count,uniq,log,csv,sum,write}=require('./core.cjs')
const dir='C:/Users/bapti/AppData/Local/sins2/logs/',crypto=require('node:crypto')
const scope=out+'/perimetre_logs.json',files=fs.existsSync(scope)?JSON.parse(fs.readFileSync(scope)):fs.readdirSync(dir).filter(x=>x.endsWith('.txt')).map(f=>{let s=fs.statSync(dir+f);return {f,size:s.size,fin:s.mtime.toISOString()}}).sort((a,b)=>b.fin.localeCompare(a.fin))
if(!fs.existsSync(scope))write('perimetre_logs.json',JSON.stringify(files,null,2))
let inv=[],snap=[],stall=[],warn=[],runs=[],purchases=[],fallback=[],discard=[],states=[],bad=[]
for(let {f,size,fin} of files){
let b=Buffer.alloc(size),fd=fs.openSync(dir+f,'r');try{fs.readSync(fd,b,0,size,0)}finally{fs.closeSync(fd)}
let lines=b.toString('utf8').split(/\r?\n/),pid=f.match(/_(\d+)\.txt$/)?.[1],enabled=lines.filter(x=>x.includes('Enabling mod :')),mods=uniq(enabled.map(x=>x.match(/Enabling mod : \[(.*?)\]/)?.[1])),ver=enabled.find(x=>x.includes('SGR2_Lore_Overhaul'))?.match(/version=([.\d]+)/)?.[1],selected=ver=='8.9.39'&&mods.join('/')=='SGR2_Lore_Overhaul/4286987/4527333'&&enabled.some(x=>x.includes('version=0.471a'))&&enabled.some(x=>x.includes('version=0.225a'))
let seen=lines.filter(x=>x.includes('Player status:')).length,err=lines.filter(x=>/fatal error|unhandled exception|access violation|assertion failed|crash dump/i.test(x)).length
inv.push({f,pid,size,fin,mods,ver,selected,seen,err,fin_propre:lines.some(x=>x.includes('Shutting down low level socket')),empreinte:crypto.createHash('sha256').update(b).digest('hex')})
if(!selected)continue
let active=false,index=0,part,scenario='',diff={},lobby=false
for(let [n,v] of lines.entries()){
let line=n+1,match=v.match(/Changing game client status .* to '([^']+)'/)
if(/^scenario\s+=/.test(v))scenario=v.split('=').at(-1).trim().slice(0,60)
let m=v.match(/ai\.set_difficulty_and_behavior \(<player\((\w+)\)\[(\d+)\]>\) = (\w+),/)
if(m)diff[m[1]+m[2]]=m[3]
if(match){
active=match[1]=='simulation_running';if(active){index++;part=pid+'-'+index;runs.push({f,pid,part,line,scenario})}
states.push({pid,line,statut:match[1]})
}
let a={pid,line,part:active?part:''}
if(/WARNING\s*:|\bERROR\b|assertion failed|access violation|exception|fatal|fallback to English|Missing stock|does not have a faction configuration|could not find|unknown (?:type|field)|invalid json/i.test(v)&&v.length<3500){
let src=v.match(/^\[.*?\]\[.*?\]\[\s*(.*?)\]/)?.[1]
let msg=v.replace(/^\[.*?\]\[.*?\]\[.*?\]\s*/,'').replace(/C:[\\/]Users[\\/][^\\/\]]+/ig,'%USERPROFILE%').slice(0,440)
if(/configuration for player faction/.test(msg)){
let id=msg.match(/faction '([^']+)'/)?.[1];if(F.includes(id))fallback.push({...a,id,mode:msg.match(/mode '([^']+)'/)?.[1],msg})
}else if(/warning|error|fallback|fatal|access violation|assertion failed|exception|invalid json/i.test(msg))warn.push({...a,src,msg})}
if(!active){if(v.includes('Player status:')||v.includes('AI STALL'))discard.push({...a,type:v.includes('AI STALL')?'stall':'snapshot'});continue}
if(v.includes('Player status:')){try{
let x=JSON.parse(v.slice(v.indexOf('{')));delete x.name
snap.push({...a,...x,difficulte:diff[x.faction_definition_id+x.player_index]})}catch{bad.push(a)}}
if(v.includes('AI STALL')){try{
let x=JSON.parse(v.split('details=')[1]),w=x.why||{},s=w.spending||{},e=w.expansion||{}
stall.push({...a,idx:x.player_index,t:x.game_time_seconds,kind:v.match(/kind=(\S+)/)?.[1],duree:v.match(/duration=(\S+)/)?.[1],credits:Math.round(w.credits),used:w.used_fleet_supply,cap:w.max_fleet_supply,task:s.task,item:s.item,reason:s.result?.reason,native:s.native_status,blocages:(w.blocked_tasks||[]).map(b=>[b.task,b.candidate?.item,b.candidate?.native_status,b.candidate?.result?.reason]),expansion:e.result?.reason,sansFlotte:e.no_usable_colony_fleet,route:e.unsafe_route,escorte:e.no_escort,recherche:e.missing_research,flottes:w.fleets?.map(y=>[y.mission,y.mission_status,y.last_refusal?.reason])})}catch{bad.push(a)}}
if(v.includes('AI10 ')||v.includes('AI07 placement')||v.includes('npc_raid_manager]')&&/raid/i.test(v)){
let sub=v.slice(v.indexOf('] ')+2)
purchases.push({...a,t:+(sub.match(/tick=(\d+)/)?.[1]||0)/100,id:sub.match(/player\((\w+)\)/)?.[1],idx:sub.match(/player\(\w+\)\[(\d+)\]/)?.[1],type:sub.split(' ').slice(0,2).join(' '),kind:sub.match(/kind=(\w+)/)?.[1],usine:sub.match(/usable_factory=(\w+)/)?.[1],statut:sub.match(/status=(\w+)/)?.[1],msg:sub.slice(0,320)})}
}}
for(let a of stall){let s=snap.find(v=>v.part==a.part&&v.player_index==a.idx);a.faction=s?.faction_definition_id}
for(let x of runs){let y=snap.filter(s=>s.part==x.part),z=stall.filter(s=>s.part==x.part)
Object.assign(x,{n:y.length,debut:y[0]?.game_time_seconds,fin:y.at(-1)?.game_time_seconds,nIA:uniq(y.filter(s=>s.is_ai).map(s=>s.player_index)).length,stalls:z.length,situations:count(z.map(x=>x.kind))})}
for(let [k,v] of E({inventaire:inv,simulations:runs,telemetrie:snap,alertes:stall,moteur:warn,replis:fallback,hors_partie:discard,achats:purchases,etats:states,incomplets:bad}))csv('log_'+k,v)
write('traces.json',JSON.stringify({snap,stall,purchases,warn,runs,fallback,inv}))
log(inv.length,inv.filter(a=>a.selected).length,count(discard.map(x=>x.type)),bad.length,count(stall.map(x=>x.kind)),snap.length)
log(runs.map(a=>[a.part,a.scenario,a.n,a.debut,a.fin,a.nIA,a.stalls].join(' ')).join('\n'))
log('messages',count(warn.map(x=>x.src)),'errors',inv.filter(a=>a.selected&&a.err).map(x=>[x.pid,x.err]))
log('replis',count(fallback.map(x=>x.mode+x.id)),'ai10',count(purchases.filter(v=>v.kind).map(v=>v.kind)))
