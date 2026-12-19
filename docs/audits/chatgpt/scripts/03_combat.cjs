const {fs,path,roots,out,log,K,V,E,uniq,sum,count,read,get,en,F,P,T,A,walk,find,write,csv,shape,files,records,J,L,B,I,D,M,H,R,ai,U,S,W,G,ex,r}=require('./db.cjs')
let a=[],we=[],ab=[],curves=[],bench=[],map={},roles=[],list=(p)=>uniq([...p.buildable_units,...p.structures,...p.buildable_strikecraft])
function tier(req){return Math.max(-1,...(req||[]).flat(Infinity).map(i=>S[i]?Math.max(S[i].tier,tier(S[i].prerequisites)):-1))}
function weapons(id){let unit=U[id],wlist=unit.weapons?.weapons||[]
return wlist.map((m,i)=>{let w=W[m.weapon];if(!w)throw Error(id+' '+m.weapon)
let f=w.firing||{},b=f.torpedo_firing_definition,root=w.burst_pattern?.length||1,eff=w.effects?.burst_pattern?.length||1
let d=w.damage/w.cooldown_duration||0
return {id,i,arme:m.weapon,L:ex('weapon',m.weapon),type:w.weapon_type,mode:f.firing_type,cible:w.uniforms_target_filter_id,groupes:w.attack_target_type_groups,tags:w.tags,degats:w.damage,cd:w.cooldown_duration,salve:root,salve_effets:eff,d,d_alt:d*root,penetration:w.penetration,portee:w.range,bypass:b?.bypass_shields_chance||f.bypass_shields_chance||(w.damage_affect_type=='hull_and_armor_only'?1:0),torpille:b?.spawned_unit,duree:b?.duration,arc:m.yaw_arc,recherche:m.required_research_prerequisites,item:m.required_unit_item,dispo:!m.required_research_prerequisites&&!m.required_unit_item}
})}
function def(h){return (h?.max_hull_points||0)+(h?.max_shield_points||0)+(h?.max_armor_points||0)}
function val(o){return (o?.credits||0)+1.5*((o?.crystal||0)+(o?.metal||0))}
function metric(id,faction,p){
let u=U[id],b=u.build||{},s=b.supply_cost,c=val(b.price),h=u.health?.levels?.[0]||{},raw=def(h),l=u.levels?.levels||[],w=weapons(id),base=w.filter(x=>x.type=='normal'&&x.dispo),d=sum(base.map(x=>x.d)),cap=(u.carrier?.base_max_squadron_capacity||0)+(l[0]?.unit_modifiers?.additive_values?.max_squadron_capacity||0),capMax=(u.carrier?.base_max_squadron_capacity||0)+(l.at(-1)?.unit_modifiers?.additive_values?.max_squadron_capacity||0)
let sq=(p?.buildable_strikecraft||[]).filter(i=>u.carrier?.strikecraft_kinds.includes(U[i].strikecraft?.kind)).map(i=>({id:i,n:U[i].strikecraft.squadron_size,d:sum(weapons(i).filter(x=>x.type=='normal'&&x.dispo).map(x=>x.d))*U[i].strikecraft.squadron_size}))
let abilities=(u.abilities||[]).flatMap(g=>g.abilities||[])
if(!map[id]){
map[id]=1;we.push(...w)
for(let key of abilities){let t=D.ability[key],y=D.action_data_source[t?.action_data_source],x=t?.active_actions,z=Object.fromEntries((y?.action_values||[]).map(v=>[v.action_value_id,v.action_value.values]))
ab.push({id,capacite:key,L:ex('ability',key),source:t?.action_data_source,niveau:t?.level_source,prerequis:t?.level_prerequisites,activation:x?.targeting_type,auto:x?.auto_cast?.enabled_by_default_behavior,cd:z[x?.cooldown_time],cout_am:z[x?.antimatter_cost],am1:(u.antimatter?.max_antimatter||0)+(l[0]?.unit_modifiers?.additive_values?.max_antimatter||0),valeurs:z,actions:find(t,/^action_type$/).map(x=>x[1]),operateurs:find(t,/operator_type$/).map(x=>x[1])})}}
return {faction,id,L:ex('unit',id),type:b.build_kind||u.strikecraft?.kind,tier:tier(b.prerequisites),s,cout:c,exo:sum((b.exotic_price||[]).map(e=>e.count)),temps:b.build_time,coque:h.max_hull_points,arm:h.max_armor_points,bouclier:h.max_shield_points,force:h.armor_strength,durabilite:u.health?.durability,PV:raw,PVmax:def(u.health?.levels?.at(-1)),PV_s:r(raw/s),PV_1000:r(raw*1000/c),ehp25_s:r(raw/(s*.75)),regen:[h.hull_point_restore_rate,h.armor_point_restore_rate,h.shield_point_restore_rate],delais:[h.hull_point_restore_cooldown_duration_after_damage_taken,h.armor_point_restore_cooldown_duration_after_damage_taken,h.shield_point_restore_cooldown_duration_after_damage_taken],rebond:h.shield_burst_restore,vitesse:u.physics?.max_linear_speed,canons:base.length,dps:r(d),dps_s:r(d/s),dps_1000:r(1000*d/c),dps_salves_racine:r(sum(base.map(x=>x.d_alt))),dps_avec_recherche:r(sum(w.filter(x=>x.type=='normal'&&!x.item).map(x=>x.d))),dps_bombe:r(sum(w.filter(x=>x.type=='planet_bombing'&&x.dispo).map(x=>x.d))),perfo:r(sum(base.map(x=>x.d*x.penetration))/d),bypass_pct:r(100*sum(base.map(x=>x.d*x.bypass))/d),dps_torpilles:r(sum(base.filter(x=>x.torpille).map(x=>x.d))),portee:Math.max(0,...base.map(x=>x.portee)),tirs_s:r(sum(base.map(x=>x.salve/x.cd))),capacite:cap,capaciteMax:capMax,sq,appareilsMax:capMax*Math.max(0,...sq.map(z=>z.n)),dps_avec_ailes:r(d+cap*Math.max(0,...sq.map(z=>z.d))),actifs:abilities,ratio:u.player_ai?.max_count_to_fleet_supply_ratio,poids:u.player_ai?.attack_ship_weight_scalar}
}
let med=l=>{let b=l.filter(Number.isFinite).sort((a,b)=>a-b);return b.length?r((b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2):null}
for(let [i,p] of P.entries()){
let faction=F[i],rows=list(p).map(id=>metric(id,faction,p));a.push(...rows)
for(let phase of [0,2,4]){let pool=rows.filter(v=>v.s>0&&['frigate','corvette','cruiser'].includes(v.type)&&v.tier<=phase&&v.dps>0&&U[v.id].ship_roles?.includes('attack_ship'))
let top=pool.toSorted((a,b)=>b.dps_s-a.dps_s)[0]
curves.push({faction,phase,n:pool.length,dps_s:med(pool.map(x=>x.dps_s)),PV_s:med(pool.map(x=>x.PV_s)),dps_1000:med(pool.map(x=>x.dps_1000)),PV_1000:med(pool.map(x=>x.PV_1000)),perfo:med(pool.map(x=>x.perfo)),max:top?.id,pic:top?.dps_s,liste:pool.map(v=>v.id)})}
for(let type of ['capital_ship','titan','starbase']){let pool=rows.filter(v=>v.type==type);bench.push({faction,type,n:pool.length,dps:med(pool.map(x=>x.dps)),PV:med(pool.map(x=>x.PV)),dps_s:med(pool.map(x=>x.dps_s)),PV_s:med(pool.map(x=>x.PV_s)),dps_1000:med(pool.map(x=>x.dps_1000)),PV_1000:med(pool.map(x=>x.PV_1000)),perfo:med(pool.map(x=>x.perfo)),max:pool.map(x=>x.id)})}
}
for(let [k,v] of E({unites:a,montages:we,capacites:ab,courbes:curves,grands:bench}))csv(k,v)
write('mesures.json',JSON.stringify({a,curves,bench,ab}))
log(curves.map(z=>[z.faction,z.phase,z.n,z.dps_s,z.PV_s,z.max,z.pic].join(' ')).join('\n'))
log(a.filter(x=>x.type=='titan'||x.type=='starbase').map(x=>[x.id,x.s,x.dps,x.dps_s,x.PV,x.PV_s,x.perfo,x.capacite,x.appareilsMax].join(' ')).join('\n'))
log('am',ab.filter(x=>x.cout_am?.[0]>x.am1).map(z=>[z.id,z.capacite,z.am1,z.cout_am[0]]).slice(0,8),'armes',we.length,ab.length)
