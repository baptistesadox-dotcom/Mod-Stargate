// Objets planetaires : emplacements par type de planete contre objets posables ; objets poses nulle part
const {E,PJ,COURT,T,read,index}=require('./lib.cjs');
const pu=read(index('uniforms').get('planet.uniforms')[0].p);
for(const p of PJ){const j=E(p,'player');const it=[...new Set([...(j.planet_components||[]),...(j.faction_planet_components||[])])];const R={};let nulle=[];for(const x of it){const I=E(x,'unit_item');if(!I)continue;const g=I.planet_type_groups||[];const types=g.flatMap(a=>a.planet_types||[]);if(I.planet_type_groups&&!types.length)nulle.push(x);for(const t of types)(R[t]??=[]).push(x)}
 const slots={};for(const t of j.planet_types||[]){const n=[].concat(t.planet_type||t.planet_types||[]);let m=0;for(const k in t.tracks||{})for(const l of t.tracks[k])if(l.max_planet_component_slots!==undefined||l.max_planet_component_count!==undefined)m=Math.max(m,l.max_planet_component_slots??l.max_planet_component_count);for(const q of n)slots[q]=m}
 console.log(COURT[p],'objets planetaires',it.length,'| sans type de planete',nulle.length,nulle.slice(0,5).join(','),'| types sans aucun objet',Object.keys(slots).filter(t=>!R[t]).join(',')||'aucun')}
const ex=E('sgr_tauri','player').planet_types[0].tracks;console.log(Object.keys(ex).map(k=>k+':'+Object.keys(ex[k][1]||ex[k][0]||{}).join('/')).join(' | ').slice(0,900));
