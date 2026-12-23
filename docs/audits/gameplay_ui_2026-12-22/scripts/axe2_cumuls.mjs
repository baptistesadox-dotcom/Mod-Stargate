// Axes 2 et 4 : cumuls maximaux des modificateurs (paliers + recherches + objets équipables) par vaisseau et par faction.
import * as b from './base.mjs';
const {ent,list,sum,round,uniq}=b;
const flatMods=o=>Object.entries(o||{}).filter(([k])=>/_modifiers$/.test(k)).flatMap(([k,v])=>Array.isArray(v)?v.map(m=>({scope:k.replace(/_modifiers$/,''),...m})):v&&typeof v==='object'?flatMods(v):[]);
const val=(m,last)=>m.value??(last?m.values?.at(-1):m.values?.[0]);
const touches=(m,u,w)=>{const T=list(m.tags);const K=list(m.unit_kinds||m.build_kinds);
  if(m.ownership&&!/self|own|friendly/.test(m.ownership))return false;
  if(m.scope==='unit')return (!T.length||T.some(t=>list(u.tags).includes(t)))&&(!K.length||K.includes(u.build?.build_kind)||K.includes(u.target_filter_unit_type));
  if(m.scope==='weapon'){if(m.weapon_type&&m.weapon_type!==w?.weapon_type)return false;return !T.length||T.some(t=>list(w?.tags).includes(t))}
  return !T.length&&true};
const rows=[],emp=[];
export function cumul(f){const p=b.player(f),R=[];
  for(const d of ['civilian','military'])p.research.research_domains[d].research_tiers.forEach((t,i)=>flatMods(t.player_modifiers).forEach(m=>R.push({from:'palier '+d+' '+i,tier:i,m})));
  for(const s of b.subjects(f)){const o=ent(s,'research_subject');flatMods(o).forEach(m=>R.push({from:s,tier:o.tier,m}))}
  return R}
for(const f of b.factions){const R=cumul(f);
  for(const id of b.units(f)){const u=ent(id);if(!u.build)continue;const ws=uniq(list(u.weapons?.weapons).map(x=>x.weapon)).map(x=>ent(x,'weapon')).filter(w=>w&&w.weapon_type!=='planet_bombing');
    const total={};const add=(k,v,b)=>{(total[k]??={s:0,a:0});total[k][b==='scalar'?'s':'a']+=v};
    for(const {m} of R){if(m.scope==='unit'&&touches(m,u))add(m.modifier_type,val(m),m.value_behavior)}
    const best=ws.map(w=>{const x={};for(const {m} of R)if(m.scope==='weapon'&&touches(m,u,w)){(x[m.modifier_type]??=0);if(m.value_behavior==='scalar')x[m.modifier_type]+=val(m)}return {w:w.name,...x}});
    const mx=k=>best.length?round(Math.max(...best.map(x=>x[k]||0)),3):0,mn=k=>best.length?round(Math.min(...best.map(x=>x[k]||0)),3):0;
    const s=k=>round(total[k]?.s||0,3),a=k=>round(total[k]?.a||0,3);
    // objets : meilleur montage par emplacement (somme des bonus scalaires)
    rows.push({Faction:b.label[f],Unité:id,Kind:u.build.build_kind,Groupe:u.build.build_group_id||'',Coque:s('max_hull_points'),Blindage:s('max_armor_points'),Bouclier:s('max_shield_points'),RegBouclierPct:s('shield_point_restore_rate'),RegBouclierAdd:a('shield_point_restore_rate'),RegCoqueAdd:a('hull_point_restore_rate'),DégâtsReçus:s('damage_taken'),Dégâts:mx('damage'),DégâtsMin:mn('damage'),Cadence:mn('cooldown_duration'),CadenceMax:mx('cooldown_duration'),Portée:mx('range'),Pénétration:mx('penetration'),TempsConstr:s('build_time'),Prix:s('build_price'),Recharge:s('ability_cooldown_duration'),Antimatière:s('max_antimatter'),AntimatièreReg:s('antimatter_restore_rate'),EscadAdd:a('max_squadron_capacity'),EscadPct:s('max_squadron_capacity'),EscadTemps:s('strikecraft_build_time'),Hyper:s('hyperspace_speed'),Charge:s('hyperspace_charge_time'),Vitesse:s('max_linear_speed')})}
  const e={};for(const {m,from} of R)if(m.scope==='empire'||m.scope==='planet'||m.scope==='unit_factory'||m.scope==='exotic'||m.scope==='npc'){const k=m.scope+'.'+m.modifier_type+(m.value_behavior==='scalar'?'%':'+')+(m.ownership?'('+m.ownership+')':'')+(list(m.tags||m.build_kinds||m.unit_kinds||m.exotic_types||m.planet_types).length?'['+list(m.tags||m.build_kinds||m.unit_kinds||m.exotic_types||m.planet_types).join('/')+']':'');e[k]=(e[k]||0)+(val(m)||0)}
  for(const[k,v]of Object.entries(e))emp.push({Faction:b.label[f],Modificateur:k,Total:round(v,4)})}
b.csv('cumuls_unites',rows);b.csv('cumuls_empire',emp);b.save('cumuls_unites',rows);
if(process.argv[1]?.endsWith('axe2_cumuls.mjs')){
const pick={};for(const r of rows){const k=r.Faction+' '+r.Kind;if(['corvette','frigate','cruiser','capital_ship','titan','starbase','structure'].includes(r.Kind))(pick[k]??=[]).push(r)}
const rng=(a,k)=>{const v=a.map(x=>x[k]);const lo=Math.min(...v),hi=Math.max(...v);return lo===hi?String(lo):lo+'..'+hi};
for(const[k,a]of Object.entries(pick))console.log(k,a.length,['Coque','Blindage','Bouclier','RegBouclierPct','DégâtsReçus','Dégâts','DégâtsMin','Cadence','CadenceMax','Portée','Pénétration','TempsConstr','Prix','Recharge','Antimatière','EscadAdd','EscadTemps','Hyper','Charge','Vitesse'].map(c=>[c,rng(a,c)]).filter(([,v])=>v!=='0').map(([c,v])=>c+' '+v).join(' | '));
console.log('--- empire');const keys=uniq(emp.map(e=>e.Modificateur)).sort();for(const k of keys)console.log(k,b.factions.map(f=>emp.find(e=>e.Faction===b.label[f]&&e.Modificateur===k)?.Total??'·').join(' | '))}
