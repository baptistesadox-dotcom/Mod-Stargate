// Axe 3 (suite) : objet × hôte. Bonus d'arme sans arme correspondante, hangars sans hangar, artefacts inutilisables,
// familles d'objets absentes selon les factions, pistes planétaires qui régressent.
import * as b from './base.mjs';
const {ent,list,uniq,round,sum}=b;
const flatMods=o=>Object.entries(o||{}).filter(([k])=>/_modifiers$/.test(k)).flatMap(([k,v])=>Array.isArray(v)?v.map(m=>({scope:k.replace(/_modifiers$/,''),...m})):v&&typeof v==='object'?flatMods(v):[]);
const O=b.load('objets'),rows=[],tracks=[],art=[];
const armes=u=>list(ent(u).weapons?.weapons).filter(m=>true).map(m=>({cond:!!m.required_unit_item,w:ent(m.weapon,'weapon')})).filter(x=>x.w);
for(const r of O){if(r.Type==='planet_component'||!r.Hôtes.length)continue;const o=ent(r.ID,'unit_item'),M=flatMods(o);
  for(const h of r.Hôtes){const A=armes(h),u=ent(h);
    const wm=M.filter(m=>m.scope==='weapon');const dead=wm.filter(m=>!A.some(a=>(!m.weapon_type||a.w.weapon_type===m.weapon_type)&&(!list(m.tags).length||list(m.tags).some(t=>list(a.w.tags).includes(t)))));
    const oc=o.owner_constraint?JSON.stringify(o.owner_constraint):'';
    if(dead.length&&dead.length===M.length&&!r.Capacité)rows.push({Faction:r.Faction,Objet:r.ID,Nom:r.Nom,Hôte:h,NomHôte:b.nameOf(h),Problème:'bonus d’arme sans arme compatible',Détail:dead.map(m=>m.modifier_type+' '+list(m.tags).join('/')+(m.weapon_type||'')).join('; '),Garde:oc.slice(0,160)});
    const hg=M.filter(m=>/squadron|strikecraft/.test(m.modifier_type));if(hg.length&&hg.length===M.length&&!u.carrier)rows.push({Faction:r.Faction,Objet:r.ID,Nom:r.Nom,Hôte:h,NomHôte:b.nameOf(h),Problème:'hangar sans carrier',Détail:'',Garde:oc.slice(0,160)});
    const bo=M.some(m=>m.weapon_type==='planet_bombing');
    const sh=M.filter(m=>/shield/.test(m.modifier_type));if(sh.length===M.length&&M.length&&!(u.health?.levels?.[0]?.max_shield_points))rows.push({Faction:r.Faction,Objet:r.ID,Nom:r.Nom,Hôte:h,NomHôte:b.nameOf(h),Problème:'bonus de bouclier sans bouclier',Détail:'',Garde:oc.slice(0,160)})}}
b.csv('objets_hotes_inertes',rows);
console.log('## objets inertes sur un hôte autorisé');for(const[k,v]of Object.entries(Object.groupBy(rows,r=>r.Faction+' | '+r.Objet+' | '+r.Nom+' | '+r.Problème+' | '+r.Détail+(r.Garde?' | GARDE '+r.Garde:''))))console.log(k,'::',v.map(x=>x.Hôte).join(', '));
console.log('## artefacts : gros vaisseaux exclus (balises capital_ship/super_capital_ship/titan)');
for(const f of b.factions){const big=b.units(f).filter(u=>{const o=ent(u);return o?.items?.levels?.length&&o.build&&!/structure|starbase/.test(o.build.build_kind)&&(o.items.levels.at(-1).max_ship_component_count>0)});const ok=big.filter(u=>list(ent(u).tags).some(t=>['capital_ship','super_capital_ship','titan'].includes(t)));console.log(b.label[f],'exclus :',big.filter(u=>!ok.includes(u)).map(u=>u+'('+ent(u).items.levels.at(-1).max_ship_component_count+')').join(', ')||'aucun')}
console.log('## pistes planétaires régressives (revenu au niveau n+1 inférieur au niveau n, population au maximum)');
const pops=new Map(b.uniform('planet').planet_types.map(t=>[t.name,t.population?.population_maximum||0]));
for(const f of b.factions)for(const w of list(b.player(f).planet_types)){for(const [tr,keys] of [['commerce',['credits']],['mining',['metal','crystal']]])for(const k of keys){const L=list(w.tracks[tr]);const P=pops.get(w.planet_type)||0;const inc=L.map(l=>(l[k+'_income_rate']||0)+(l[k+'_income_rate_per_population']||0)*P);for(let i=1;i<inc.length;i++)if(inc[i]<inc[i-1]-1e-9)tracks.push({Faction:b.label[f],Planète:w.planet_type,Piste:tr,Ressource:k,Niveau:`${i-1}→${i}`,Avant:round(inc[i-1],3),Après:round(inc[i],3),PopMax:P,Constantes:`${L[i-1][k+'_income_rate']||0} → ${L[i][k+'_income_rate']||0}`})}}
b.csv('pistes_regressives',tracks);for(const t of tracks)console.log(Object.values(t).join(' | '));
