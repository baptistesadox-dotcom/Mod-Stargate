let {out,fs,log,E,V,K,F,csv,write,sum,uniq,count}=require('./core.cjs')
const {snap,stall,purchases,warn,runs,fallback,inv}=JSON.parse(fs.readFileSync(out+'/traces.json'))
// Les deux ouvertures de 3 000,01 s et le début de la reprise redonnent les valeurs de 2216.
let source=x=>['29488','30096','16780'].includes(x.pid)?'2216-2':x.part
let rows=snap.filter(x=>x.is_ai&&!x.has_lost&&!(source(x)=='2216-2'&&x.pid!='2216'&&x.game_time_seconds<3001))
const peak=(arr,k)=>Math.max(0,...arr.map(o=>o[k])),median=a=>{let b=a.toSorted((x,y)=>x-y);return b.length?Math.round((b[Math.floor(b.length/2)]+b[Math.floor((b.length-1)/2)])/2*10)/10:null}
let q=[],samples=[],list=[],issues=[],pick=['13108','33724'],pids=['28636','36476','13108','33724']
for(let y of rows)y.key=source(y)+'/'+y.player_index
for(let key of uniq(rows.map(v=>v.key))){
let a=rows.filter(v=>v.key==key).sort((a,b)=>a.tick-b.tick),x=a.at(-1),first=k=>a.find(v=>v[k]>0)?.game_time_seconds
let s=stall.filter(v=>source(v)+'/'+v.idx==key)
let high=0,streak=0
for(let v of a){streak=v.credits>=20000&&v.metal>=2000&&v.crystal>=2000&&v.used_fleet_supply<.8*v.max_fleet_supply?streak+1:0;high=Math.max(high,streak)}
list.push({key,id:x.faction_definition_id,dernierPID:x.pid,difficulte:x.difficulte,n:a.length,debut:a[0].game_time_seconds,fin:x.game_time_seconds,ligne_fin:x.line,Pmax:peak(a,'planets'),Cmax:peak(a,'capital_ships'),Bmax:peak(a,'starbases'),Tmax:peak(a,'titans'),premiereBase:first('starbases'),premierTitan:first('titans'),maxcredits:Math.round(peak(a,'credits')),serieStocks:high,alertes:s.length,types:count(s.map(x=>x.kind))})
}
for(let id of F){
let a=rows.filter(v=>v.faction_definition_id==id),b=list.filter(v=>v.id==id),s=stall.filter(v=>v.faction==id),c=(status)=>s.filter(v=>v.blocages.some(z=>z[2]==status)).length
let tech=(i)=>uniq(a.filter(z=>z.military_research_tier>=i).map(z=>z.key)).length
q.push({id,IA:b.length,n:a.length,maxSec:peak(b,'fin'),mondesMax:peak(b,'Pmax'),capMax:peak(b,'Cmax'),base:b.filter(x=>x.Bmax).length,titan:b.filter(x=>x.Tmax).length,T4M:tech(4),alertes:s.length,parHeure:Math.round(600*s.length/a.length)/10,labo:c('insufficient_military_research_points'),sansRaff:c('exotic_factory_does_not_exist'),exotiques:c('insufficient_exotics'),supply:c('insufficient_unit_supply')+c('insufficient_unit_supply_at_max_supply'),stock10:b.filter(x=>x.serieStocks>=10).length})
for(let min of [10,20,30,45,60,90,120,180]){let g=a.filter(y=>Math.round(y.game_time_seconds)==min*60)
if(g.length)samples.push({id,min,n:g.length,...Object.fromEntries(['planets','used_fleet_supply','max_fleet_supply','credits','metal','crystal','capital_ships','titans','starbases','civilian_research_tier','military_research_tier'].map(k=>[k,median(g.map(y=>y[k]))]))})}
}
for(let x of purchases.filter(v=>v.type=='AI10 factory_outcome')){
let req=x.msg.match(/request=(\d+)/)?.[1],key=[x.part,x.idx,req].join('/')
let z=issues.find(o=>o.key==key)
if(!z)issues.push(z={key,id:x.id,pid:x.pid,ligne1:x.line,t1:x.t,echecs:0,succes:0})
z.fin=x.line;z.t2=x.t;if(x.statut=='ok')z.succes++;else z.echecs++
}
let seq=[]
for(let [nom,ids] of [['ensemble',null],['19 après 19h locales',pids],['après le dernier skin',pick]]){
let y=rows.filter(z=>!ids||ids.includes(z.pid)),z=stall.filter(x=>!ids||ids.includes(x.pid)),i=list.filter(x=>!ids||ids.includes(x.dernierPID))
seq.push({nom,n:y.length,ia:i.length,IA30:i.filter(x=>x.fin>=1800).length,titans:i.filter(a=>a.Tmax).length,bases:i.filter(a=>a.Bmax).length,alertes:z.length,types:count(z.map(x=>x.kind)),motifs:count(z.flatMap(x=>uniq(x.blocages.map(m=>m[2])))),principal:count(z.map(x=>x.native)),expansions:count(z.filter(x=>x.kind=='planet').map(x=>x.expansion))})}
for(let [k,v] of E({factions:q,instants:samples,trajectoires:list,requetes:issues,cohortes:seq}))csv('log_'+k,v)
log(K(q[0]).join(' '),q.map(x=>V(x).join(' ')).join('\n'),seq,issues.filter(x=>x.echecs).length,issues.filter(x=>x.echecs>2))
log(list.filter(v=>v.serieStocks>=10).map(v=>[v.key,v.id,v.serieStocks]))
write('stats_logs.json',JSON.stringify({q,samples,list,issues,seq}))
