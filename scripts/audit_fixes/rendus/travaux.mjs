// Prépare la liste des modèles à photographier : maillage, matériaux et textures résolus sur les 4 couches.
import * as b from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/base.mjs';
const [,,sortie,...unites]=process.argv;const tex=n=>{if(!n)return null;const T=b.index('textures');for(const e of ['.dds','.png']){const h=T.get(n.toLowerCase()+e);if(h)return h.file}return null};
const jobs=[];for(const u of unites){const g=b.ent(b.skinOf(u),'unit_skin')?.skin_stages[0];if(!g){console.log('sans apparence',u);continue}const m=g.unit_mesh?.mesh||g.unit_mesh?.meshes?.[0];const f=b.index('meshes').get(String(m).toLowerCase()+'.mesh');if(!f){console.log('sans maillage',u,m);continue}
  const mats={};for(const [k,h] of b.index('mesh_materials')){if(!k.startsWith(m.toLowerCase().slice(0,6))&&!k.startsWith('sgr'))continue}
  jobs.push({id:u,mesh:f.file,nom:m,sorties:{hud_icon:g.gui.hud_icon,hud_picture:g.gui.hud_picture,tooltip_picture:g.gui.tooltip_picture,main:g.main_view_icon?.icon,selected:g.main_view_icon?.selected_icon,sub:g.main_view_icon?.sub_selected_icon}})}
// Matériaux : dictionnaire complet, lu à la demande par Blender
const M={};for(const [k,h] of b.index('mesh_materials')){if(h.layer===4&&!/^(trader|advent|vasari|pirate)/.test(k))continue;const o=b.parse(b.fs.readFileSync(h.file,'utf8'));M[k.replace('.mesh_material','')]={clr:tex(o.base_color_texture),orm:tex(o.occlusion_roughness_metallic_texture),nrm:tex(o.normal_texture),msk:tex(o.mask_texture),f:o.base_color_factor||[1,1,1,1],emi:o.emissive_factor??1,r:o.roughness_factor??1,m:o.metallic_factor??1}}
b.fs.writeFileSync(sortie,JSON.stringify({jobs,materiaux:M}));console.log(jobs.length,'modèles',Object.keys(M).length,'matériaux');
