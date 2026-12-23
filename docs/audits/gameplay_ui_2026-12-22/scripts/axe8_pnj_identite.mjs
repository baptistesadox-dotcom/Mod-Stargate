// Axe 8 : planche d'identité des PNJ (portrait étiré et natif, emblème étiré et natif, panneau, couleur).
import {sheet} from './axe8_planches.mjs';
import * as b from './base.mjs';
import {tex} from './axe8_references.mjs';
import {decode,encode,resize,blit,canvas,text} from './png.mjs';
const N=b.uniform('player').npc_players_with_reputation;const c=canvas(1500,10*150);const put=(n,x,y,w,h,st)=>{const f=tex(n);if(!f)return text(c,'ABSENT',x,y,[255,80,80]);const i=decode(f.file);const k=st?0:Math.min(w/i.w,h/i.h);blit(c,resize(i,st?w:Math.round(i.w*k),st?h:Math.round(i.h*k)),x,y)};
N.forEach((id,r)=>{const v=b.player(id).npc.visuals[0],y=r*150;text(c,id.replace('sgr_npc_',''),6,y+4,[255,220,120],2);const P=b.entry(v.portrait,'player_portrait','player_portraits').obj.sizes,I=b.entry(v.icon,'player_icon','player_icons').obj.sizes;put(P.medium,190,y+4,112,140,true);put(P.medium,320,y+4,260,140);put(I.large,600,y+10,90,90,true);put(I.large,710,y+10,120,90);put(v.reputation_panel,860,y+4,440,142);const col=b.entry(v.color_group,'player_color_group','player_colors').obj.user_interface_color;const [R,G,B]=[1,3,5].map(k=>parseInt(col.slice(k,k+2),16));for(let a=0;a<60;a++)for(let d=0;d<60;d++){const k=((y+20+a)*1500+1340+d)*4;c.data[k]=R;c.data[k+1]=G;c.data[k+2]=B}});
b.fs.writeFileSync(b.out+'/planches/pnj_identite.png',encode(c));
