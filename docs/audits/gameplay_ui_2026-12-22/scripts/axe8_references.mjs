// Axe 8 : références d'images de l'interface. Existence, échelles, dimensions comparées aux emplacements du jeu de base.
import * as b from './base.mjs';
import {header} from './png.mjs';
import crypto from 'node:crypto';
const {fs,path,ent,list,uniq}=b;const T=b.index('textures');
export const tex=n=>n?T.get(String(n).toLowerCase()+'.png')||T.get(String(n).toLowerCase()+'.dds')||null:null;
const dims=new Map();const dim=n=>{const k=String(n).toLowerCase();if(!dims.has(k)){const f=tex(n);dims.set(k,f?.name.toLowerCase().endsWith('.png')?header(f.file):null)}return dims.get(k)};
const B=b.index('brushes');
export const exists=n=>!!(tex(n)||B.get(String(n).toLowerCase()+'.brush'));
export const layerOf=n=>tex(n)?.layer||B.get(String(n).toLowerCase()+'.brush')?.layer||0;
const own=b.load('proprietaires');
export const refs=[];const add=(ent_,ext,slot,v,who)=>{if(v)refs.push({Entité:ent_,Ext:ext,Emplacement:slot,Image:v,Joueurs:who})};
const SL={unit_skin:/^(hud_icon|hud_monochrome_icon|hud_picture|tooltip_icon|tooltip_picture|icon|selected_icon|sub_selected_icon|main_view_icon)$/,any:/^(hud_icon|tooltip_icon|tooltip_picture|overlay_icon|hud_picture|icon|picture|hud_small_icon|hud_large_icon|button_background|faction_icon|load_screen_character_brush|compressed_research_field_picture|portrait)$/};
export function scan(o,ext){const a=[];b.walk(o,(v,k,p)=>{if(typeof v!=='string')return;if((ext==='unit_skin'?SL.unit_skin:SL.any).test(k)){if(ext==='unit_skin'&&/icon$/.test(k)&&k==='icon'&&!/main_view_icon/.test(p))return;a.push([k==='icon'||/selected/.test(k)?'main_view_icon.'+k:k,v,p])}});return a}
for(const [k,w] of Object.entries(own)){const i=k.indexOf(':'),ext=k.slice(0,i),id=k.slice(i+1);if(!['unit_skin','ability','buff','unit_item','research_subject','npc_reward','unit'].includes(ext))continue;const o=ent(id,ext);if(!o)continue;for(const [s,v] of scan(o,ext))add(id,ext,s,v,w)}
// skins des unités atteintes
for(const f of b.factions){const p=b.player(f);for(const [s,v,q] of scan({gui:p.gui,research:p.research?.research_domains},'player'))add(f,'player',s,v,[b.label[f]]);list(p.gui.player_slot_plates).forEach(v=>add(f,'player','player_slot_plates',v,[b.label[f]]))}
// Dimensions de référence : usage du jeu de base par emplacement
const base=new Map();for(const ext of ['unit_skin','ability','buff','unit_item','research_subject','npc_reward']){const d=path.join(b.layers[3],'entities');for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.'+ext))){let o;try{o=b.parse(fs.readFileSync(path.join(d,f),'utf8'))}catch{continue}for(const [s,v] of scan(o,ext)){const F=path.join(b.layers[3],'textures',v+'.png');if(!fs.existsSync(F))continue;const h=header(F);const k=ext+'.'+s;if(!base.has(k))base.set(k,new Map());const m=base.get(k),z=h.w+'×'+h.h;m.set(z,(m.get(z)||0)+1)}}}
const issues=[];const mark=(r,t,d)=>issues.push({Type:t,Entité:r.Entité,Ext:r.Ext,Emplacement:r.Emplacement,Image:r.Image,Détail:d,Joueurs:r.Joueurs});
if(process.argv[1]?.endsWith('axe8_references.mjs')){
console.log('dimensions de base :');for(const[k,m]of base)console.log(' ',k,[...m].sort((a,c)=>c[1]-a[1]).slice(0,4).map(x=>x.join(':')).join('  '));
for(const r of refs){if(!exists(r.Image)){mark(r,'image introuvable','');continue}
  const h=dim(r.Image);if(!h)continue;const m=base.get(r.Ext+'.'+r.Emplacement);
  const ref=m&&[...m].sort((a,c)=>c[1]-a[1])[0][0];
  if(m&&!m.has(h.w+'×'+h.h)){const [W,H]=ref.split('×').map(Number);const ra=h.w/h.h,rb=W/H;mark(r,Math.abs(ra-rb)/rb>.12?'proportions différentes du jeu de base':'taille différente du jeu de base',`${h.w}×${h.h} au lieu de ${ref}`)}
  for(const [s,k] of [['150',1.5],['200',2]]){const v=dim(r.Image+s);const L=layerOf(r.Image);if(!v){if(L<4)mark(r,'échelle '+s+' absente','L'+L)}else if(Math.abs(v.w/h.w-k)>.06||Math.abs(v.h/h.h-k)>.06)mark(r,'échelle '+s+' aux mauvaises dimensions',`${v.w}×${v.h} pour ${h.w}×${h.h}`);else if(layerOf(r.Image+s)!==L)mark(r,'échelles issues de couches différentes',`100 en L${L}, ${s} en L${layerOf(r.Image+s)}`)}}
b.csv('images_problemes',issues);b.save('images_references',refs.map(r=>({...r,Couche:layerOf(r.Image),Dim:dim(r.Image)?dim(r.Image).w+'×'+dim(r.Image).h:''})));b.csv('images_references',refs.map(r=>({...r,Couche:layerOf(r.Image),Dim:dim(r.Image)?dim(r.Image).w+'×'+dim(r.Image).h:''})));
console.log('références',refs.length,'images distinctes',uniq(refs.map(r=>r.Image)).length);
for(const[k,v]of Object.entries(Object.groupBy(issues,i=>i.Type))){const im=uniq(v.map(x=>x.Image));console.log('##',k,v.length,'références,',im.length,'images');const g=Object.entries(Object.groupBy(v,x=>x.Ext+'.'+x.Emplacement+' '+x.Détail)).sort((a,c)=>c[1].length-a[1].length);g.slice(0,14).forEach(([d,x])=>console.log('  ',x.length,d,'::',uniq(x.map(y=>y.Image)).slice(0,4).join(', ')))}}
