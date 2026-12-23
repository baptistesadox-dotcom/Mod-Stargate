// Axe 8 : sens des images. Icônes de vaisseau employées pour un objet ou une recherche, icône ≠ illustration, photo d'un peuple utilisée par un autre.
import * as b from './base.mjs';
import {hash} from './axe8_doublons.mjs';
import {layerOf} from './axe8_references.mjs';
const {ent,list,uniq}=b;const ship=new Map();for(const f of b.factions)for(const u of b.units(f)){const g=b.gui(u);for(const k of ['hud_icon','tooltip_picture'])if(g[k])ship.set(g[k],u)}
const rows=[];const all=[];for(const f of b.factions)for(const [ext,ids] of [['unit_item',b.items(f).filter(i=>!i.startsWith('dlc_'))],['research_subject',b.subjects(f)]])for(const i of ids){const o=ent(i,ext);all.push({f:b.label[f],ext,i,n:b.t(o.name),h:o.hud_icon,t:o.tooltip_picture});const u=ship.get(o.hud_icon);const unlock=ext==='research_subject'&&b.units(f).some(x=>b.flat(ent(x).build?.prerequisites).includes(i));
  if(u&&!unlock&&!/deploy_/.test(i))rows.push({Faction:b.label[f],Type:ext,ID:i,Nom:b.t(o.name),Constat:'icône d’une unité',Détail:u});
  const a=(o.hud_icon||'').replace(/_(hud_icon)$/,''),c=(o.tooltip_picture||'').replace(/_tooltip_picture$/,'');if(o.tooltip_picture&&a!==c&&layerOf(o.hud_icon)&&hash(o.hud_icon)&&a.replace(/_(unit_item|research_subject)$/,'')!==c.replace(/_(unit_item|research_subject)$/,''))rows.push({Faction:b.label[f],Type:ext,ID:i,Nom:b.t(o.name),Constat:'icône et illustration de sujets différents',Détail:a+' / '+c})}
b.csv('images_sens',rows);
for(const[k,v]of Object.entries(Object.groupBy(rows,r=>r.Constat+' | '+r.Type)))console.log('##',k,v.length,Object.entries(Object.groupBy(v,x=>x.Faction)).map(([f,x])=>f+':'+x.length).join(' '));
rows.filter(r=>r.Constat==='icône d’une unité'&&r.Type==='unit_item'&&/^tauri_(?!orbital|starbase|midway|f302)/.test(r.Détail)).forEach(r=>console.log('  barre de classe dans un objet :',r.ID,'|',r.Nom,'→',r.Détail));
// même photo L1 pour plusieurs peuples
const g=Object.values(Object.groupBy(all.filter(x=>x.h&&layerOf(x.h)===1),x=>hash(x.h))).filter(v=>uniq(v.map(x=>x.f==='Baal'?'Anubis':x.f)).length>1);console.log('## photo L1 partagée entre peuples',g.length);g.slice(0,26).forEach(v=>console.log('  ',uniq(v.map(x=>x.f+' « '+x.n+' »')).slice(0,5).join(' = ')));
