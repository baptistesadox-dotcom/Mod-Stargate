const {fs,path,roots,out,log,K,V,E,uniq,sum,count,read,get,en,F,P,T,A,walk,find,write,csv,shape,files,records,J,L,B,I,D,M,H,R,ai,U,S,W,G,ex,r}=require('./db.cjs')
let a={},put=(k,v)=>(a[k]??=[]).push(v),tot={},errors=[],langs=[],stage=[],voices=[],known={},ref=[],aliases=[],suspect=[]
function test(f,p,v,t){
let opts=t.split('|'),type=opts.find(k=>ex(k,v)),L2=ex(type,v),l=L[f],row={l,f,p,v,t,type,L2}
if(!type||M[type]&&!M[type][v])errors.push(row)
if(l!=4)ref.push(row)
let k=l+' '+t;tot[k]??={l,t,n:0,absent:0};tot[k].n++;if(!type)tot[k].absent++
}
let tex='png|dds|brush',fx='particle_effect|beam_effect|shield_effect|exhaust_trail_effect'
for(let [f,o] of E(J)){
let t=f.split('.').at(-1),l=L[f],id=path.basename(f,'.'+t)
if(['entity_manifest','localized_text','gui','manifest'].includes(t))continue
if(t=='sound')test(f,'data ou nom',o.data||id,'ogg')
if(t=='particle_effect'&&l<4)put('particules',{f,l,emetteurs:o.emitters?.length,somme_max:sum((o.emitters||[]).map(e=>e.emit_max_particle_count?.[1])),durees:(o.emitters||[]).map(e=>e.emit_duration),dureePart:(o.emitters||[]).map(e=>e.particle?.max_duration)})
walk(o,(k,v,p,par)=>{
if(typeof v!='string'||!v)return
let q=p.replace(/\.\d+/g,''),key=q.split('.').at(-1)
if((R.en[v]||R.fr[v])||(/^(?:name|description|name_uppercase|race_name|faction_name|faction_description|race_description)$/.test(k)&&(/\.gui\.|^gui\./.test(p)||['research_subject','unit_item','weapon','npc_reward'].includes(t)))){
if(l<4)(known[v]??=[]).push(f+'#'+p)
if(!H.fr[v]||!H.en[v])langs.push({l,f,p,v,fr:R.fr[v],en:R.en[v]})
}
let type
if(t=='mesh_material'&&/_texture$/.test(k))type='dds|png'
else if(/^(?:mesh|biaxial_base_mesh|biaxial_barrel_mesh|uniaxial_mesh)$/.test(k))type='mesh'
else if(['particle_effect','shield_effect','exhaust_trail_effect','beam_effect','death_sequence_group'].includes(k)&&t!='weapon')type=k
else if(t=='unit_skin'&&/hyperspace_effects\..*effect|\.effects\.level_up_effect|\.flair_effects.*\.effect$/.test(q))type=fx
else if(['particle_effect','beam_effect','exhaust_trail_effect','shield_effect'].includes(t)&&/(^|_)texture$/.test(k))type='dds|png|texture_animation'
else if(/^(?:hud_icon|hud_monochrome_icon|hud_picture|tooltip_icon|tooltip_picture|selected_icon|sub_selected_icon|compressed_research_field_picture|button_background|load_screen_character_brush)$/.test(k)||q.endsWith('main_view_icon.icon'))type=tex
else if(/(^|_)sound$/.test(k)||/alias_binding\.sounds$|sounds\.move_sounds\.|sounds\.dialogue\./.test(q))type='sound|ogg'
else if(/^(?:spawned_unit|unit|player_definition_id|action_data_source|weapon|attack_target_type_groups_matching_weapon|colonize_ability|buff|required_unit_item|forced_leveled_up_ability|ability)$/.test(k))type=({spawned_unit:'unit',player_definition_id:'player',attack_target_type_groups_matching_weapon:'weapon',colonize_ability:'ability',required_unit_item:'unit_item',forced_leveled_up_ability:'ability'})[k]||k
else if(/prerequisites$/.test(key)||key=='research_subjects'||key=='research_priorities')type='research_subject'
else if(key=='skins')type='unit_skin'
else if(key=='abilities')type='ability'
else if(['buildable_units','buildable_strikecraft','structures','faction_buildable_units','ability_created_units','theme_picker_mesh_preview_units'].includes(key))type='unit'
else if(['ship_components','planet_components','build_group','starting_planet_components'].includes(key))type='unit_item'
if(type)test(f,p,v,type)
})
}
for(let [id,u] of E(U)){
let l=ex('unit',id)
for(let skin of (u.skin_groups||[]).flatMap(g=>g.skins||[])){
for(let [index,s] of (G[skin]?.skin_stages||[]).entries()){
let b=s.effects?.effect_alias_bindings||[],names=b.map(z=>z.alias_name),need=[],dialog=[],sounds=[]
for(let m of u.weapons?.weapons||[])for(let [k,v] of E(W[m.weapon]?.effects||{}))if(k.endsWith('_effect')&&typeof v=='string'){
need.push(v)
if(!names.includes(v))aliases.push({l,id,skin,index,arme:m.weapon,k,v,direct:fx.split('|').some(t=>ex(t,v))})}
walk(s.sounds?.dialogue,(k,v,p)=>{if(typeof v=='string'){dialog.push(v);if(l<4)voices.push({l,id,skin,index,p,v,source:ex('sound',v)||ex('ogg',v)})}})
walk(b,(k,v,p)=>{if(typeof v=='string'&&p.includes('sounds.'))sounds.push(v)})
stage.push({l,id,skin,index,mesh:s.unit_mesh?.mesh,icone:s.gui?.hud_icon,portrait:s.gui?.hud_picture,nom:H.fr[s.gui?.name],alias:names.length,doublons:names.length-uniq(names).length,necessaires:uniq(need).length,non_lies:uniq(need.filter(k=>!names.includes(k))),voix:dialog.length,origines:count(dialog.map(v=>v.split('_')[0])),sons_fx:count(sounds.map(v=>v.split('_')[0])),bouclier:s.effects?.shield_effect,saut:s.effects?.hyperspace_effects?.travel_effect})
}}}
let keys=uniq([...K(H.en),...K(H.fr)]).filter(k=>R.fr[k]<4||R.en[k]<4||known[k])
let rows=keys.map(k=>({k,FR:R.fr[k],EN:R.en[k],fr:H.fr[k],en:H.en[k],identique:H.fr[k]==H.en[k],longueur:H.fr[k]?.length,usages:known[k]?.length,exemple:known[k]?.[0]}))
let desc=[]
for(let [i,p] of P.entries()){
let ids=p.research.research_subjects,icons=count(ids.map(id=>S[id].hud_icon))
let key=p.gui.faction_description
desc.push({faction:F[i],key,fr:H.fr[key],en:H.en[key],plafond:p.max_supply.levels.at(-1).max_supply,mods:ids.flatMap(id=>S[id].empire_modifiers?.filter(z=>z.modifier_type=='max_supply').map(z=>[id,z.value,z.value_behavior])||[]),n:ids.length,icones:K(icons).length,maxReemploi:Math.max(...V(icons)),manqueDesc:ids.filter(id=>!S[id].description).length,plusUtilisee:E(icons).sort((a,b)=>b[1]-a[1])[0]})
}
for(let [k,v] of E({liens:ref,candidats:errors,liens_stats:V(tot),stages:stage,voix:voices,alias_a_verifier:aliases,localisation:rows,textes_a_verifier:langs,selection:desc,...a}))csv(k,v)
log('candidats',count(errors.map(x=>x.l+' '+x.t)),errors.filter(x=>x.l==1).slice(0,5),'alias',count(aliases.map(x=>x.l+':'+x.direct)),aliases.filter(x=>x.l==1).slice(0,2),'text',count(langs.map(x=>x.l)),langs.filter(x=>x.l==1).slice(0,3))
log('trads',rows.length,count(rows.map(x=>x.FR+'/'+x.EN)),rows.filter(x=>x.identique&&x.longueur>45).length,desc.map(v=>[v.n,v.icones,v.maxReemploi,v.manqueDesc]),'voix',count(voices.filter(a=>a.l==1).map(x=>x.v.split('_')[0])), 'refs',ref.length)
log('FX',a.particules.filter(x=>x.l==1).sort((x,y)=>y.somme_max-x.somme_max).slice(0,2).map(x=>[x.f,x.somme_max]))
