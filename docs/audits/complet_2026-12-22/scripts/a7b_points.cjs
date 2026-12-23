const o=require('./lib.cjs');const {fs,index,E,nom,walk,couche}=o;const {dansJoueur}=require('./a3_regles.cjs');const M=JSON.parse(fs.readFileSync(o.DATA+'/mesh.json','utf8'));
const maille=s=>M[(E(s,'unit_skin')?.skin_stages?.[0]?.unit_mesh?.mesh||'').toLowerCase()];const trouve=(m,n)=>m.pts.some(p=>p.n===n||p.n.startsWith(n+'-')||p.n.startsWith(n+'.'));
const mq=[];for(const u of o.list('unit')){const U=E(u,'unit');if(!U?.skin_groups?.length)continue;for(const g of U.skin_groups)for(const s of g.skins){const m=maille(s);if(!m)continue;(U.weapons?.weapons||[]).forEach((w,i)=>{if(w.mesh_point&&!trouve(m,w.mesh_point))mq.push([couche(u,'unit'),u,w.mesh_point,w.weapon,i,!!E(w.weapon,'weapon')?.turret,s])})}}
const c=[0,1,2,3].map(l=>mq.filter(x=>x[0]===l).length).join('/');console.log('armes sans point sur le modele L1/L2/L3/L4 :',c);for(const x of mq)console.log('  L'+(x[0]+1),x[1],'|',x[2],'|',x[3],'| tourelle',x[5]);
// points utilises par capacites, effets et apparences
const usage={};const note=(k,l,id,n)=>{((usage[k]??={})[n]??=[]).push('L'+(l+1)+' '+id)};
for(const ext of ['ability','buff','unit_skin','unit'])for(const id of o.list(ext)){const j=E(id,ext);for(const [p,v,k] of walk(j||{}))if(k==='mesh_point'&&typeof v==='string'&&!/weapons\.weapons/.test(p))note(ext+p.replace(/\[\]/g,''),couche(id,ext),id,v)}
for(const k in usage)console.log(k,Object.entries(usage[k]).map(([n,l])=>n+' '+l.length).slice(0,14).join(' ; '));
