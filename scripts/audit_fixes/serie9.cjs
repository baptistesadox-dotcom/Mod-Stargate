// Série 9 — grand format des 16 portraits d'origine (question 36). Les images inutilisées (question 37) sont retirées par retirer_orphelines.cjs.
'use strict';
module.exports=({fs,path,layers,parse,read,pending,image,assert})=>{
  for(const p of ['Ancients0','Ancients1','Ancients2','Asgard0','Asgard1','Asgard2','Goauld0','Goauld1','Goauld2','Goauld3','Goauld4','Tauri0','Ori0','Wraith0','Wraith1','Wraith2']){
    const f='player_portraits/'+p+'.player_portrait',src=layers.map(l=>path.join(l,f)).find(x=>fs.existsSync(x));assert(src,f);const o=parse(read(src));o.sizes.selection='sgr_portrait_origine_'+p.toLowerCase()+'_selection';pending.set(f,o);image(o.sizes.selection,'portraits/'+p+'_selection')}
};
