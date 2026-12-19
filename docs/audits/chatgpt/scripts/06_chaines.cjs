const {fs,path,roots,out,log,K,V,E,uniq,sum,count,read,get,en,F,P,T,A,walk,find,write,csv,shape,files,records,J,L,B,I,D,M,H,R,ai,U,S,W,G,ex,r}=require('./db.cjs')
let chains=[],prios=[],names=[],cross=[],mods=[],check=[],bonus=[],npc=[],reflist=[]
let {a}=JSON.parse(fs.readFileSync(out+'/mesures.json'))
let baseMods=new Set();for(let obj of V(B))walk(obj,(k,v)=>{if(k=='modifier_type')baseMods.add(v)})
let ctrl=(faction,id,champ,val)=>check.push({faction,id,champ,val})
for(let [n,p] of P.entries()){
let faction=F[n],ids=p.research.research_subjects,units=uniq([...p.structures,...p.buildable_units,...p.buildable_strikecraft]),labs=p.structures.filter(id=>U[id]?.research_provider),exotis=p.structures.find(id=>U[id]?.exotic_factory&&U[id].build.build_kind=='structure'),ultimate=p.buildable_exotics.find(x=>x.exotic_name=='ultimate')?.exotic_definition
for(let [idx,z] of p.max_supply.levels.entries())for(let item of (z.prerequisites||[]).flat()){
let key=S[item].name
names.push({faction,idx,item,key,plafond:z.max_supply,fr:H.fr[key],en:H.en[key],desc:H.fr[S[item].description]})}
for(let id of ids){
let s=S[id];walk(s,(k,v,q,o)=>{if(k=='modifier_type'){mods.push({faction,id,q,v,connu:baseMods.has(v),...o})}})
}
for(let it of p.ai.priority_scheduler_overrides.entries)if(!ai.priority_scheduler.entries.some(x=>x.id==it.id))prios.push({faction,id:it.id,action:it.action,doctrine:it.doctrine})
for(let id of [...units,...p.ship_components,...p.planet_components]){
let o=U[id]||D.unit_item[id]
walk(o,(k,v,q)=>{if(k.endsWith('prerequisites')&&Array.isArray(v))for(let z of v.flat(Infinity))if(!ids.includes(z))ctrl(faction,id,q,z)})
if(U[id]){
let u=U[id],s=G[u.skin_groups?.[0]?.skins?.[0]]?.skin_stages[0],x=a.find(v=>v.faction==faction&&v.id==id)
if(s)bonus.push({faction,id,nom:H.fr[s.gui?.name],texte:H.fr[s.gui?.description],anglais:H.en[s.gui?.description],PV:x.PV,bouclier:x.bouclier,dps:x.dps,escadrilles:x.capacite,portee:x.portee})
for(let group of u.abilities||[])for(let ability of group.abilities||[])for(let z of (D.ability[ability]?.level_prerequisites||[]).flat(Infinity))if(!ids.includes(z))ctrl(faction,id,ability,z)
for(let group of u.item_builds||[])for(let z of group.build_group||[])if(!p.ship_components.includes(z)&&!u.items?.levels?.some(l=>JSON.stringify(l).includes(z)))ctrl(faction,id,'item_builds',z)
let b=u.build,k=b?.build_kind
if(!['capital_ship','starbase','titan'].includes(k)&&id!=exotis)continue
let fac=p.structures.filter(x=>U[x]?.unit_factory?.build_kinds?.includes(k)&&U[x].build?.build_kind=='structure'),ch=new Set(),paid=[b],z
function add(pr){for(let j of (pr||[]).flat(Infinity))if(!ch.has(j)){ch.add(j);paid.push(S[j]);add(S[j]?.prerequisites)}}
add(b?.prerequisites)
if(fac.length){let f=U[fac[0]].build;paid.push(f);add(f.prerequisites)}
if(id!=exotis&&paid.some(t=>t?.exotic_price?.length)){paid.push(U[exotis].build);add(U[exotis].build.prerequisites)}
if(paid.some(t=>t?.exotic_price?.some(x=>x.exotic_type=='ultimate')))add(ultimate.factory_build_prerequisites)
let req=[...ch],science=req.map(i=>S[i]),max=d=>Math.max(-1,...science.filter(s=>s.domain==d).map(s=>s.tier)),pts=d=>p.research.research_domains[d].research_tiers[max(d)]?.required_research_points||0,exos=paid.flatMap(t=>t?.exotic_price||[]),ult=sum(exos.filter(t=>t.exotic_type=='ultimate').map(t=>t.count))
chains.push({faction,id,k,fac,exotis,recherches:req,nb:req.length,pointsC:pts('civilian'),pointsM:pts('military'),tech_s:sum(science.map(s=>s.research_time)),prix:['credits','metal','crystal'].map(x=>sum(paid.map(t=>t?.price?.[x]))).join('/'),exotiques:sum(exos.map(e=>e.count)),ult,temps_ult:ult*ultimate.factory_build_time,ordre_manquant:req.filter(z=>!p.ai.research_priorities.includes(z))})
}}
for(let [j,t] of P.entries())if(j>n){let intersect=(x,y)=>x.filter(v=>y.includes(v)).length
let sim=(x,y)=>r(intersect(x,y)/uniq([...x,...y]).length)
cross.push({a:faction,b:F[j],communs:intersect(ids,t.research.research_subjects),J_tech:sim(ids,t.research.research_subjects),vaisseaux:intersect(p.buildable_units,t.buildable_units),J_unites:sim(p.buildable_units,t.buildable_units),structures:intersect(p.structures,t.structures),J_struct:sim(p.structures,t.structures)})}
}
for(let [f,obj] of E(J))if(L[f]<4&&!f.includes('localized_text'))walk(obj,(k,v,q)=>{if(typeof v=='string'&&/ancients_cruiser_mirus_bolster_shields|goauld_item_emergency_shield_storage|wraith_cruiser_battlecruiser_dart_kamikaze|sgr_npc_asuran_base_code_command|asgard_research_unlock_item_planet_resort_complex/.test(v))reflist.push({f,l:L[f],q,v})})
for(let [k,v] of E({chaines:chains,plafonds:names,descriptions:bonus,similarites:cross,doctrines_ajoutees:prios,verif_mods:mods,eligibilite:check,usages_doublons:reflist}))csv(k,v)
log('alertes',count(check.map(x=>x.champ)),check.slice(0,4),'inconnus',count(mods.filter(x=>!x.connu).map(x=>x.v)), 'titan',chains.filter(x=>x.k=='titan').map(x=>[x.id,x.nb,x.pointsC,x.pointsM,x.tech_s,x.ult,x.exotiques,x.prix].join(' ')))
log('raff',chains.filter(x=>x.k=='structure').map(x=>[x.id,x.pointsC,x.pointsM,x.prix].join(' ')))
log('couple',cross.find(x=>x.b=='sgr_goauld_baal'&&x.a=='sgr_goauld'))
