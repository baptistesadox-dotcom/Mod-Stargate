// Axe 8 : images empruntées (jeu de base ou autre faction), doublons pixel à pixel, réemplois abusifs.
import * as b from './base.mjs';
import {tex,layerOf} from './axe8_references.mjs';
import {decode,stats} from './png.mjs';
import crypto from 'node:crypto';
const {fs,ent,list,uniq,round}=b;
const H=new Map();export const hash=n=>{const k=String(n).toLowerCase();if(!H.has(k)){const f=tex(n);let h=null;if(f?.name.toLowerCase().endsWith('.png'))try{h=crypto.createHash('md5').update(decode(f.file).data).digest('hex')}catch{h=crypto.createHash('md5').update(fs.readFileSync(f.file)).digest('hex')}H.set(k,h)}return H.get(k)};
// index des images L4 par empreinte pour repérer les copies renommées
const refs=b.load('images_references');const out=[],dup=[],reuse=[];
const vanillaPrefix=/^(trader|advent|vasari|dlc|tec|pirate|npc_|herald|player_)/;
const PNJ=['sgr_npc'];
// 1. vaisseaux : quatre emplacements par coque
const slots=['hud_icon','hud_picture','tooltip_picture','main_view_icon.icon'];
const L4=new Map();for(const f of fs.readdirSync(b.layers[3]+'/textures'))if(/_(hud_icon|tooltip_picture|hud_picture|main_view_icon)\.png$/.test(f)){const h=crypto.createHash('md5').update(decode(b.layers[3]+'/textures/'+f).data).digest('hex');if(!L4.has(h))L4.set(h,f)}
const facs=[...b.factions,...b.uniform('player').npc_players_with_reputation];const unitsOf=f=>b.factions.includes(f)?b.units(f):uniq(b.strings({a:b.player(f).buildable_units,b:b.player(f).structures,c:b.player(f).starting_units_in_formations,d:b.player(f).npc?.raid_types,e:b.player(f).buildable_strikecraft}).map(x=>x[0]).filter(x=>ent(x)));
for(const f of facs){const by={};for(const u of unitsOf(f)){const g=ent(b.skinOf(u),'unit_skin')?.skin_stages?.[0];if(!g)continue;const im={hud_icon:g.gui?.hud_icon,hud_picture:g.gui?.hud_picture,tooltip_picture:g.gui?.tooltip_picture,'main_view_icon.icon':g.main_view_icon?.icon};
    for(const s of slots){const v=im[s];if(!v){out.push({Faction:b.label[f]||f,Unité:u,Nom:b.nameOf(u),Emplacement:s,Image:'',Constat:'emplacement vide'});continue}const L=layerOf(v),h=hash(v);
      if(L===4)out.push({Faction:b.label[f]||f,Unité:u,Nom:b.nameOf(u),Emplacement:s,Image:v,Constat:'image du jeu de base'});else if(h&&L4.has(h))out.push({Faction:b.label[f]||f,Unité:u,Nom:b.nameOf(u),Emplacement:s,Image:v,Constat:'copie renommée du jeu de base : '+L4.get(h)});
      if(h)((by[s]??={})[h]??=[]).push({u,v})}}
  for(const s of slots)for(const g of Object.values(by[s]||{}))if(g.length>1)dup.push({Faction:b.label[f]||f,Emplacement:s,Unités:g.map(x=>x.u),Noms:g.map(x=>b.nameOf(x.u)),Images:uniq(g.map(x=>x.v))})}
b.csv('icones_unites_empruntees',out);b.csv('icones_unites_doublons',dup);
if(process.argv[1]?.endsWith('axe8_doublons.mjs')){
console.log('## images d’unités vides ou du jeu de base');for(const[k,v]of Object.entries(Object.groupBy(out,o=>o.Faction+' | '+o.Constat.split(' :')[0])))console.log(k,uniq(v.map(x=>x.Unité)).length,'unités ::',Object.entries(Object.groupBy(v,x=>x.Unité)).map(([u,x])=>u+'['+x.map(y=>y.Emplacement.replace('main_view_icon.icon','main').replace('tooltip_picture','tip').replace('hud_','')).join('+')+']').slice(0,16).join(', '));
console.log('## doublons au sein d’une faction');for(const d of dup)console.log(d.Faction,d.Emplacement,'::',d.Unités.join(' = '));
// 2. recherches, objets, capacités
for(const ext of ['research_subject','unit_item','ability']){console.log('##',ext);for(const f of b.factions){const ids=ext==='research_subject'?b.subjects(f):ext==='unit_item'?b.items(f).filter(i=>!i.startsWith('dlc_')):uniq(b.units(f).flatMap(u=>list(ent(u)?.abilities).flatMap(a=>list(a.abilities))));
  const ic=ids.map(i=>{const o=ent(i,ext),g=ext==='ability'?o?.gui||{}:o||{};return {i,n:b.t(g.name),h:g.hud_icon,t:g.tooltip_picture}}).filter(x=>x.h);
  const v=ic.filter(x=>layerOf(x.h)===4||L4.has(hash(x.h))),vt=ic.filter(x=>x.t&&(layerOf(x.t)===4||L4.has(hash(x.t))));const g=Object.values(Object.groupBy(ic,x=>hash(x.h)||x.h)).filter(x=>x.length>1).sort((a,c)=>c.length-a.length);
  for(const x of v)reuse.push({Faction:b.label[f],Type:ext,ID:x.i,Nom:x.n,Icône:x.h,Illustration:x.t||'',Constat:'icône du jeu de base'});for(const x of g)for(const y of x)reuse.push({Faction:b.label[f],Type:ext,ID:y.i,Nom:y.n,Icône:y.h,Illustration:y.t||'',Constat:'icône partagée par '+x.length});
  console.log(b.label[f],ic.length,'| icône jeu de base',v.length,`(${Math.round(100*v.length/ic.length)}%)`,'| illustration jeu de base',vt.length,'| groupes partagés',g.length,'→',sum(g.map(x=>x.length-1)),'répétitions | pires :',g.slice(0,4).map(x=>x[0].h.replace(/_(research_subject_|ability_|unit_item_)?hud_icon/,'')+'×'+x.length).join(', '))}}
b.csv('icones_contenu',reuse)}
function sum(a){return a.reduce((x,y)=>x+y,0)}
