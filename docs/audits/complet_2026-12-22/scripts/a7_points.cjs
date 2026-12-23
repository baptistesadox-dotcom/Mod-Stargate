const o=require('./lib.cjs');const {fs,index,E,nom,walk,couche}=o;const {dansJoueur}=require('./a3_regles.cjs');const M=JSON.parse(fs.readFileSync(o.DATA+'/mesh.json','utf8'));
const maille=s=>M[(E(s,'unit_skin')?.skin_stages?.[0]?.unit_mesh?.mesh||'').toLowerCase()];
const res={arme:[0,0,0,0,0,0],};const mq=[],loin=[],petit=[],bouche=[];const noms={};
for(const u of o.list('unit')){const U=E(u,'unit');if(!U||!U.skin_groups?.length)continue;const s=U.skin_groups[0].skins[0],m=maille(s),l=couche(u,'unit');if(!m)continue;const P=new Set(m.pts.map(p=>p.n));
 (U.weapons?.weapons||[]).forEach((w,i)=>{if(w.mesh_point&&!P.has(w.mesh_point)){mq.push([l,u,w.mesh_point,w.weapon])}
  // position hors du modele
  const q=w.weapon_position;if(q){const d=[0,1,2].map(k=>Math.max(m.mi[k]-q[k],q[k]-m.ma[k],0));const D=Math.hypot(...d);if(D>Math.max(25,m.r*.12))loin.push([l,u,w.weapon,i,q.map(x=>x|0).join(','),'ecart '+(D|0)+' (rayon '+(m.r|0)+')'])}
  for(const q of w.non_turret_muzzle_positions||[]){const d=[0,1,2].map(k=>Math.max(m.mi[k]-q[k],q[k]-m.ma[k],0));const D=Math.hypot(...d);if(D>Math.max(25,m.r*.12))bouche.push([l,u,w.weapon,i,q.map(x=>x|0).join(','),'ecart '+(D|0)+' (rayon '+(m.r|0)+')'])}})
 // gabarits
 const b=U.spatial?.box,r=U.spatial?.radius;if(b){const e=[0,1,2].map(k=>(m.ma[k]-m.mi[k])/2);const k=Math.max(...e.map((x,i)=>x/(b.extents[i]||1))),k2=Math.max(...e.map((x,i)=>(b.extents[i]||0)/(x||1)));petit.push([l,u,r,+m.r.toFixed(0),+(m.r/r).toFixed(2),b.extents.map(x=>x|0).join('x'),e.map(x=>x|0).join('x')])}}
const c=a=>[0,1,2,3].map(l=>a.filter(x=>x[0]===l).length).join('/');console.log('points d arme absents du modele',c(mq));const g={};for(const x of mq.filter(x=>x[0]===0))(g[x[1]]??=new Set()).add(x[2]);console.log(Object.keys(g).length,'unites L1');for(const u of Object.keys(g).slice(0,70))console.log('  ',u,'|',[...g[u]].join(', '),'| points:',(maille(E(u,'unit').skin_groups[0].skins[0]).pts.map(p=>p.n).slice(0,8).join(',')));
console.log('armes loin du modele',c(loin));for(const x of loin.filter(x=>x[0]===0))console.log('  ',x.slice(1).join(' | '));console.log('bouches loin du modele',c(bouche));const gb={};for(const x of bouche.filter(x=>x[0]===0))(gb[x[1]+' '+x[2]]??=[]).push(x[4]+' '+x[5]);for(const k in gb)console.log('  ',k,gb[k].length,gb[k][0]);
console.log('rayon modele / rayon unite hors 0.6..1.7 :');for(const x of petit.filter(x=>x[0]===0&&(x[4]<.6||x[4]>1.7)))console.log('  ',x.slice(1).join(' | '),dansJoueur[x[1]]||'');console.log('jeu de base hors bornes',petit.filter(x=>x[0]===3&&(x[4]<.6||x[4]>1.7)).length,'/',petit.filter(x=>x[0]===3).length);
fs.writeFileSync(o.DATA+'/gabarits.json',JSON.stringify(petit));
