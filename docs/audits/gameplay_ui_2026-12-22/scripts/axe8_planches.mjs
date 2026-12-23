// Axe 8 : planches contact. Une case = illustration, icône d'interface, silhouette de carte (agrandie ×2), identifiant.
import * as b from './base.mjs';
import {tex,layerOf} from './axe8_references.mjs';
import {decode,encode,resize,blit,canvas,text,stats} from './png.mjs';
const {fs,path,ent,list,uniq}=b;
const img=n=>{const f=tex(n);if(!f||!f.name.toLowerCase().endsWith('.png'))return null;try{return decode(f.file)}catch{return null}};
const put=(c,n,x,y,w,h)=>{const i=img(n);if(!i){text(c,n?'ABSENTE':'VIDE',x+4,y+4,[255,90,90]);return}const k=Math.min(w/i.w,h/i.h);blit(c,resize(i,Math.max(1,Math.round(i.w*k)),Math.max(1,Math.round(i.h*k))),x,y)};
export function sheet(file,cells,cols=6,cw=250,ch=178){const c=canvas(cols*cw,Math.ceil(cells.length/cols)*ch);cells.forEach((e,i)=>{const x=i%cols*cw,y=Math.floor(i/cols)*ch;put(c,e.tip,x+4,y+4,236,112);put(c,e.icon,x+4,y+120,85,40);put(c,e.pic,x+92,y+120,96,32);put(c,e.main,x+192,y+118,52,44);text(c,e.label.slice(0,40),x+4,y+165,layerOf(e.icon)===4?[255,170,60]:[210,220,235],1.5|0||1)});
  const out=path.join(b.out,'planches',file);fs.writeFileSync(out,encode(c));return out}
const cell=u=>{const g=ent(b.skinOf(u),'unit_skin')?.skin_stages?.[0]||{};return {label:u.replace(/^(ancients|asgard|goauld|wraith|tauri|asurans|ori)_/,''),tip:g.gui?.tooltip_picture,icon:g.gui?.hud_icon,pic:g.gui?.hud_picture,main:g.main_view_icon?.icon}};
if(process.argv[1]?.endsWith('axe8_planches.mjs')){const which=process.argv[2]||'all';
for(const f of b.factions)if(which==='all'||which==='unites')console.log(sheet('unites_'+f.replace('sgr_','')+'.png',b.units(f).map(cell)));
if(which==='all'||which==='pnj'){const P=b.uniform('player').npc_players_with_reputation;const U=uniq(P.flatMap(f=>b.strings({a:b.player(f).buildable_units,c:b.player(f).starting_units_in_formations,d:b.player(f).npc?.raid_types,e:b.player(f).buildable_strikecraft}).map(x=>x[0]).filter(x=>ent(x)&&/^(npc_|sgr_npc|tollan|pirate)/.test(x))));console.log(sheet('unites_pnj.png',U.map(cell)))}
}
