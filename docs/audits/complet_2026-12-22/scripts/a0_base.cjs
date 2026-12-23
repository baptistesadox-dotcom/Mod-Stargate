const o=require('./lib.cjs');const {fs,path,L,index}=o;
// 1. Copie du jeu identique au depot
const walk=(d,b='')=>fs.readdirSync(path.join(d,b),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d,b+e.name+'/'):[b+e.name]);
const A=L[0],B=o.MODS+'/SGR2_Lore_Overhaul';const a=walk(A),b=new Set(walk(B));let dif=0,abs=0;for(const f of a){if(!b.has(f)){abs++;continue}const x=fs.statSync(path.join(A,f)),y=fs.statSync(path.join(B,f));if(x.size!==y.size)dif++;else if(Math.abs(x.mtimeMs-y.mtimeMs)>=2&&x.size<3e6&&!fs.readFileSync(path.join(A,f)).equals(fs.readFileSync(path.join(B,f))))dif++;b.delete(f)}
console.log('fichiers depot',a.length,'| absents du jeu',abs,'| differents',dif,'| en trop dans le jeu',b.size,[...b].slice(0,5));
const ext={};let tot=0;for(const f of a){const e=path.extname(f)||f;const s=fs.statSync(path.join(A,f)).size;(ext[e]??=[0,0]);ext[e][0]++;ext[e][1]+=s;tot+=s}
console.log('taille',(tot/1e9).toFixed(2)+' Go');console.log(Object.entries(ext).sort((x,y)=>y[1][1]-x[1][1]).slice(0,22).map(([k,v])=>k+' '+v[0]+' ('+(v[1]/1e6).toFixed(0)+' Mo)').join(' | '));
// 2. Recouvrement des couches
for(const d of ['entities','uniforms','gui','textures','meshes','mesh_materials','effects','sounds','brushes','death_sequences','player_colors','player_icons','player_portraits','player_ai_personalities','scenarios','localized_text']){const c=[0,0,0,0];let r2=0,r3=0,r4=0;for(const [k,v] of index(d)){if(v[0].l===0){c[0]++;if(v.some(x=>x.l===1))r2++;if(v.some(x=>x.l===2))r3++;if(v.some(x=>x.l===3))r4++}}console.log(d.padEnd(24),'L1',String(c[0]).padStart(5),'| remplace L2',r2,'L3',r3,'L4',r4)}
