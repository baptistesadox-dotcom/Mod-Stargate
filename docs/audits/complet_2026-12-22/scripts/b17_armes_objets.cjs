// Armes debloquees par un objet : l'objet existe-t-il, est-il achetable par le joueur et posable sur ce vaisseau ?
const {E,PJ,COURT,T,couche,nom,list}=require('./lib.cjs');
let nb=0;const pb=[];for(const p of PJ){const j=E(p,'player');const it=new Set([...(j.ship_components||[]),...(j.faction_ship_components||[]),...(j.planet_components||[])]);const us=[...new Set([...(j.buildable_units||[]),...(j.faction_buildable_units||[]),...(j.structures||[]),...(j.ability_created_units||[])])];
 for(const u of us){const U=E(u,'unit');for(const w of U?.weapons?.weapons||[]){const r=w.required_unit_item;if(!r)continue;nb++;const I=E(r,'unit_item');const tags=new Set(U.tags||[]);let m='';if(!I)m='objet absent';else if(!it.has(r))m='objet hors liste du joueur';else if(I.required_unit_tags&&!I.required_unit_tags.some(t=>tags.has(t)))m='balise du vaisseau incompatible '+JSON.stringify(I.required_unit_tags)+' / '+JSON.stringify([...tags]);else if(!U.items)m='vaisseau sans emplacement';if(m)pb.push(COURT[p]+' | '+u+' "'+nom(u)+'" | '+r+' | '+m)}
  // capacites et hangars lies a un objet
 }}
console.log('armes liees a un objet',nb,'| problemes',pb.length);const c={};for(const x of pb)c[x]=(c[x]||0)+1;for(const k in c)console.log(c[k]+'x',k);
// recherches exigees par une arme : dans la liste du joueur ?
let n2=0;for(const p of PJ){const j=E(p,'player');const rs=new Set([...(j.research?.research_subjects||[])]);const us=[...new Set([...(j.buildable_units||[]),...(j.faction_buildable_units||[]),...(j.structures||[])])];for(const u of us){const U=E(u,'unit');for(const w of U?.weapons?.weapons||[]){const g=w.required_research_prerequisites;if(!g)continue;n2++;if(!g.some(a=>[].concat(a).every(q=>rs.has(q))))console.log('ARME INACCESSIBLE',COURT[p],u,w.weapon,JSON.stringify(g))}
 for(const g of [].concat(U?.abilities||[]))for(const a of g.abilities||[]){const A=E(a,'ability');const lp=A?.level_prerequisites;if(!lp)continue;lp.forEach((x,i)=>{if(x&&x.length&&!x.some(q=>[].concat(q).every(r=>rs.has(r))))console.log('CAPACITE INACCESSIBLE',COURT[p],u,a,'rang',i+1,JSON.stringify(x))})}}}
console.log('armes liees a une recherche',n2);
