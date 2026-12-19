const {fs,path,roots,out,log,K,V,E,uniq,sum,count,read,get,en,F,P,T,A,walk,find,write,csv,shape,files,records,J,L,B,I,D,M,H,R,ai,U,S,W,G,ex,r}=require('./db.cjs')
let a={controles:[]},put=(k,v)=>(a[k]??=[]).push(v),pools=['credits','metal','crystal'],price=o=>pools.map(k=>o?.[k]||0).join('/'),pr=x=>(x||[]).flat(Infinity)
let refs={}
for(let [f,o] of E(J))if(!f.endsWith('localized_text')&&!f.endsWith('manifest'))walk(o,(k,v,p)=>{if(typeof v=='string'&&S[v]&&!/research_subjects|research_priorities/.test(p))(refs[v]??=[]).push(f+'#'+p)})
for(let [i,p] of P.entries()){
let faction=F[i],ids=p.research.research_subjects,check=(src,id,why)=>put('controles',{faction,src,id,why}),units=uniq([...p.buildable_units,...p.structures]),h=p.home_planet,home=p.planet_types.find(x=>x.planet_type==(i==7?'swamp':'terran')),tr=h.starting_track_levels,logi=home.tracks.logistics,cap=(logi[tr.logistics]||logi.at(-1)).max_civilian_structure_slots+h.levels[0].modifier_values.max_civilian_structure_slots.additive
let arr=x=>(x?.required_units||[]).map(u=>[u.unit,u.count?.[0]??1]),forms=x=>(x?.starting_units_in_formations||[]).flatMap(arr)
let starts=[...forms(p),...arr(p.starting_units_in_hyperspace),...arr(p.starting_units_in_gravity_well)]
let used=sum(starts.map(([id,n])=>U[id]?.structure?.slot_type=='civilian'?n*U[id].structure.slots_required:0))
let econ={faction,stock:price(p.default_starting_assets),exotiques:p.default_starting_exotics,formation:forms(p),hyper:arr(p.starting_units_in_hyperspace),puits:arr(p.starting_units_in_gravity_well),gratuit:p.starting_free_unit_build_kinds,supply_initiale:sum(starts.map(([id,n])=>n*U[id]?.build?.supply_cost)),plafonds:p.max_supply.levels.map(a=>a.max_supply).join('/'),monde:home.planet_type,mere:price(h.levels[0].income_rates),pistes:tr,slots:cap,occupes:used,libres:cap-used,extract:p.asteroid_extraction_rates,commerce:p.trade?.trade_income_rates,composants:h.starting_planet_components}
put('depart',econ)
for(let t of p.planet_types)put('planetes',{faction,...t})
for(let [mode,d] of E(D.start_mode)){
let conf=d.faction_configurations?.find(a=>a.player_definition_id==faction)
put('modes',{faction,mode,L:ex('start_mode',mode),config:!!conf,stock:conf&&price(conf.starting_assets),detail:conf})}
for(let e of p.buildable_exotics||[])put('exotiques',{faction,...e.exotic_definition,type:e.exotic_name})
let dom=p.research.research_domains,coords={},mods=[]
let closure=x=>{let set=new Set();function add(id,stack){if(stack.includes(id)){check(stack.join('>'),id,'cycle');return}if(set.has(id))return;set.add(id);for(let z of pr(S[id]?.prerequisites))add(z,[...stack,id])}for(let id of x)add(id,[]);return [...set]}
for(let id of ids){
let s=S[id];if(!s||!M.research_subject[id]){check('player',id,'non inscrit');continue}
let {domain,field,field_coord,tier,price,research_time,prerequisites}=s,key=[domain,field,...field_coord].join('/')
if(!dom[domain]?.research_fields.some(f=>f.id==field)||!dom[domain]?.research_tiers[tier])check('player',id,'champ ou palier absent')
if(coords[key])check(coords[key],id,'collision '+key);coords[key]=id
for(let req of pr(prerequisites)){if(!ids.includes(req))check(id,req,'prérequis hors arbre');else if(S[req].tier>tier)check(id,req,'palier inverse')}
let fn=K(s).filter(k=>!/^(version|domain|tier|field|field_coord|research_time|price|exotic_price|name|name_uppercase|description|hud_icon|tooltip_icon|tooltip_picture|prerequisites|arbitary_research_line|extra_text_filter_strings|required_product)$/.test(k))
if(!fn.length&&!refs[id])check(id,'','sans effet direct ni consommateur repéré')
let deep=closure([id])
put('recherches',{faction,id,L:ex('research_subject',id),domain,field,field_coord,tier,research_time,...price,exotiques:s.exotic_price,prerequisites,chaine:deep.length,temps_chaine:sum(deep.map(x=>S[x]?.research_time)),effets:fn,consommateurs:refs[id],priorite:p.ai.research_priorities.indexOf(id)+1})
walk(s,(k,v,path,o)=>{if(k=='modifier_type')put('modificateurs',{faction,id,path,...o})})
}
let stat={faction,n:ids.length,uniques:uniq(ids).length,moy_s:r(sum(ids.map(id=>S[id]?.research_time))/ids.length),s:sum(ids.map(id=>S[id]?.research_time)),total:pools.map(k=>sum(ids.map(id=>S[id]?.price?.[k]))).join('/'),ordre:p.ai.research_priorities.length}
for(let [d,o] of E(dom)){
let lab=units.find(id=>U[id]?.research_provider?.provided_research_points?.[d])
stat[d]=o.research_tiers.map(t=>t.required_research_points).join('/')
for(let [tier,z] of o.research_tiers.entries()){
let g=ids.map(id=>S[id]).filter(s=>s?.domain==d&&s.tier==tier),n=g.length,nb=Math.ceil(z.required_research_points/U[lab]?.research_provider?.provided_research_points?.[d])
put('paliers',{faction,d,tier,n,points:z.required_research_points,lab,nb,slots:nb*U[lab]?.structure?.slots_required,palier_s:z.acquire_time,palier_prix:price(z.price),bonus:z.player_modifiers,sujets_s:sum(g.map(s=>s.research_time)),moyenne_s:r(sum(g.map(s=>s.research_time))/n),sujets_prix:pools.map(k=>sum(g.map(s=>s.price[k]))).join('/')})}}
put('synthese_tech',stat)
for(let [rank,id] of p.ai.research_priorities.entries()){if(!ids.includes(id))check('research_priorities',id,'hors arbre');put('priorites',{faction,rang:rank+1,id,palier:S[id]?.tier,domaine:S[id]?.domain})}
for(let [key,it] of E(p.ai.priority_scheduler_overrides.entries)){
let base=ai.priority_scheduler.entries.find(a=>a.id==it.id)
put('ordonnanceur',{faction,key,id:it.id,priorite:it.priority,priorite_globale:base?.priority,action:it.action||base?.action,donnees:it,global:base})
for(let x of [...(it.doctrine?.structures||[]),...(it.doctrine?.requires_in_well||[])])if(!units.includes(x))check(it.id,x,'structure hors liste')
for(let x of it.doctrine?.items||[])if(!p.planet_components?.includes(x)&&!p.ship_components?.includes(x))check(it.id,x,'item hors liste')
}
for(let id of [...p.planet_components,...p.ship_components]){let it=D.unit_item[id];if(it)put('composants',{faction,id,prix:price(it.price),temps:it.build_time,prerequis:it.prerequisites,planetes:it.planet_type_groups,mods:it.planet_modifiers||it.player_modifiers||it.unit_modifiers})}
for(let id of units){
let u=U[id];if(!u){check('player',id,'unité absente');continue}
let b=u.build||{},k=b.build_kind,req=pr(b.prerequisites),fac=units.filter(y=>U[y]?.unit_factory?.build_kinds?.includes(k))
if(p.buildable_units.includes(id)&&!fac.length)check(id,k,'sans usine directe')
let chain=closure(req);for(let x of chain)if(!ids.includes(x))check(id,x,'construction hors arbre')
let need=chain.map(x=>S[x]?.tier??-1)
put('production',{faction,id,L:ex('unit',id),type:k,slots:u.structure?.slots_required,slot:u.structure?.slot_type,virtuel:u.structure?.virtual_slot_type,prix:price(b.price),temps:b.build_time,exo:b.exotic_price,prerequis:req,usines:fac,types:u.unit_factory?.build_kinds,raffinerie:!!u.exotic_factory,labo:u.research_provider?.provided_research_points,tier:Math.max(-1,...need),chaine:chain,chaine_s:sum(chain.map(id=>S[id]?.research_time)),IA:u.player_ai,roles:u.ship_roles,tags:u.tags})
}
for(let [id,x] of E({exotiques:p.buildable_exotics,supply:p.max_supply,planetes:p.planet_types}))walk(x,(k,v,q)=>{if(k.endsWith('prerequisites')&&Array.isArray(v))for(let req of pr(v))if(!ids.includes(req))check(id+'.'+q,req,'hors arbre')})
let entr=p.ai.priority_scheduler_overrides.entries,look=id=>entr.find(e=>e.id==id)?.doctrine||ai.priority_scheduler.entries.find(e=>e.id==id)?.doctrine
let fact=units.find(k=>U[k]?.structure&&U[k]?.exotic_factory)
put('doctrines',{faction,ordres:entr.length,priorites:p.ai.research_priorities.length,quotas:p.ai.fleet_mix.build_kind_quotas.map(z=>z.count).join('/'),design:p.ai.force_design.template.map(x=>x.role+' '+x.share).join(', '),capital:look('capital_growth'),plancher:look('fleet_capital_floor'),exof:look('exotic_throughput')?.min_factories,slots_exo:look('exotic_throughput')?.min_factories*U[fact]?.structure?.slots_required,tech_exo:U[fact]?.build?.prerequisites,mil:look('military_labs_floor')?.max_total,tech_ult:p.buildable_exotics.at(-1)?.exotic_definition.factory_build_prerequisites,limites:p.unit_limits})
}
for(let id of D.uniforms.player.npc_players_with_reputation){let p=D.player[id],n=p.npc;put('pnj',{id,nom:p.race,plafond:n.max_fleet_supply,params:n.ai_params,unites:p.buildable_units,structures:p.structures,raids:n.max_concurrent_raids,types:n.raid_types?.length,reputation:n.reputation,allie:n.start_allied_to_playable_players})}
for(let [k,v] of E(ai))if(JSON.stringify(v)!=JSON.stringify(B.uniforms.player_ai[k]))put('ia_ecarts',{k,local:v,base:B.uniforms.player_ai[k]})
for(let [k,v] of E(a))csv(k,v)
log(a.controles?.length,a.controles?.slice(0,14),a.depart.map(x=>[x.faction,x.mere,x.slots,x.occupes,x.supply_initiale,x.commerce]));log(a.synthese_tech.map(v=>V(v).join(' ')))

