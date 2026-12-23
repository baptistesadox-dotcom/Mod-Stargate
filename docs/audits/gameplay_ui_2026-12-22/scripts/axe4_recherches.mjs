// Axe 4 : arbres de recherche. Intégrité, coûts, effets réels et unités touchées.
import * as b from './base.mjs';
const {ent,list,flat,uniq,sum,round}=b;
const issues=[],rows=[],tiers=[],cumul=[];const mark=(f,t,id,d)=>issues.push({Faction:b.label[f],Type:t,Recherche:id,Nom:b.t(ent(id,'research_subject')?.name),Détail:d});
const scopes=['unit','weapon','planet','empire','exotic','npc','unit_factory','strikecraft'];
export const mods=o=>Object.entries(o||{}).filter(([k,v])=>/_modifiers$/.test(k)).flatMap(([k,v])=>Array.isArray(v)?v.map(m=>({scope:k.replace(/_modifiers$/,''),...m})):v&&typeof v==='object'?mods(v):[]);
const val=m=>m.value??m.values?.[0];
for(const f of b.factions){const p=b.player(f),S=b.subjects(f),U=b.units(f).filter(u=>ent(u)),I=b.items(f),W=uniq([...U.flatMap(u=>list(ent(u).weapons?.weapons).map(w=>w.weapon))]);
  const factionStrings=new Map();
  // qui dépend de chaque recherche ?
  const dep=new Map(S.map(s=>[s,[]]));const use=(o,who)=>b.strings(o).forEach(([v])=>{if(dep.has(v))dep.get(v).push(who)});
  U.forEach(u=>{const o=ent(u);use(o.build,'unité '+u);use(o.weapons,'arme '+u);use(o.carrier,'hangar '+u);use(o.abilities,'capacité '+u);list(o.abilities).flatMap(a=>list(a.abilities)).forEach(a=>{const x=ent(a,'ability');use(x,'capacité '+a);const ads=ent(x?.action_data_source,'action_data_source');use(ads,'capacité '+a)});const r={...o};for(const k of['build','weapons','carrier','abilities'])delete r[k];use(r,'propriété '+u)});
  I.forEach(i=>{const o=ent(i,'unit_item');use(o,'objet '+i);if(o?.ability){const x=ent(o.ability,'ability');use(x,'objet '+i);use(ent(x?.action_data_source,'action_data_source'),'objet '+i)}});
  S.forEach(s=>use(ent(s,'research_subject'),'recherche '+s));
  const q={...p};delete q.research;delete q.ai;use(q,'joueur');
  // buffs atteints
  const own=b.load('proprietaires');for(const [k,w] of Object.entries(own))if(/^(buff|action_data_source):/.test(k)&&w.includes(b.label[f])){const[i,id]=k.split(':');use(ent(id,i),i+' '+id)}
  for(const d of ['civilian','military'])p.research.research_domains[d].research_tiers.forEach((t,i)=>tiers.push({Faction:b.label[f],Domaine:d,Palier:i,Points:t.required_research_points,Durée:t.acquire_time,Prix:b.price(t.price),Exo:b.exo(t.exotic_price),Bonus:mods(t.player_modifiers).map(m=>m.modifier_type+' '+val(m)).join(', '),Fond:t.button_background}));
  const coords=new Map();
  for(const s of S){const o=ent(s,'research_subject'),pre=flat(o.prerequisites),M=mods(o);
    const c=[o.domain,o.field,...o.field_coord].join('/');if(coords.has(c))mark(f,'collision de coordonnées',s,c+' avec '+coords.get(c));coords.set(c,s);
    const fields=p.research.research_domains[o.domain]?.research_fields.map(x=>x.id)||[];if(!fields.includes(o.field))mark(f,'champ inexistant',s,o.domain+'/'+o.field);
    for(const r of pre){const q=ent(r,'research_subject');if(q&&q.tier>o.tier)mark(f,'prérequis de palier supérieur',s,`${r} T${q.tier} > T${o.tier}`);
      if(q&&q.domain===o.domain&&q.field===o.field&&q.field_coord[0]>=o.field_coord[0]&&q.field_coord[1]===o.field_coord[1])mark(f,'prérequis affiché à droite ou au même endroit',s,r+' ['+q.field_coord+'] → ['+o.field_coord+']')}
    // colonne/palier
    const affected=M.map(m=>{const T=list(m.tags),K=list(m.unit_kinds||m.strikecraft_kinds||m.build_kinds),ids=list(m.unit_ids||m.units||m.weapon_ids);
      let n=null,who=[];
      if(m.scope==='unit'){who=U.filter(u=>!T.length||T.some(t=>list(ent(u).tags).includes(t)));if(K.length)who=who.filter(u=>K.includes(ent(u).build?.build_kind)||K.includes(ent(u).target_filter_unit_type)||K.includes(ent(u).strikecraft?.kind));n=who.length}
      if(m.scope==='weapon'){who=W.filter(w=>{const o=ent(w,'weapon');return o&&(!T.length||T.some(t=>list(o.tags).includes(t)))&&(!m.weapon_type||m.weapon_type===o.weapon_type)});n=who.length}
      return {m,n,who}});
    for(const a of affected)if(a.n===0)mark(f,'modificateur sans cible',s,a.m.scope+' '+a.m.modifier_type+' '+JSON.stringify(a.m.tags||a.m.unit_kinds||a.m.weapon_type||''));
    for(const m of M)if(val(m)===0)mark(f,'modificateur nul',s,m.scope+' '+m.modifier_type);
    const deps=uniq(dep.get(s)).filter(x=>!x.startsWith('recherche ')||true);
    const provides=['windfall','buff_providers','planet_type_groups','colonizable_planet_type_group','unlocks'].filter(k=>o[k]);
    const known=new Set(['version','domain','tier','field','field_coord','research_time','price','exotic_price','prerequisites','name','name_uppercase','description','extra_text_filter_strings','hud_icon','tooltip_icon','tooltip_picture','overlay_icon']);
    const effects=Object.keys(o).filter(k=>!known.has(k));
    const nonRes=deps.filter(d=>!d.startsWith('recherche '));
    if(!effects.length&&!nonRes.length)mark(f,'recherche sans effet ni déblocage',s,'dépendances : '+deps.join(', '));
    rows.push({Faction:b.label[f],ID:s,Nom:b.t(o.name),Couche:b.layer(s,'research_subject'),Domaine:o.domain,Champ:o.field,Palier:o.tier,Coord:o.field_coord,Durée:o.research_time,Prix:b.price(o.price),Valeur:b.worth(o.price),Exo:b.exo(o.exotic_price),ExoN:b.exoN(o.exotic_price),Prérequis:pre,PrérequisET:list(o.prerequisites).length,Effets:effects,Modificateurs:M.map(m=>[m.scope,m.modifier_type,m.value_behavior==='scalar'?round(val(m)*100,2)+'%':'+'+val(m),list(m.tags).join('/')||'',m.weapon_type||'',list(m.unit_kinds||m.strikecraft_kinds||m.build_kinds).join('/'),m.ownership?'('+m.ownership+')':''].filter(Boolean).join(' ')),Cibles:affected.map(a=>a.n==null?'':a.n),Débloque:nonRes,Icône:o.hud_icon||'',Illustration:o.tooltip_picture||'',Description:b.plain(b.t(o.description))});
    for(const m of M)cumul.push({f,s,t:o.tier,d:o.domain,m})}
}
b.csv('recherches',rows);b.csv('recherches_problemes',issues);b.csv('paliers',tiers);b.save('recherches',rows);b.save('cumul_recherches',cumul);
for(const[k,v]of Object.entries(Object.groupBy(issues,i=>i.Type))){console.log('##',k,v.length);v.slice(0,60).forEach(x=>console.log('  ',x.Faction,x.Recherche,'|',x.Nom,'|',x.Détail))}
console.log('--- paliers');for(const f of b.factions)for(const d of ['civilian','military']){const T=tiers.filter(t=>t.Faction===b.label[f]&&t.Domaine===d);console.log(b.label[f],d,'pts',T.map(t=>t.Points).join('/'),'prix',T.map(t=>t.Prix).join(' '),'exo',T.map(t=>t.Exo||'-').join(' ; '),'durée',T.map(t=>t.Durée).join('/'),'|',T.map(t=>t.Bonus).join(' ; '))}
console.log('--- par palier');for(const f of b.factions){const R=rows.filter(r=>r.Faction===b.label[f]);console.log(b.label[f],R.length,[0,1,2,3,4].map(t=>{const x=R.filter(r=>r.Palier===t);return `T${t}:${x.length} moy ${Math.round(sum(x.map(r=>r.Valeur))/x.length)} ${Math.round(sum(x.map(r=>r.Durée))/x.length)}s exo${sum(x.map(r=>r.ExoN))}`}).join(' | '),'total',sum(R.map(r=>r.Valeur)),'temps',sum(R.map(r=>r.Durée)),'exo',sum(R.map(r=>r.ExoN)))}
