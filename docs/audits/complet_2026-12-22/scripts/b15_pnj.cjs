// PNJ : recompenses et unites verrouillees par une recherche que personne ne peut faire ; comparaison avec le jeu de base
const {E,list,T,couche,nom,walk,index}=require('./lib.cjs');
const P=list('player',3).filter(p=>/npc|pirate|militia|guardian|trader_.*npc|viturak|jiskun|pranast|aluxian|kelltan|wayfarer/i.test(p)||E(p,'player')?.npc);
for(const p of P){const j=E(p,'player');if(!j)continue;const rs=new Set([...(j.research?.research_subjects||[]),...(j.research?.faction_research_subjects||[])]);const us=[...new Set([...(j.buildable_units||[]),...(j.faction_buildable_units||[]),...(j.structures||[])])];const v=[];for(const u of us){const U=E(u,'unit');const pre=U?.build?.prerequisites;if(pre&&pre.length&&!pre.some(g=>[].concat(g).every(r=>rs.has(r))))v.push(u)}
 const its=[...new Set([...(j.ship_components||[]),...(j.planet_components||[])])];const vi=its.filter(u=>{const U=E(u,'unit_item');const pre=U?.build_prerequisites;return pre&&pre.length&&!pre.some(g=>[].concat(g).every(r=>rs.has(r)))});
 console.log(p,'L'+(couche(p,'player')+1),'| unites',us.length,'recherches',rs.size,'| verrouillees',v.length,v.slice(0,8).join(', '),'| objets verrouilles',vi.length+'/'+its.length)}
