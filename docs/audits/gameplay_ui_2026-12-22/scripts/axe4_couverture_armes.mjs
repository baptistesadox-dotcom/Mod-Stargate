// Axes 1 et 4 : armes qu'aucune recherche de dégâts/portée/cadence n'améliore ; barres de construction ; textes FR/EN.
import * as b from './base.mjs';
import {cumul} from './axe2_cumuls.mjs';
import {weaponsOf} from './axe1_unites.mjs';
const {ent,list,uniq,round,sum}=b;const rows=[];
for(const f of b.factions){const R=cumul(f).filter(({m})=>m.scope==='weapon');const W=new Map();for(const u of b.units(f))for(const w of weaponsOf(u)){if(!W.has(w.id))W.set(w.id,{w:w.w,u:new Set(),bomb:w.bomb});W.get(w.id).u.add(u)}
  for(const [id,{w,u,bomb}] of W){const t=k=>round(sum(R.filter(({m})=>m.modifier_type===k&&(!m.weapon_type||m.weapon_type===w.weapon_type)&&(!list(m.tags).length||list(m.tags).some(x=>list(w.tags).includes(x)))).map(({m})=>m.value??m.values?.[0])),3);rows.push({Faction:b.label[f],Arme:id,Nom:b.t(w.name),Tags:list(w.tags),Bombardement:bomb,Dégâts:t('damage'),Portée:t('range'),Cadence:t('cooldown_duration'),Pénétration:t('penetration'),Unités:[...u]})}}
b.csv('armes_couverture_recherche',rows);
console.log('## armes sans aucune recherche de dégâts');for(const r of rows.filter(r=>!r.Bombardement&&!r.Dégâts))console.log('  ',r.Faction,r.Arme,'['+r.Tags.join('/')+']',r.Unités.map(x=>x.replace(/^[a-z]+_/,'')).join(', ').slice(0,160));
console.log('## bombardement sans recherche');for(const r of rows.filter(r=>r.Bombardement&&!r.Dégâts))console.log('  ',r.Faction,r.Arme,'['+r.Tags.join('/')+']',r.Unités.length+' unités');
console.log('## barres de construction : unités par groupe / colonnes');
const show=(f,n)=>{const p=b.player(f);const U=[...list(p.buildable_units),...list(p.faction_buildable_units)];return list(p.unit_build_groups).map(g=>{const c=uniq(U).filter(u=>ent(u)?.build?.build_group_id===g.id).length;return g.id.replace('mem_','m_')+' '+c+'/'+g.column_count+(c>g.column_count*2?' DÉBORDE':'')}).join(' | ')+' || structures '+list(p.structure_build_groups).map(g=>{const c=uniq([...list(p.structures),...list(p.faction_structures)]).filter(u=>(ent(u)?.structure?.slot_type||ent(u)?.structure?.structure_slot_type||'')===g.structure_slot_type).length;return g.id+' '+c+'/'+g.column_count}).join(' | ')};
for(const f of [...b.factions,'trader_loyalist','advent_loyalist','vasari_loyalist'])console.log('  ',b.label[f]||f,show(f));
for(const f of b.factions){const p=b.player(f),G=new Set(list(p.unit_build_groups).map(g=>g.id));const bad=uniq([...list(p.buildable_units),...list(p.faction_buildable_units)]).filter(u=>ent(u)?.build?.build_group_id&&!G.has(ent(u).build.build_group_id));if(bad.length)console.log('GROUPE ABSENT',b.label[f],bad.map(u=>u+':'+ent(u).build.build_group_id).join(', '))}
// textes
const L1=['fr','en'].map(l=>b.parse(b.fs.readFileSync(b.layers[0]+'/localized_text/'+l+'.localized_text','utf8')));
const own=Object.keys(L1[0]);const same=own.filter(k=>L1[0][k]===L1[1][k]&&b.plain(L1[0][k]).split(' ').length>4);const noEn=own.filter(k=>L1[1][k]==null),noFr=Object.keys(L1[1]).filter(k=>L1[0][k]==null);
console.log('textes L1',own.length,'identiques FR/EN',same.length,same.slice(0,4).join(', '),'| sans EN',noEn.length,'| sans FR',noFr.length);
for(const [n,re] of [['Supply dans FR',/\bSupply\b/],['Hive Ship FR',/\bHive\b/],['Luxien',/\bLuxien/],['ZPM FR',/\bZPM\b/],['Replicator FR',/\bReplicators?\b/],['double espace/ponctuation',/ ,|\.\.(?!\.)| \./],['TEC/Advent/Vasari FR',/\b(TEC|Avènement|Advent|Vasari)\b/]]){const h=own.filter(k=>re.test(b.plain(L1[0][k])));console.log(n,h.length,h.slice(0,5).join(', '))}
// textes L2 encore anglais en français sur contenu atteint
const reach=new Set();for(const k of Object.keys(b.load('proprietaires'))){const[e,i]=k.split(':');b.strings(ent(i,e)||{}).forEach(([v,p])=>{if(/name|description|text/.test(p))reach.add(v)})}const un=[...reach].filter(k=>b.en[k]&&b.fr[k]===b.en[k]&&/\b(the|and|with|of|your)\b/i.test(b.plain(b.fr[k])));console.log('textes atteints restés en anglais',un.length,un.slice(0,8).join(', '));const miss=[...reach].filter(k=>b.en[k]&&!b.fr[k]);console.log('clés atteintes sans FR',miss.length,miss.slice(0,8).join(', '));
