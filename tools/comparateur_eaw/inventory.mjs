import fs from 'node:fs';
import {proposal,targets} from './proposals.mjs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const root='D:/SteamLibrary/steamapps/workshop/content/32470/1145741406/Data';
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const c=JSON.parse(read('catalog.json'));
const files=fs.readdirSync(root,{recursive:true}).map(x=>x.replaceAll('\\','/')).filter(x=>fs.statSync(root+'/'+x).isFile()).sort();
const key=x=>x.toLowerCase();
const jobs={models:[],textures:[]};
function inspectAlo(src){
 const fd=fs.openSync(root+'/'+src,'r');
 const header=Buffer.alloc(4);
 try {fs.readSync(fd,header);} finally {fs.closeSync(fd);}
 return header.readUInt32LE()===0x900;
}
const entries=files.map(src=>{
 const file=path.basename(src), ext=key(path.extname(file)).slice(1);
 const id='lib_'+createHash('sha1').update(src).digest('hex').slice(0,16);
 const old=c.models.find(m=>key(m.alo)==key(file))||c.skydomes.find(m=>key(m.file)==key(file));
 const img=old?.eawImg||old?.imgUrl||'/renders/'+id+'.png';
 const out=path.resolve('.'+img);
 const particle=ext==='alo'&&inspectAlo(src);
 if(ext==='alo'&&!particle) jobs.models.push({alo:path.resolve(root,src),out,width:480,height:300});
 if(['dds','tga'].includes(ext)) jobs.textures.push({dds:path.resolve(root,src),out,max_w:384});
 return {src,file,ext,particle,id:old?.id||id,img:!particle&&['alo','dds','tga'].includes(ext)?img:null};
});
// La table des noms MEG précède les données. Aucun fichier extrait sur disque.
for(const archive of entries.filter(x=>x.ext==='meg')){
 const data=fs.readFileSync(root+'/'+archive.src);
 let pos=8;
 for(let i=0;i<data.readUInt32LE(0);i++){
  const len=data.readUInt16LE(pos);
  pos+=2;
  const name=data.toString('latin1',pos,pos+len).replaceAll('\\','/');
  pos+=len;
  const file=path.basename(name);
  entries.push({src:archive.src+' / '+name,file,ext:key(path.extname(file)).slice(1),id:archive.id+'_'+i,archive:archive.file});
 }
}
jobs.models.sort((a,b)=>Number(/space_(unit|hero|building)/i.test(b.alo))-Number(/space_(unit|hero|building)/i.test(a.alo)));
fs.writeFileSync('renders/library.json',JSON.stringify(jobs));
console.log(entries.length,jobs.models.length,jobs.textures.length);

const mod='../../mod/SGR2_Lore_Overhaul/', scripts='../../scripts/import_eaw/';
const manifest=JSON.parse(read(scripts+'audio_manifest.json'));
const fr=JSON.parse(read(mod+'localized_text/fr.localized_text'));
const audio=new Map(), models=new Map(), refs=new Map();
const additions={
 ancient_space_building_fortess_tech_1_d:'derelict_loot_0',
 aschen_space_unit_cruiser_d:'derelict_loot_1',
 asuran_space_unit_aurora_damaged:'derelict_loot_2',
 asuran_space_unit_heavy_transporter:'asurans_heavy_transport',
 goauld_space_unit_artilleryhatak:'goauld_hatak_artillery',
 aschen_land_unit_harvester:'aschen_harvester_field'
};
for(const k of ['fighter','battledrone','corvette','cruiser','battleship'])additions['aschen_space_unit_'+k]='npc_aschen_'+k+'_eaw';
const rails={'303_railgun':'303','304_railgun':'304',satellite_railgun_blue:'satellite',spacestation_railgun_blue:'station_blue',spacestation_railgun_yellow:'station_yellow'};
for(const k of ['small','light','medium','heavy'])audio.set('weapon/aschen_'+k+'_laser.wav','sgr_eaw_sfx_weapon_aschen_'+k+'_laser');
audio.set('effects/ancient_deploy.wav','sgr_eaw_sfx_effects_ancient_deploy');
for(const x of manifest.music) audio.set(key('Music/'+x.file),x.id);
for(const x of manifest.sfx) audio.set(key(x.folder+'/'+x.file),x.id);
for(const [dir,v] of Object.entries(manifest.voices)) for(const clip of v.clips)
 for(const tail of ['_eng.wav','.wav']) audio.set(key('Speech/'+dir+'/'+clip.rawName+tail),clip.id);
