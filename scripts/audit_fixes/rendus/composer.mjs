// Transforme les photographies en images d'interface aux trois échelles, dans un dossier d'attente. Rien n'est écrit dans le mod.
import * as b from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/base.mjs';
import {tex} from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/axe8_references.mjs';
import {decode,encode,resize,blit,canvas,text,stats} from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/png.mjs';
const {fs,path,ent,list}=b;const [,,src,dst]=process.argv;fs.rmSync(dst,{recursive:true,force:true});fs.mkdirSync(dst,{recursive:true});
export const famille=u=>/^tauri/.test(u)?'tauri':/^asurans/.test(u)?'asurans':/^ori/.test(u)?'ori':/^(npc|tollan)/.test(u)?'pnj':'origine';
const FOND={tauri:[[26,56,110],[6,10,18]],asurans:[[14,62,104],[5,8,15]],ori:[[98,64,22],[13,9,5]],pnj:[[24,50,78],[6,10,17]]};
const CLASSE={mem_utility:[[42,188,104],1],frigate:[[52,174,229],1],corvette:[[52,174,229],1],cruiser:[[226,146,10],2],capital_ship:[[229,106,20],3],mem_supercapital:[[230,188,19],4],titan:[[220,63,63],5]};
const fond=(w,h,[c,e])=>{const o=canvas(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(x/w-.5)/.42,dy=(y/h-.52)/.62,k=Math.exp(-(dx*dx+dy*dy)),i=(y*w+x)*4;for(let q=0;q<3;q++)o.data[i+q]=e[q]+(c[q]-e[q])*k*.9}return o};
// Exposition : même luminosité moyenne pour tous, sans brûler les clairs
const expose=(m,cible=118)=>{const s=stats(m),g=Math.min(4.5,Math.max(cible<100?.6:1.45,cible/Math.max(8,s.lum)));const T=new Uint8Array(256);for(let v=0;v<256;v++){const x=v*g/255;T[v]=Math.round(255*(x<.7?x:.7+.3*(1-Math.exp(-(x-.7)/.3))))}const o={w:m.w,h:m.h,data:Buffer.from(m.data)};for(let i=0;i<o.data.length;i+=4){const x=Math.max(o.data[i],o.data[i+1],o.data[i+2]);if(x){const k=T[x]/x;for(let q=0;q<3;q++)o.data[i+q]=Math.min(255,o.data[i+q]*k)}}return o};
const vide=(w,h)=>({w,h,data:Buffer.alloc(w*h*4)});
const pose=(o,m,x,y)=>{for(let v=0;v<m.h;v++)for(let u=0;u<m.w;u++){const X=x+u,Y=y+v;if(X<0||Y<0||X>=o.w||Y>=o.h)continue;const i=(v*m.w+u)*4,j=(Y*o.w+X)*4,a=m.data[i+3]/255,B=o.data[j+3]/255,A=a+B*(1-a);if(!A)continue;for(let q=0;q<3;q++)o.data[j+q]=(m.data[i+q]*a+o.data[j+q]*B*(1-a))/A;o.data[j+3]=A*255}return o};
const rogne=m=>{const s=stats(m).boite;const x=Math.floor(s[0]*m.w),y=Math.floor(s[1]*m.h),w=Math.ceil(s[2]*m.w)-x,h=Math.ceil(s[3]*m.h)-y;const o=vide(w,h);for(let v=0;v<h;v++)m.data.copy(o.data,v*w*4,((y+v)*m.w+x)*4,((y+v)*m.w+x+w)*4);return o};
const cadre=(m,w,h,k)=>{const r=Math.min(w*k/m.w,h*k/m.h),W=Math.max(1,Math.round(m.w*r)),H=Math.max(1,Math.round(m.h*r));return [resize(m,W,H),Math.round((w-W)/2),Math.round((h-H)/2)]};
const aplat=(m,c)=>{const o={w:m.w,h:m.h,data:Buffer.from(m.data)};for(let i=0;i<o.data.length;i+=4){o.data[i]=c[0];o.data[i+1]=c[1];o.data[i+2]=c[2]}return o};
const rect=(o,x,y,w,h,c)=>{for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++)if(u>=0&&v>=0&&u<o.w&&v<o.h){const i=(v*o.w+u)*4;[o.data[i],o.data[i+1],o.data[i+2],o.data[i+3]]=c}};
const barre=(o,s,[c,n])=>{const d=c.map(x=>x*.68),H=Math.round(2*s),m=Math.round(4*s);rect(o,0,o.h-H,o.w,H,[...d,160]);rect(o,m,o.h-H,o.w-2*m,H,[...c,235]);if(n>=4)rect(o,0,0,o.w,Math.round(s),[...c.map(x=>x*.895),210]);for(let i=0;i<n;i++)rect(o,Math.round((3+3*i)*s),Math.round(2*s),Math.round(2*s),Math.round(2*s),[...c,255])};
const E=[['',1],['150',1.5],['200',2]];const liste=fs.readdirSync(src).filter(f=>f.endsWith('_vue.png')).map(f=>f.slice(0,-8));
for(const u of liste){const F=famille(u),o=ent(u);const vue=rogne(expose(decode(path.join(src,u+'_vue.png')),F==='origine'?96:118)),dessus=rogne(decode(path.join(src,u+'_dessus.png')));
  // Station ronde vue de dessus : un simple disque, le même pour toutes. On garde alors son profil de trois quarts.
  let plein=0;for(let i=3;i<dessus.data.length;i+=4)if(dessus.data[i]>128)plein++;const disque=/orbital|station|starbase|adria_titan/.test(u)&&plein/(dessus.w*dessus.h)>.7&&Math.abs(dessus.w/dessus.h-1)<.2;if(disque)console.log('profil',u);const haut=disque?vue:dessus;const ecrire=(n,m)=>fs.writeFileSync(path.join(dst,n+'.png'),encode(m));
  const vaisseau=F==='tauri'&&o.build?.supply_cost&&CLASSE[o.build.build_group_id];
  for(const [x,s] of E){let [w,h]=[459,216].map(v=>Math.round(v*s));if(s===1.5)w=689;const T=F==='origine'?vide(w,h):fond(w,h,FOND[F]);ecrire(u+'_tooltip_picture'+x,pose(T,...cadre(vue,w,h,.88)));
    [w,h]=s===1?[265,85]:s===1.5?[398,128]:[530,170];ecrire(u+'_hud_picture'+x,pose(vide(w,h),...cadre(vue,w,h,.94)));
    [w,h]=s===1?[85,40]:s===1.5?[128,60]:[170,80];const I=vide(w,h);const [m,X,Y]=cadre(vue,w,vaisseau?h-Math.round(5*s):h,.95);pose(I,m,X,Y+(vaisseau?Math.round(s):0));if(vaisseau)barre(I,s,CLASSE[o.build.build_group_id]);ecrire(u+'_hud_icon'+x,I);
    for(const [suf,W,H,c] of [['',40,26,[235,245,255]],['_selected',50,33,[89,217,255]],['_sub_selected',60,39,[255,217,89]]]){const w2=Math.round(W*s),h2=Math.round(H*s);ecrire(u+'_main_view_icon'+suf+x,pose(vide(w2,h2),...cadre(aplat(haut,c),w2,h2,.94)))}}}
console.log(liste.length,'unités,',fs.readdirSync(dst).length,'images');
