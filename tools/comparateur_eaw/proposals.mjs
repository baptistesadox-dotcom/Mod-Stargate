// Règles ordonnées : les cas individuels précèdent les familles de variantes.
const sounds=[
 [/anubis_flash/,'Déclencher au flash de l’arme du Super Ha’tak, après la charge.'],
 [/replicator_die/,'Ajouter à la dislocation finale des petites unités réplicatrices.'],
 [/tauri_mortar|wraith_artillery/,'Tester sur le tir de bombardement planétaire, avec une seule émission par salve.'],
 [/tauri_radio/,'Utiliser comme amorce radio avant les alertes du SGC.'],
 [/sonic_emmitor/,'Accompagner une impulsion de brouillage Tau’ri. Couper à la fin de l’effet.'],
 [/shield_activation/,'Jouer une fois lors du rétablissement du bouclier après épuisement.'],
 [/shield_deactivation/,'Avertir le joueur de la rupture du bouclier de son vaisseau amiral.'],
 [/shield_core/,'Tester en boucle discrète pendant une surcharge de bouclier Asgard.'],
 [/shield_absorb_(heavy|medium|light|small)/,n=>'Impact de bouclier pour '+(n.includes('heavy')?'les tirs lourds des capitaux':n.includes('medium')?'les tirs de croiseurs':'les tirs légers des chasseurs')+'. Limiter à un impact audible par cible et par seconde.'],
 [/dhd_press_middle/,'Réserver au bouton central qui valide l’adresse de la porte.'],
 [/dhd_press/,'Varier le clic à chaque glyphe composé sur le DHD.'],
 [/dial_complete/,'Marquer le verrouillage du dernier chevron avant ouverture.'],
 [/horizon/,'Boucler doucement tant que la porte est ouverte et couper à la fermeture.'],
 [/gate_enter/,'Jouer au franchissement de la porte par une unité.'],
 [/gate_close/,'Synchroniser avec la disparition de l’horizon des événements.'],
 [/gate_open/,'Synchroniser avec le jaillissement du vortex à l’ouverture.'],
 [/replicator_convert/,'Marquer la prise de contrôle de la porte par les Réplicateurs.'],
 [/pjump/,n=>'Jouer à '+(n.includes('off')?'la sortie du camouflage':'l’activation de l’occultation')+' du Jumper.'],
 [/thunder_entry/,'Accompagner l’arrivée du Chariot de Thor dans le puits gravitationnel.'],
 [/rings_down|rings_up|rings_teleport/,n=>'Synchroniser avec '+(n.includes('down')?'la descente des anneaux':n.includes('up')?'la remontée des anneaux':'le transfert de matière entre les deux appareils')+'.'],
 [/ancient_jumper/,'Réserver au départ des drones du Jumper, plus discret que celui de l’Aurora.'],
 [/ancient_drone/,n=>n.includes('heavy')?'Marquer la première vague de drones d’Atlantis.':'Alterner au lancement des drones des croiseurs anciens.'],
 [/asgard_ion/,n=>'Tester sur '+(n.includes('heavy')?'la batterie principale de la classe O’Neill':n.includes('middle')?'le canon ionique du Beliskner':'le bombardement orbital asgard')+'.'],
 [/ori_plasma/,'Limiter aux tourelles secondaires Ori à volume réduit pour laisser ressortir le superlaser.'],
 [/wraith_dart_laser/,'Réserver aux passes de mitraillage des Darts. Limiter les voix simultanées par escadrille.'],
 [/wraith_beam/,'Sonoriser la téléportation de captifs à bord de la ruche.'],
 [/wraith_torpedo/,'Jouer au lancement de la torpille du bombardier wraith.'],
 [/genii_flak/,'Réserver aux tirs antichasseurs du destroyer Genii.'],
 [/goauld_.*laser|wraith_.*plasma|ancient_.*laser|aschen_.*laser/,n=>{
 const units={goauld:['Ha’tak','Al’kesh','planeur de la mort'],wraith:['vaisseau-ruche','croiseur wraith','Dart'],ancient:['Aurora','croiseur ancien','satellite de défense ancien'],aschen:['cuirassé aschen','croiseur aschen','chasseur aschen']}[n.split('_')[0]];
 return n.includes('heavy')?'Réserver au tir principal du '+units[0]+'.':n.includes('medium')?'Varier le tir des batteries du '+units[1]+'.':'Jouer sur le '+units[2]+' à volume réduit pendant les rafales.';
 }],
 [/explosion_(cruiser|frigate|corvette|figther|aurora)/,n=>'Ajouter à la rotation des explosions de '+({cruiser:'croiseurs',frigate:'frégates',corvette:'corvettes',figther:'chasseurs',aurora:'la classe Aurora'})[n.split('_')[1]]+'. Réserver à la destruction finale.']
];
const models=[
 [/cityship|unit_atlantis/,'Comparer à la cité actuelle en vol. Réserver la coque à une cité mobile unique.'],
 [/unit_bc-304/,'Tester sur le BC-304 de série en conservant les coques des vaisseaux nommés.'],
 [/hb-302/,'Proposer un bombardier lourd réservé aux escadrilles du SOL.'],
 [/b-302/,'Donner aux bombardiers B-302 une silhouette distincte des chasseurs F-302.'],
 [/x-301/,'Ajouter un prototype de reconnaissance récupéré lors d’une exploration.'],
 [/x-303|pometheus/,'Comparer au Prométhée pour une variante précoce avant modernisation.'],
 [/antireplicator/,'Proposer un satellite de défense spécialisé contre les Réplicateurs.'],
 [/beliskner|oneill|danieljackson/,'Comparer à la classe asgard correspondante et la réserver aux renforts alliés.'],
 [/deathglider/,'Varier les escadrilles embarquées des Ha’tak avec ce planeur.'],
 [/artilleryhatak|artilleryship/,'Distinguer une variante de siège à longue portée dans les flottes.'],
 [/old_hatak/,'Réserver cette ancienne coque aux garnisons des mondes mineurs.'],
 [/hatak/,'Tester en variante de la classe Ha’tak pour différencier les flottes des Grands Maîtres.'],
 [/corrupt_ship/,'Utiliser comme contact hostile dans les systèmes corrompus.'],
 [/transport|dropship|teltak|shuttle/,'Prévoir un convoi civil à escorter ou à intercepter.'],
 [/dart|fighter|glider/,'Varier les chasseurs embarqués en vérifiant la taille aux sorties de hangar.'],
 [/bomber/,'Réserver aux escadrilles de bombardement contre les stations.'],
 [/frigate|corvette/,'Proposer une escorte légère dédiée à la protection des convois.'],
 [/cruiser|destroyer/,'Distinguer un bâtiment de ligne des escortes légères dans la flotte.'],
 [/drone/,'Tester comme appareil autonome à courte durée de vie.'],
 [/mine\./,'Déployer comme obstacle dans un champ de mines orbital.']
];
export function proposal(x,n){
 if(x.ext==='alo'){
  if(n.startsWith('w_planet_fleet_')){
   x.group='Flotte galactique';
   return 'Utiliser cette représentation de flotte comme référence pour une icône stratégique. Préférer la coque tactique pour le combat.';
  }
  if(n.startsWith('space_race_')&&x.group!=='Vaisseaux'){
   x.group='Course spatiale';
   return 'Réserver à un événement de course spatiale ou à des visiteurs civils neutres.';
  }
  if(n.startsWith('i_')){
   x.group='Interface';
   return 'Garder comme référence de commande pour l’interface stratégique.';
  }
  if(/_d\.alo|_damaged/.test(n)){x.group='Dégâts et débris';return 'Vérifier la variante endommagée pour la séquence de destruction de la coque parent.'}
  if(/_turret|_emblem|engineglow|_engine\.|_hologram/.test(n)){x.group='Composants';return n.includes('emblem')?'Appliquer cet emblème au Ha’tak du Grand Maître indiqué.':'Conserver comme pièce du modèle parent. Aligner son point d’attache avant conversion.'}
 }
 const rules=x.type==='Bruitages'?sounds:x.group==='Vaisseaux'?models:[];
 const note=rules.find(([r])=>r.test(n))?.[1];
 return typeof note==='function'?note(n):note;
}

