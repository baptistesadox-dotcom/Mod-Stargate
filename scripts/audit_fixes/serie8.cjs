// Série 8 — images des vaisseaux et stations tau'ri, asurans, ori et des peuples mineurs, coque du Vaisseau-Mère ori (questions 28 à 31).
'use strict';
const S=['','_selected','_sub_selected'];
module.exports=({fs,path,base,layers,entity,exists,revise,pending,parse,read,echelles,binaire,assert})=>{
  const unites=JSON.parse(fs.readFileSync(path.join(__dirname,'rendus/unites.json'),'utf8'));
  const enL1=n=>fs.existsSync(path.join(base,'textures',n+'.png'));
  const peau=u=>entity(u,'unit').skin_groups[0].skins[0];
  const lire=(u,k)=>{const g=entity(peau(u),'unit_skin').skin_stages[0];return k==='main_view_icon'?g.main_view_icon.icon:g.gui[k]};
  // Un nom déjà propre à l'unité est gardé ; une image partagée ou du jeu de base reçoit un nom à elle.
  const usage={};for(const u of unites)for(const k of ['hud_icon','hud_picture','tooltip_picture','main_view_icon'])(usage[lire(u,k)]??=[]).push(u);
  const garde=n=>{const l=usage[n];return l.find(u=>n===u+n.slice(u.length)&&n.startsWith(u))||l[0]};
  const nom=(u,k)=>{const n=lire(u,k);return n&&n.endsWith(k)&&enL1(n)&&garde(n)===u?n:u+'_'+k};
  const poser=(peauId,u)=>revise(peauId,'unit_skin',o=>{for(const g of o.skin_stages){if(!g.gui||!g.main_view_icon)continue;for(const k of ['hud_icon','hud_picture','tooltip_picture'])g.gui[k]=noms[u][k];const m=noms[u].main_view_icon;g.main_view_icon.icon=m;g.main_view_icon.selected_icon=m+'_selected';g.main_view_icon.sub_selected_icon=m+'_sub_selected'}});
  const noms=Object.fromEntries(unites.map(u=>[u,Object.fromEntries(['hud_icon','hud_picture','tooltip_picture','main_view_icon'].map(k=>[k,nom(u,k)]))]));
  for(const u of unites){for(const k of ['hud_icon','hud_picture','tooltip_picture'])echelles(noms[u][k],'unites/'+u+'_'+k);for(const s of S)echelles(noms[u].main_view_icon+s,'unites/'+u+'_main_view_icon'+s);
    // Des objets et des recherches citent encore l'ancien nom de l'image : il montre la même station.
    for(const k of ['tooltip_picture'])if(noms[u][k]!==u+'_'+k&&enL1(u+'_'+k)&&!/extractor/.test(u))echelles(u+'_'+k,'unites/'+u+'_'+k);
    poser(peau(u),u);const aux='sgr87_aux_'+u;if(exists(aux,'unit')&&peau(aux)!==peau(u))poser(peau(aux),u)}
  // Vaisseau-Mère ori : la texture de coque était un gris uni de remplacement, avec une lueur sur toute la coque. Ivoire uni, lueur réduite aux détails.
  const bloc=Buffer.alloc(16);let bit=0;const met=(v,n)=>{for(let i=0;i<n;i++,bit++)if(v>>i&1)bloc[bit>>3]|=1<<(bit&7)};
  met(64,7);for(const v of [99,95,88,127]){met(v,7);met(v,7)}met(1,1);met(1,1);
  for(const m of ['m0','m1']){const t='textures/ori_mothership_'+m+'_clr.dds',d=fs.readFileSync(path.join(base,t));assert(d.readUInt32LE(128)===98&&(d.length-148)%16===0,'format '+t);for(let i=148;i<d.length;i+=16)bloc.copy(d,i);binaire(t,d);
    const f='mesh_materials/ori_mothership_'+m+'.mesh_material',o=parse(read(path.join(base,f)));o.emissive_factor=.12;pending.set(f,o)}
};
