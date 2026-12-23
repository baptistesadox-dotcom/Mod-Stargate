// Portraits, emblèmes et panneaux de réputation des six peuples mineurs : node peuples.mjs <rendus> <emblemes> <attente>
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import {photo,COULEUR} from './emblemes.mjs';
import {decode,encode,resize} from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/png.mjs';import {tex} from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/axe8_references.mjs';
const [,,src,emb,dst]=process.argv;fs.mkdirSync(dst,{recursive:true});const url=p=>pathToFileURL(path.resolve(p)).href;
const V=(id,larg,x,y,r,p)=>({vaisseau:path.join(src,id+'_vue.png'),larg,x,y,r,p});
// Photographies déjà présentes dans le mod, recadrées sans retouche. x : centre horizontal du cadrage en %.
const P={ursini:V('npc_ursini_cruiser',138,50,45,-18,'62%'),tollan:V('tollan_ion_cannon',150,50,44,0,'52%'),nakai:V('npc_nakai_mothership',210,50,46,0,'66%'),travelers:V('npc_traveler_flagship',128,50,46,-8,'58%'),
 free_jaffa:{photo:tex('sgr_sgf_tauri_research_jaffa_alliance_tooltip_picture200').file,x:68,z:1.7,y:0,px:62},tokra:{photo:tex('sgr_sgf_tauri_research_tokra_intel_tooltip_picture200').file,x:65,z:1.7,y:0,px:55}};
const lum=(f,o)=>{const m=decode(f);let s=0,n=0;for(let i=0;i<m.data.length;i+=4)if(m.data[i+3]>200){s+=.3*m.data[i]+.59*m.data[i+1]+.11*m.data[i+2];n++}return Math.min(2.6,Math.max(1,118/(s/n)))};
const css='<!doctype html><meta charset=utf8><style>*{box-sizing:border-box}html,body{margin:0;background:transparent;overflow:hidden}.c{position:relative;overflow:hidden}.c>*{position:absolute}</style>';
for(const [n,p] of Object.entries(P)){const [c,c2]=COULEUR[n],E=url(path.join(emb,n+'.png')),w=(name,m)=>fs.writeFileSync(path.join(dst,name+'.png'),encode(m)),g=p.vaisseau?lum(p.vaisseau):1;
 const h1=path.join(dst,'p.html'),p1=path.resolve(dst,'p.png');
 // Portrait 530×662
 const sujet=p.vaisseau?`<img src="${E}" style="width:560px;left:-15px;top:20px;opacity:.13"><img src="${url(p.vaisseau)}" style="width:${p.larg*5.3}px;left:${p.x}%;top:${p.y}%;transform:translate(-50%,-50%) rotate(${p.r}deg);filter:brightness(${g.toFixed(2)}) contrast(1.08) drop-shadow(0 14px 22px #000a)"><img src="${E}" style="width:130px;left:200px;bottom:14px;opacity:.95">`:`<div style="inset:0;background:url('${url(p.photo)}') ${p.x}% ${p.y}%/auto ${100*p.z}% no-repeat"></div><div style="inset:0;background:linear-gradient(transparent 68%,#000b)"></div><img src="${E}" style="width:96px;right:8px;bottom:8px;opacity:.95">`;
 fs.writeFileSync(h1,`${css}<div class=c style="width:530px;height:662px;background:radial-gradient(ellipse at 50% 42%,${c}77,#0b1220 78%)">${sujet}</div>`);photo(h1,p1,530,662);const m=opaque(decode(p1));
 for(const [t,a,b] of [['tiny',48,60],['medium',175,219],['large',265,331]])for(const [x,s] of [['',1],['150',1.5],['200',2]])w(`player_portrait_sgr_npc_${n}_0_${t}${x}`,resize(m,Math.round(a*s),Math.round(b*s)));
 const e=decode(path.join(emb,n+'.png'));for(const [t,a] of [['tiny',23],['medium',45],['large',90]])for(const [x,s] of [['',1],['150',1.5],['200',2]])w(`player_icon_sgr_npc_${n}_${t}${x}`,resize(e,Math.round(a*s),Math.round(a*s)));
 // Panneau 1104×364
 const gauche=p.vaisseau?`<img src="${url(p.vaisseau)}" style="width:${n==='nakai'?860:n==='tollan'?660:560}px;left:285px;top:50%;transform:translate(-50%,-50%);filter:brightness(${g.toFixed(2)}) contrast(1.08) drop-shadow(0 8px 16px #000a)">`:`<div style="left:0;top:0;width:640px;height:364px;background:url('${url(p.photo)}') ${p.px}% 18%/cover no-repeat;-webkit-mask:linear-gradient(90deg,#000 62%,transparent)"></div>`;
 fs.writeFileSync(h1,`${css}<div class=c style="width:1104px;height:364px;background:linear-gradient(90deg,#0a0f1a 0%,#0c1424 34%,${c}66 78%,${c}99 100%),#0a0f1a"><div style="left:460px;right:0;top:0;bottom:0;background:repeating-linear-gradient(transparent 0 90px,${c2}38 90px 92px)"></div><img src="${E}" style="width:440px;right:-20px;top:-38px;opacity:.42">${gauche}<div style="inset:0;border:4px solid ${c}cc"></div></div>`);photo(h1,p1,1104,364);const q=opaque(decode(p1));
 for(const [x,s] of [['',1],['150',1.5],['200',2]])w(`sgr_npc_panel_${n}${x}`,resize(q,Math.round(552*s),Math.round(182*s)));fs.rmSync(h1);fs.rmSync(p1)}
function opaque(m){for(let i=3;i<m.data.length;i+=4)m.data[i]=255;return m}
console.log(fs.readdirSync(dst).length,'images');
