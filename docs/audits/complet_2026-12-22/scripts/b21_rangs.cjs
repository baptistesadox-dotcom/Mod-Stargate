// Rangs de capacite : niveaux exiges atteignables, longueur des valeurs, progression dans le bon sens
const {E,list,couche,T,nom}=require('./lib.cjs');
const hote={};for(const u of list('unit',1)){const U=E(u,'unit');for(const g of [].concat(U.abilities||[]))for(const a of g.abilities||[])(hote[a]??=[]).push([u,U.levels?.levels?.length||0])}
const vu=new Set();let n=0;for(const a in hote){const A=E(a,'ability');if(!A)continue;const m=A.min_required_unit_levels;const ds=A.action_data_source&&E(A.action_data_source,'action_data_source');
 if(A.level_source==='internal_level'){n++;const lv=Math.max(...hote[a].map(h=>h[1]));if(!m?.length)console.log('SANS RANG',a,hote[a].map(h=>h[0]).join(','));else{if(Math.max(...m)>=lv)console.log('RANG INATTEIGNABLE',a,JSON.stringify(m),'niveaux',lv,hote[a].map(h=>h[0]).join(','));for(let i=1;i<m.length;i++)if(m[i]<m[i-1])console.log('ORDRE',a,JSON.stringify(m))}
  if(ds&&m?.length)for(const v of ds.action_values||[]){const q=v.action_value?.values;if(q&&q.length>1&&q.length!==m.length)console.log('LONGUEUR',a,'rangs',m.length,v.action_value_id,q.length,JSON.stringify(q).slice(0,80))}}
 // capacites a rang de recherche
 if(A.level_source==='research_prerequisites_per_level'){const L=A.level_prerequisites||[];if(ds)for(const v of ds.action_values||[]){const q=v.action_value?.values;if(q&&q.length>1&&q.length!==L.length)console.log('LONGUEUR RECHERCHE',a,'rangs',L.length,v.action_value_id,q.length,JSON.stringify(q).slice(0,80))}}
 // capacite sans niveau avec plusieurs valeurs : seule la premiere sert
 if(!A.level_source&&ds)for(const v of ds.action_values||[]){const q=v.action_value?.values;if(q&&q.length>1&&new Set(q).size>1)console.log('VALEURS JAMAIS ATTEINTES',a,v.action_value_id,JSON.stringify(q).slice(0,80),'hote',hote[a].map(h=>h[0]).slice(0,3).join(','))}}
console.log('capacites a rangs lues',n);