// Correspondances proposées avec les skins SGR2, indépendantes de l'état d'import.
export const targets={
 'tauri_space_unit_bc-304':'tauri_bc304',
 'tauri_space_unit_x-303':'tauri_x303_prometheus',
 'tauri_space_unit_pometheus':'tauri_x303_prometheus',
 'tauri_space_unit_b-302':'tauri_f302_bomber',
 'tauri_space_unit_hb-302':'tauri_f302_bomber',
 'tauri_space_unit_t-302':'tauri_scout',
 'tauri_space_unit_atlantis':'ancients_titan_atlantis',
 'ancient_space_unit_cityship':'ancients_titan_atlantis',
 'goauld_space_unit_alkesh':'goauld_corvette_alkesh',
 'goauld_space_unit_teltak':'goauld_corvette_teltak',
 'goauld_space_unit_deathglider':'goauld_interceptor_deathglider',
 'goauld_space_unit_hatak':'goauld_cruiser_hatak',
 'goauld_space_unit_anubis_hatak':'goauld_cruiser_hatak_anubis',
 'goauld_space_unit_old_hatak':'goauld_cruiser_hatak_garrison',
 'goauld_space_hero_apophis':'goauld_capital_apophis',
 'goauld_space_hero_ra':'goauld_capital_ra',
 'goauld_space_hero_sokar':'goauld_capital_sokar',
 'wraith_space_hero_superhive':'wraith_titan_superhive',
 'wraith_space_unit_hive':'wraith_capital_hiveship',
 'wraith_space_unit_destroyer':'wraith_cruiser_destroyer',
 'wraith_space_unit_battlecruiser':'wraith_cruiser_battlecruiser',
 'wraith_space_unit_dart':'wraith_strikecraft_dart',
 'wraith_space_unit_kamikaze_dart':'wraith_strikecraft_dart_kamikaze',
 'wraith_space_unit_artilleryship':'wraith_frigate_siege',
 'wraith_space_unit_scout':'wraith_corvette_scout',
 'ancient_medium_laser':'ancients_aurora',
 'ancient_jumper_drone':'ancients_puddlejumper',
 'ancient_drone_heavy':'ancients_titan_atlantis',
 'goauld_heavy_laser':'goauld_cruiser_hatak',
 'goauld_medium_laser':'goauld_corvette_alkesh',
 'goauld_small_laser':'goauld_interceptor_deathglider',
 'wraith_heavy_plasma':'wraith_capital_hiveship',
 'wraith_medium_plasma':'wraith_cruiser_battlecruiser',
 'wraith_dart_laser':'wraith_strikecraft_dart',
 'wraith_kamikaze_dart':'wraith_strikecraft_dart_kamikaze',
 'ori_plasma':'ori_mothership',
 'anubis_flash':'goauld_titan_anubis'
};