for(const [,file,id] of read(scripts+'build_audio_and_trails.py').matchAll(/\("([^"]+\.wav)", "(sgr_eaw_\w+)"/gi)) audio.set(key(file),id);
for(const [,file,mesh,units] of read(scripts+'convert_eaw_models.py').matchAll(/"alo": "([^"]+)",\s*"mesh_name": "(\w+)",[^}]*?"icon_units": (\[[^\]]+\])/g))
 models.set(key(file),{mesh,units:JSON.parse(units)});
for(const dir of ['entities','uniforms','effects','death_sequences','gui']){
 for(const f of fs.readdirSync(mod+dir,{recursive:true})){
  if(!/\.(unit_skin|uniforms|player|effect|death_sequence|gui|ability|action_data_source|weapon|particle_effect)$/i.test(f))continue;
  for(const [,id] of read(mod+dir+'/'+f).matchAll(/"(sgr_eaw_(?:mus|sfx|vox)_\w+)"/g)){
   if(!refs.has(id))refs.set(id,new Set());
   refs.get(id).add(f);
  }
 }
}
const unique={
 'supergate_only':'Garder cet anneau sans horizon comme version inactive de la Superporte Ori.',
 'pegasusgate':'Réserver cette porte aux systèmes de Pégase pour distinguer les deux réseaux.',
 'gate_satellite':'Donner au satellite asuran sa propre silhouette de porte armée.',
 'stationtech3':'Utiliser le niveau 3 sur une station secondaire et conserver Hadès au niveau 5.',
 't-302c':'Créer un éclaireur rapide distinct du F-302 de combat.',
 'cargoship':'Donner au colonisateur Tau’ri une silhouette de transport civil.',
 'othala':'Remplacer le chantier capital asgard par cet anneau de construction.',
 'janus_lab':'Distinguer le laboratoire civil ancien du laboratoire militaire.',
 'hassara':'Faire de Hassara une station diplomatique neutre pour les Grands Maîtres.',
 'anubis_super':'Réserver cette coque au vaisseau amiral d’Anubis pour le distinguer des Ha’tak.',
 'hero_todd':'Identifier la ruche de Todd au premier coup d’œil dans une flotte wraith.',
 'hero_odin':'Garder Odin comme renfort allié unique sans changer la classe O’Neill.',
 'unit_doci':'Créer un transport de dignitaires Ori pour les missions d’escorte.',
 'genii_space_unit_destroyer':'Ajouter un destroyer de raids Genii aux flottes neutres.',
 'grace_space':'Remplacer uniquement la coque du vaisseau-mère PNJ Grace.',
 'thors_chariot':'Faire entendre le rayon du Chariot de Thor au début de la téléportation asgard.',
 'charge_up':'Synchroniser la montée en charge avec la préparation du canon principal Ori.',
 'magnet_beam':'Jouer au verrouillage du rayon tracteur, une seule fois par capture.',
 'kamikaze':'Avertir de la plongée finale du Dart juste avant la collision.',
 'pjump':'Signaler le changement de camouflage du Jumper au pilote.',
 'zpm_insert':'Ponctuer l’installation d’un E2PZ dans un emplacement de vaisseau.',
 'cull_beam':'Accompagner la collecte de population wraith pendant le bombardement.',
 'ringtransporter':'Marquer le transfert de troupes par anneaux au moment de l’abordage.',
 'hyperspace_off':'Conserver la sortie renforcée et sa variante plus aiguë à l’entrée.',
 'sound_empty':'Conserver ce silence comme référence technique.',
 'finish_battle':'Signaler que le chargement de la partie est terminé.',
 'button_error':'Signaler un ordre refusé ou des ressources insuffisantes.',
 'aris_bomb':'Réserver cette explosion à un sabotage de station par un chasseur de primes.'
};
function idea(x,n){
 const special=Object.keys(unique).find(k=>n.includes(k));
 if(special&&['alo','wav'].includes(x.ext)&&x.type!=='Voix') return unique[special];
 if(x.type==='Voix'){
 const event=[[/attack/,'à l’ordre d’attaque'],[/select/,'à la sélection'],[/move/,'au déplacement'],[/low_hp|critical/,'en alerte de coque'],[/death|die/,'à la destruction'],[/build|ready/,'à la mise en service'],[/special/,'au déclenchement de la capacité spéciale']].find(([r])=>r.test(n));
 return (/_ger/.test(n)?'Réserver au doublage allemand de ':'Pour la voix de ')+x.group+(event?', jouer cette variante '+event[1]+'.':', vérifier la réplique avant de choisir son événement.');
 }
 if(x.type==='Bruitages'){
 const match=[
 [/grenade|concrete|dirt|tripod|ashrak|p90|pistol|stunner|staff|kull|zat|machinegun|shotgun|sniper|hand|tac_|walk|c4|ronon|^ter\./,'Garder pour une mission terrestre ou un abordage. Éviter sur les canons de flotte.'],
 [/hardpoint/,'Alterner à la destruction d’un module de station. Limiter à un son par module.'],
 [/death_|explosion_/,'Varier la destruction des '+(n.match(/cruiser|frigate|corvette|figther|aurora/)?.[0]||'petites unités')+' pour éviter une répétition en bataille.'],
 [/shield|envelope/,'Associer à la réaction du bouclier selon le calibre. Espacer les impacts sonores des rafales.'],
 [/dhd|gate_/,'Synchroniser avec cette étape de la composition ou du passage de la porte.'],
 [/button/,'Varier les clics d’interface à faible volume selon l’action indiquée.'],
 [/engine/,'Tester en boucle sur les moteurs de cette classe, avec atténuation au dézoom.'],
 [/heavy|superlaser|4a_|5a_/,'Réserver au départ du tir principal des vaisseaux capitaux. Préserver la priorité sur les tourelles.'],
 [/light|small|turret|flak|1a_/,'Ajouter aux tirs de défense rapprochée à volume réduit, avec limite de simultanéité.'],
 [/missile|torpedo/,'Sonoriser le départ de la salve, une fois pour tout le groupe.'],
 [/medium|plasma|laser|ion|drone/,'Alterner sur les batteries de croiseurs de cette faction, sous le niveau du canon lourd.'],
 [/beam|teleport|rings/,'Synchroniser avec le transfert des unités à bord.'],
 [/deploy/,'Jouer à la fin du déploiement de la structure.']];
 return match.find(([r])=>r.test(n))?.[1]||'Écouter en isolation avant de retenir un événement spatial. Garder en réserve.';
 }
 if(x.type==='Musiques')return 'Tester en fond d’exploration hors combat, puis vérifier la transition vers la bataille.';
 if(x.ext==='ala')return 'Associer au modèle parent pour étudier le mouvement. Refaire uniquement les pièces mobiles utiles dans Sins II.';
 if(x.type==='Textures')return /skydome|skybox/.test(n)?'Tester comme fond de puits gravitationnel, en contrôlant la lisibilité des icônes.':/normal|_nrm|bump/.test(n)?'Convertir en normales BC5 avec la coque correspondante.':'Conserver avec le matériau source et vérifier les canaux alpha avant conversion.';
 if(x.ext!=='alo')return ({xml:'Consulter les définitions EAW pour retrouver les liens entre modèles, armes et effets.',lua:'Documenter le scénario et réécrire seulement les règles compatibles avec Sins II.',ted:'Étudier la disposition de la carte pour un scénario personnalisé.',meg:'Archive à inventorier séparément. Ne pas importer telle quelle.',bik:'Garder comme référence de mise en scène.'})[x.ext]||'Conserver comme ressource technique EAW.';
 return x.group==='Sol'?'Réserver aux illustrations de développements planétaires.':x.group==='Effets'?'Recréer avec les particules de Sins II, sans en faire une unité.':x.group==='Décor'?'Tester comme décor non ciblable dans un puits gravitationnel.':x.group==='Structures'?'Adapter en structure orbitale de la faction après contrôle des points d’amarrage.':x.group==='Héros'?'Réserver cette silhouette à un vaisseau amiral unique.':x.group==='Vaisseaux'?'Proposer une variante de coque de cette classe, avec ses propres points de tir.':'Examiner la géométrie et les textures avant de proposer un usage.';
}


for(const x of entries){
 const {src,file,ext}=x,n=key(file),folder=src.split('/')[1];
 const m=models.get(n), old=c.models.find(a=>a.id===x.id);
 x.type=({alo:'Modèles 3D',ala:'Animations',dds:'Textures',tga:'Textures',mp3:'Musiques',wav:folder==='Speech'?'Voix':'Bruitages'})[ext]||'Autres';
 x.group=ext==='alo'?([[/land_|ground_/,'Sol'],[/particle|projectile|^p_|^pe_|^w_|laser|explosion|shield|hyperspace/,'Effets'],[/hero_/,'Héros'],[/building|station|shipyard/,'Structures'],[/unit_|ship|cruiser|frigate/,'Vaisseaux'],[/map_|planet|prop_/,'Décor']].find(([r])=>r.test(n))?.[1]||'Divers'):folder==='Speech'?src.split('/')[2]:ext==='wav'?folder:ext.toUpperCase();
 x.faction=old?.faction||manifest.voices[x.group]?.faction||({tauri:"Tau'ri",goauld:"Goa'uld",ancient:'Anciens',asuran:'Asurans',replicator:'Réplicateurs'})[n.split('_')[0]]||file.match(/^(Ori|Asgard|Wraith|Genii|Aschen|Vanir|Traveler|Tollan|Grace)/i)?.[0]||'Divers';
 x.status='À étudier';
 x.title=old?.label||file.replace(/\.[^.]+$/,'').replaceAll('_',' ');
 x.current=old?.curImg;
 x.target=old?.curUnit;
 x.note=proposal(x,n)||idea(x,n);
 if(x.type==='Bruitages'&&x.faction==='Divers'){
  x.faction=c.sfx.find(s=>key(s.file)===n)?.faction||'Divers';
 }
 if(x.archive)x.group=x.archive;
 if(ext==='meg')x.note='Contenu indexé dans Autres. Filtrer par le nom de cette archive pour consulter les entrées.';
 if(x.particle){
  x.type='Particules';
  x.group=/hit|impact/.test(n)?'Impacts':/projectile|weapon/.test(n)?'Tirs':/engine|exhaust/.test(n)?'Propulsion':'Effets';
  const names=[...new Set(fs.readFileSync(root+'/'+src).toString('latin1').match(/[\w .-]+\.(?:dds|tga)/ig)||[])];
  x.img=entries.find(t=>['dds','tga'].includes(t.ext)&&names.some(name=>key(name)===key(t.file)))?.img;
  x.note=({Impacts:'Recréer au contact du bouclier ou de la coque.',Tirs:'Adapter à la trajectoire du projectile.',Propulsion:'Fixer aux tuyères et moduler selon la vitesse.',Effets:'Étudier les émetteurs avant de recréer cet effet dans Sins II.'})[x.group]+(names.length?' Textures • '+names.join(', '):'');
 }
 if(old&&!m)x.note+=' — '+old.note;
 const candidate=targets[path.parse(n).name];
 if(candidate&&['alo','wav'].includes(ext)&&fs.existsSync(mod+'entities/'+candidate+'.unit_skin')){
  x.target=candidate;
  if(ext==='alo'&&fs.existsSync(mod+'textures/'+candidate+'_tooltip_picture.png'))x.current='/api/tex/l1/'+candidate+'_tooltip_picture.png';
 }
 if(m&&fs.existsSync(mod+'meshes/'+m.mesh+'.mesh')){
  x.target=m.units.join(', ');
  const linked=m.units.filter(u=>fs.existsSync(mod+'entities/'+u+'.unit_skin')&&read(mod+'entities/'+u+'.unit_skin').includes('"'+m.mesh+'"'));
  x.status=linked.length?'Intégré':'Converti';
  x.title=fr[m.units[0]+'_name']||m.units[0].replaceAll('_',' ');
  x.note=(m.mesh.startsWith('sgr_eaw_')&&!m.mesh.includes('constructor')?'Ajout':'Remplacement')+' • '+x.target+' → '+m.mesh+'.mesh';
  x.current='/api/tex/l1/'+m.units[0]+'_tooltip_picture.png';
 }
 const id=audio.get(key(ext==='mp3'?'Music/'+file:src.slice(6)));
 if(ext==='mp3')x.faction=manifest.music.find(t=>t.id===id)?.targetFaction||x.faction;
 if(n==='hyperspace_off.wav')x.enter='/api/cur-audio/l1/sgr_eaw_sfx_engine_hyperspace_enter.ogg';
 if(['wav','mp3'].includes(ext)){
  x.url='/api/eaw-audio/'+src.slice(6).split('/').map(encodeURIComponent).join('/');
  x.compare=c.sfx.find(s=>key(s.file)===n)?.currentSfx?.url;
  if(id&&['.ogg','.sound'].every(e=>fs.existsSync(mod+'sounds/'+id+e))){
   x.ogg='/api/cur-audio/l1/'+id+'.ogg';
   const targets=[...(refs.get(id)||[])];
   x.status=targets.length?'Intégré':'Converti';
   x.note=(targets.length?'Utilisé dans '+targets.slice(0,3).join(', ')+(targets.length>3?' et '+(targets.length-3)+' autres fichiers.':''):'Audio présent, aucune liaison directe trouvée. '+x.note);
   if(n==='hyperspace_off.wav')x.note+=' '+unique.hyperspace_off;
   if(ext==='mp3'&&src.includes('/Menu/')&&fs.existsSync(root+'/Audio/Music/'+file)&&fs.readFileSync(root+'/'+src).equals(fs.readFileSync(root+'/Audio/Music/'+file))){
    x.status='Doublon';
    x.note='Copie identique de la piste déjà intégrée. Conserver une seule entrée dans la playlist.';
   }
   x.target=id;
  }
 }
 if(ext==='alo'){
  const stem=path.parse(n).name;
  const projectile=stem.startsWith('tauri_projectile_')?stem.slice('tauri_projectile_'.length):null;
  const unit=additions[stem]||(projectile?'tauri_'+projectile:null);
  const mesh='sgr_eaw_'+unit;
  const field=unit==='aschen_harvester_field',wreck=unit?.startsWith('derelict_');
  const owner=field?mesh+'.unit_item':(projectile?mesh:unit)+'.unit_skin';
  const pathInMod=mod+'entities/'+owner;
  if(unit&&fs.existsSync(pathInMod)&&read(pathInMod).includes(mesh)&&fs.existsSync(mod+'meshes/'+mesh+'.mesh')){
   x.target=owner;
   x.status=field?'Adapté':'Intégré';
   x.note=(field?'Illustration du complexe de récolte sur le monde aschen':wreck?'Remplacement d’une épave récupérable en orbite':projectile?'Modèle de projectile avec traînée existante':'Nouvelle coque')+' • '+owner;
   const icon=field||wreck?mesh:unit;
   if(!projectile){x.current='/api/tex/l1/'+icon+'_tooltip_picture.png';x.title=fr[icon+'_name']||x.title;}
  }
  if(rails[projectile]&&fs.existsSync(mod+'effects/sgr_eaw_rail_'+rails[projectile]+'.particle_effect')){
   x.status='Adapté';x.target='sgr_eaw_rail_'+rails[projectile];x.note='Traceur recréé avec les particules de Sins II • '+x.target;
  }
 }
 if(/^weapon_texture_yellow(_2)?\.tga$/.test(n)){
  x.target='sgr_eaw_ori_'+(n.includes('_2')?'corona':'flash');
  if(fs.existsSync(mod+'textures/'+x.target+'.dds')){x.status='Adapté';x.note='Texture retravaillée pour le tir Ori • '+x.target;}
 }
}
entries.sort((a,b)=>Number(!!b.current)-Number(!!a.current)||Number(b.group==='Vaisseaux')-Number(a.group==='Vaisseaux')||a.file.localeCompare(b.file));
if(new Set(entries.map(x=>x.id)).size!==entries.length)throw Error('Identifiants en double');
fs.writeFileSync('renders/inventory.json',JSON.stringify(entries));
for(const [k,v] of Object.entries(Object.groupBy(entries,x=>x.type)))console.log(k,v.length,v.filter(x=>x.status==='Intégré').length,v.filter(x=>x.status==='Converti').length);
