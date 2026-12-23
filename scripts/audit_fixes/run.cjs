// Applique une série de corrections validées : node scripts/audit_fixes/run.cjs <serie> [--ecrire]
// Sans --ecrire : montre seulement les fichiers qui changeraient. L'installation dans le jeu est faite par installer.cjs.
'use strict';
const o=require('../research_effects/overlay.cjs');const {fs,path}=o;
// Entité déjà déclarée par une couche : le manifeste de L1 n'a pas à la répéter.
const declare=new Map();const connu=(id,ext)=>{if(!declare.has(ext))declare.set(ext,new Set(o.layers.flatMap(l=>{const s=o.read(path.join(l,'entities',ext+'.entity_manifest'));return s?o.parse(s).ids||[]:[]})));return declare.get(ext).has(id)};
const edit=(id,ext,fn)=>{if(!connu(id,ext))return o.revise(id,ext,fn);const c=structuredClone(o.entity(id,ext));o.pending.set('entities/'+id+'.'+ext,fn(c)||c)};
// Images préparées hors du mod (dossier SGR_IMAGES). Sans ce dossier, seules les fiches sont revues.
const attente=process.env.SGR_IMAGES,images=new Map();
const image=(cible,source)=>{if(!attente)return;const f=path.join(attente,source+'.png');o.assert(fs.existsSync(f),'image absente '+f);images.set('textures/'+cible+'.png',fs.readFileSync(f))};
const binaire=(cle,contenu)=>images.set(cle,contenu);
const echelles=(cible,source)=>['','150','200'].forEach(x=>image(cible+x,source+x));
const nom=process.argv[2];require('./'+nom+'.cjs')({...o,revise:edit,image,echelles,binaire});
const files=o.changes();
for(const [k,v] of images){const f=path.join(o.base,k);if(!fs.existsSync(f)||!fs.readFileSync(f).equals(v))files.set(k,v)}
if(files.size<80)for(const k of files.keys())console.log(' ',k);
console.log(files.size,'fichiers');
if(process.argv.includes('--ecrire')){const sauvegarde=o.write(files,nom);console.log('sauvegarde',sauvegarde);
  const liste=path.join(__dirname,'fichiers.json');const L=fs.existsSync(liste)?JSON.parse(fs.readFileSync(liste,'utf8')):{};L[nom]=[...new Set([...(L[nom]||[]),...files.keys()])];fs.writeFileSync(liste,JSON.stringify(L,null,1)+'\n')}
