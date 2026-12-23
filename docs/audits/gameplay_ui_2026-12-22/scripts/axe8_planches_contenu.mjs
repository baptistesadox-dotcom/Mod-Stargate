// Axe 8 : planches des icônes de recherches, d'objets et de capacités (nom orange = image du jeu de base).
import * as b from './base.mjs';
import {tex,layerOf} from './axe8_references.mjs';
import {decode,encode,resize,blit,canvas,text} from './png.mjs';
const {ent,list,uniq,fs,path}=b;const img=n=>{const f=tex(n);if(!f||!/\.png$/i.test(f.name))return null;try{return decode(f.file)}catch{return null}};
const noacc=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’'•«»]/g,' ').replace(/œ/g,'oe');
function sheet(file,cells,cols=8,cw=188,ch=118){const c=canvas(cols*cw,Math.ceil(cells.length/cols)*ch);cells.forEach((e,i)=>{const x=i%cols*cw,y=Math.floor(i/cols)*ch;const p=(n,X,Y,w,h)=>{const m=img(n);if(!m)return n&&text(c,'ABSENTE',X,Y,[255,80,80],1);const k=Math.min(w/m.w,h/m.h);blit(c,resize(m,Math.round(m.w*k),Math.round(m.h*k)),X,Y)};p(e.icon,x+2,y+2,85,40);p(e.tip,x+90,y+2,94,46);const col=layerOf(e.icon)===4?[255,170,60]:[215,225,240];const s=noacc(e.name);text(c,s.slice(0,44),x+3,y+54,col,1);text(c,s.slice(44,88),x+3,y+62,col,1);text(c,noacc(e.id).slice(0,44),x+3,y+72,[120,135,160],1)});const o=path.join(b.out,'planches',file);fs.writeFileSync(o,encode(c));console.log(o)}
const kind=process.argv[2]||'all';
for(const f of b.factions){const s=f.replace('sgr_','');
  if(kind==='all'||kind==='objets')sheet('objets_'+s+'.png',b.items(f).filter(i=>!i.startsWith('dlc_')).map(i=>{const o=ent(i,'unit_item');return {id:i.replace(/^[a-z]+_(item_)?/,''),name:b.t(o.name),icon:o.hud_icon,tip:o.tooltip_picture}}));
  if(kind==='all'||kind==='recherches')sheet('recherches_'+s+'.png',b.subjects(f).map(i=>{const o=ent(i,'research_subject');return {id:i.replace(/^[a-z]+_research_/,''),name:b.t(o.name),icon:o.hud_icon,tip:o.tooltip_picture}}),10);
  if(kind==='all'||kind==='capacites')sheet('capacites_'+s+'.png',uniq(b.units(f).flatMap(u=>list(ent(u)?.abilities).flatMap(a=>list(a.abilities)))).map(i=>{const o=ent(i,'ability');return {id:i,name:b.t(o?.gui?.name),icon:o?.gui?.hud_icon,tip:o?.gui?.tooltip_picture}}))}
