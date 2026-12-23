// Planche avant / après pour validation : node comparer.mjs <attente> <sortie.png> <colonnes> unités...
import * as b from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/base.mjs';
import {tex} from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/axe8_references.mjs';
import {decode,encode,resize,blit,canvas,text} from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/png.mjs';
const [,,att,sortie,cols,...U]=process.argv;const C=+cols,W=500,H=168;const c=canvas(C*W,Math.ceil(U.length/C)*H,[30,36,48]);
const put=(m,x,y,w,h)=>{if(!m)return text(c,'VIDE',x+4,y+4,[255,90,90]);const k=Math.min(w/m.w,h/m.h);blit(c,resize(m,Math.max(1,Math.round(m.w*k)),Math.max(1,Math.round(m.h*k))),x,y)};
U.forEach((u,i)=>{const X=i%C*W,Y=Math.floor(i/C)*H;const g=b.ent(b.skinOf(u),'unit_skin').skin_stages[0];const av=n=>{const f=n&&tex(n);return f&&/png$/i.test(f.name)?decode(f.file):null},ap=s=>decode(att+'/'+u+s+'.png');
  [[X+4,av(g.gui.tooltip_picture),av(g.gui.hud_icon),av(g.main_view_icon?.icon),'AVANT',[255,150,120]],[X+252,ap('_tooltip_picture'),ap('_hud_icon'),ap('_main_view_icon'),'APRES',[130,230,150]]].forEach(([x,t,h,m,l,col])=>{put(t,x,Y+4,236,111);put(h,x+44,Y+118,85,40);put(m,x+150,Y+122,60,34);text(c,l,x,Y+120,col,1)});text(c,u,X+4,Y+158,[255,220,120],1);for(let y=0;y<H-4;y++){const k=((Y+y)*c.w+X+247)*4;c.data[k]=c.data[k+1]=c.data[k+2]=80}});
b.fs.writeFileSync(sortie,encode(c));console.log(sortie);
