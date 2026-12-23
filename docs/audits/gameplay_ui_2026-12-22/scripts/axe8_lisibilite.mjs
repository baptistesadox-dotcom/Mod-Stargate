// Axe 8 : mesures automatiques. Orientation des silhouettes, cadrage, luminosité, fonds opaques, quasi-doublons, icône ≠ illustration.
import * as b from './base.mjs';
import {tex,layerOf} from './axe8_references.mjs';
import {decode,resize,stats} from './png.mjs';
const {ent,list,uniq,round}=b;const C=new Map();const im=n=>{if(!n)return null;if(!C.has(n)){const f=tex(n);let r=null;if(f?.name.toLowerCase().endsWith('.png'))try{r=decode(f.file)}catch{}C.set(n,r)}return C.get(n)};
const crop=i=>{const s=stats(i);if(!s.boite)return i;const [a,c,d,e]=s.boite,x=Math.floor(a*i.w),y=Math.floor(c*i.h),w=Math.max(1,Math.ceil(d*i.w)-x),h=Math.max(1,Math.ceil(e*i.h)-y);const o=Buffer.alloc(w*h*4);for(let v=0;v<h;v++)i.data.copy(o,v*w*4,((y+v)*i.w+x)*4,((y+v)*i.w+x+w)*4);return {w,h,data:o}};
const dh=i=>{const r=resize(crop(i),17,16),b=[];const l=(x,y)=>{const k=(y*17+x)*4;return (r.data[k]*.3+r.data[k+1]*.6+r.data[k+2]*.1)*r.data[k+3]/255};for(let y=0;y<16;y++)for(let x=0;x<16;x++)b.push(l(x,y)>l(x+1,y)?1:0);return b};
const ham=(a,c)=>a.reduce((s,x,i)=>s+(x!==c[i]),0);
const hue=i=>{let r=0,g=0,bl=0,n=0;for(let k=0;k<i.data.length;k+=4)if(i.data[k+3]>128){r+=i.data[k];g+=i.data[k+1];bl+=i.data[k+2];n++}return n?[r/n,g/n,bl/n]:[0,0,0]};
const facs=[...b.factions,...b.uniform('player').npc_players_with_reputation];const unitsOf=f=>b.factions.includes(f)?b.units(f):uniq(b.strings({a:b.player(f).buildable_units,b:b.player(f).structures,c:b.player(f).starting_units_in_formations,d:b.player(f).npc?.raid_types,e:b.player(f).buildable_strikecraft}).map(x=>x[0]).filter(x=>ent(x)));
const rows=[],near=[];
for(const f of facs){const F=b.label[f]||f,L=[];for(const u of unitsOf(f)){const o=ent(u),g=ent(b.skinOf(u),'unit_skin')?.skin_stages?.[0];if(!g)continue;const h=im(g.gui?.hud_icon),t=im(g.gui?.tooltip_picture),m=im(g.main_view_icon?.icon),p=im(g.gui?.hud_picture);if(!h&&!t)continue;
    const st=['structure','starbase'].includes(o.build?.build_kind)||o.structure;const sh=h&&stats(h),stt=t&&stats(t),sm=m&&stats(m);const mb=sm?.boite?(sm.boite[2]-sm.boite[0])*m.w/((sm.boite[3]-sm.boite[1])*m.h):0;
    const c=t&&dh(t);L.push({u,c,mesh:g.unit_mesh?.mesh});
    rows.push({Faction:F,Unité:u,Nom:b.nameOf(u),Structure:!!st,Mesh:g.unit_mesh?.mesh,GroupeIcône:g.main_view_icon?.group||'',GroupeNom:ent(b.skinOf(u),'unit_skin')?.name?.group||'',DistanceIcône:g.is_main_view_icon_visible_camera_distance??'',LargeurSurHauteur:round(mb,2),LuminositéIcône:sh?Math.round(sh.lum):'',LuminositéIllustration:stt?Math.round(stt.lum):'',CadrageIcône:sh?.boite?round((sh.boite[2]-sh.boite[0])*(sh.boite[3]-sh.boite[1]),2):'',CadrageIllustration:stt?.boite?round((stt.boite[2]-stt.boite[0])*(stt.boite[3]-stt.boite[1]),2):'',FondIllustrationOpaque:stt?stt.bordOpaque>.9:'',FondIcôneOpaque:sh?sh.bordOpaque>.9:'',FondHudPicture:p?stats(p).bordOpaque>.9:'',ContrasteIcône:sh?Math.round(sh.sd):'',Teinte:h?hue(h).map(Math.round).join('/'):''})}
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(L[i].c&&L[j].c){const d=ham(L[i].c,L[j].c);if(d<=14)near.push({Faction:F,A:L[i].u,B:L[j].u,Distance:d,MêmeMesh:L[i].mesh===L[j].mesh,MeshA:L[i].mesh,MeshB:L[j].mesh})}}
b.csv('icones_mesures',rows);b.save('icones_mesures',rows);b.csv('icones_quasi_doublons',near);
if(process.argv[1]?.endsWith('axe8_lisibilite.mjs')){const J=(t,a,f=x=>x.Unité)=>{console.log('##',t,a.length);for(const[k,v]of Object.entries(Object.groupBy(a,x=>x.Faction)))console.log('  ',k,v.map(f).join(', '))};
const ships=rows.filter(r=>!r.Structure);
J('silhouettes de vaisseaux verticales (largeur/hauteur < 0,85)',ships.filter(r=>r.LargeurSurHauteur&&r.LargeurSurHauteur<.85),x=>x.Unité+' '+x.LargeurSurHauteur);
J('icône très sombre (luminosité < 35)',rows.filter(r=>r.LuminositéIcône!==''&&r.LuminositéIcône<35),x=>x.Unité+' '+x.LuminositéIcône);
J('icône petite dans son cadre (< 35 %)',rows.filter(r=>r.CadrageIcône&&r.CadrageIcône<.35),x=>x.Unité+' '+x.CadrageIcône);
J('illustration petite (< 25 %) et fond transparent',rows.filter(r=>r.CadrageIllustration&&r.CadrageIllustration<.25),x=>x.Unité+' '+x.CadrageIllustration);
console.log('## fond opaque des illustrations par faction');for(const f of facs){const r=rows.filter(x=>x.Faction===(b.label[f]||f));console.log('  ',b.label[f]||f,'opaque',r.filter(x=>x.FondIllustrationOpaque===true).length,'transparent',r.filter(x=>x.FondIllustrationOpaque===false).length,'| hud_picture opaque',r.filter(x=>x.FondHudPicture===true).length,'/',r.length)}
J('contraste plat (écart-type < 14)',rows.filter(r=>r.ContrasteIcône!==''&&r.ContrasteIcône<14),x=>x.Unité+' '+x.ContrasteIcône+' '+x.Teinte);
J('groupe d’icône différent du groupe de nom',rows.filter(r=>r.GroupeIcône!==r.GroupeNom),x=>x.Unité+' '+x.GroupeIcône+'/'+x.GroupeNom);
console.log('## distances d’apparition des silhouettes');for(const f of b.factions)console.log('  ',b.label[f],Object.entries(Object.groupBy(rows.filter(r=>r.Faction===b.label[f]),r=>String(r.DistanceIcône))).map(([k,v])=>k+':'+v.length).join(' '));
console.log('## quasi-doublons');near.filter(n=>!/^sgr87_aux/.test(n.A+n.B)&&!/extractor/.test(n.A)).forEach(n=>console.log('  ',n.Faction,n.A,'≈',n.B,'d='+n.Distance,n.MêmeMesh?'même mesh':n.MeshA+' / '+n.MeshB))}
