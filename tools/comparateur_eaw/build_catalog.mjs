import fs from 'node:fs';
import path from 'node:path';

const REPO = 'C:\\Users\\baptiste\\Mod-Stargate';
const MOD = path.join(REPO, 'mod', 'SGR2_Lore_Overhaul');
const L2 = 'C:\\Users\\baptiste\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const EAW = 'D:\\SteamLibrary\\steamapps\\workshop\\content\\32470\\1145741406\\Data';
const OUT_DIR = path.join(REPO, 'tools', 'comparateur_eaw');

function findCurrentImage(unitId, fallbackIds = []) {
  const candidates = [unitId, ...fallbackIds].filter(Boolean);
  for (const id of candidates) {
    for (const [prefix, dir] of [['l1', path.join(MOD, 'textures')], ['l2', path.join(L2, 'textures')]]) {
      for (const suffix of ['_tooltip_picture.png', '_hud_picture.png', '_picture.png']) {
        const fp = path.join(dir, id + suffix);
        if (fs.existsSync(fp)) return `/api/tex/${prefix}/${id}${suffix}`;
      }
    }
  }
  return null;
}

function getMeshInfo(unitId) {
  if (!unitId) return { mesh: 'Nouvel ajout', source: 'Nouveau', kb: 0 };
  for (const [src, dir] of [['L1', path.join(MOD, 'entities')], ['L2', path.join(L2, 'entities')]]) {
    const fp = path.join(dir, `${unitId}.unit_skin`);
    if (fs.existsSync(fp)) {
      try {
        const o = JSON.parse(fs.readFileSync(fp, 'utf8'));
        const m = o.skin_stages?.[0]?.unit_mesh?.mesh || o.skin_stages?.[0]?.mesh || '';
        const l1m = path.join(MOD, 'meshes', `${m}.mesh`);
        const l2m = path.join(L2, 'meshes', `${m}.mesh`);
        if (fs.existsSync(l1m)) return { mesh: m, source: 'L1', kb: Math.round(fs.statSync(l1m).size / 1024) };
        if (fs.existsSync(l2m)) return { mesh: m, source: 'L2 (SGR2)', kb: Math.round(fs.statSync(l2m).size / 1024) };
        return { mesh: m || 'inconnu', source: 'BASE vanilla', kb: 0 };
      } catch {
        return { mesh: unitId, source: src, kb: 0 };
      }
    }
  }
  return { mesh: 'Nouvel ajout', source: 'Nouveau', kb: 0 };
}

function getAloMb(alo) {
  const fp = path.join(EAW, 'Art', 'Models', alo);
  if (!fs.existsSync(fp)) return null;
  return Number((fs.statSync(fp).size / 1048576).toFixed(2));
}

// 1. Curated 3D Models (Avant / Après + ajouts majeurs)
const MODEL_SPECS = [
  // --- SUPERPORTE & PORTES ---
  { id: 'm_supergate_space', faction: 'Ori', wave: 3, priority: 'Critique', action: 'Remplacer', label: 'Superporte Ori (modèle spatial complet)', curUnit: 'ori_orbital_supergate', alo: 'Map_Space_Building_SuperGate.ALO', note: 'Modèle utilisé dans le mode Vague Ori d\'EAW avec horizon des événements bleu + anneau détaillé. Conserve les 17 repères SGR2.' },
  { id: 'm_supergate_only', faction: 'Ori', wave: 3, priority: 'Élevée', action: 'Alternative', label: 'Superporte Ori (anneau HD alternatif)', curUnit: 'ori_orbital_supergate', alo: 'Map_Planet_SuperGate_Only.ALO', note: 'Variante haute définition de l\'anneau seul (12,2 Mo) à comparer avec la version spatiale ci-dessus.' },
  { id: 'm_stargate_mw', faction: "Tau'ri", wave: 3, priority: 'Élevée', action: 'Remplacer', label: 'Porte des Étoiles orbitale (Voie Lactée)', curUnit: 'tauri_orbital_stargate', alo: 'Map_Land_Building_Stargate_Ring_Milkyway.ALO', note: 'Véritable anneau Voie Lactée avec chevrons texturés et horizon.' },
  { id: 'm_stargate_peg', faction: "Tau'ri", wave: 4, priority: 'Moyenne', action: 'Alternative', label: 'Porte spatiale de Pégase', curUnit: 'tauri_orbital_stargate', alo: 'Map_Space_Building_PegasusGate.ALO', note: 'Porte spatiale de Pégase (avec propulseurs de stabilisation).' },
  { id: 'm_asuran_gatesat', faction: 'Asurans', wave: 4, priority: 'Moyenne', action: 'Remplacer', label: 'Satellite-Porte Asuran', curUnit: 'asurans_gate_satellite', alo: 'Asuran_Space_Unit_Gate_Satellite.ALO', note: 'Version EAW du satellite-porte à rayon continu de Pégase.' },

  // --- ORI ---
  { id: 'm_ori_mothership', faction: 'Ori', wave: 3, priority: 'Critique', action: 'Remplacer', label: 'Vaisseau-Mère Ori (croiseur de guerre)', curUnit: 'ori_mothership', alo: 'Ori_Space_Unit_MotherShip.ALO', note: 'Silhouette canon ultra détaillée (69 Mo en ALO -> sera décimé proprement vers ~6-8 Mo pour Sins II).' },
  { id: 'm_ori_adria', faction: 'Ori', wave: 3, priority: 'Élevée', action: 'Remplacer', label: 'Titan Super-Vaisseau d\'Adria', curUnit: 'ori_adria_titan', alo: 'Ori_Space_Hero_Adria_Super_MotherShip.ALO', note: 'Version EAW du vaisseau amiral d\'Adria (27 Mo ALO -> décimé pour Sins II).' },
  { id: 'm_ori_station', faction: 'Ori', wave: 3, priority: 'Élevée', action: 'Remplacer', label: 'Base stellaire Ori', curUnit: 'ori_starbase', alo: 'Ori_Space_Building_Station.ALO', note: 'Remplace la base stellaire procédurale par la station spatiale Ori complète.' },
  { id: 'm_ori_satellite', faction: 'Ori', wave: 3, priority: 'Critique', action: 'Remplacer', label: 'Satellite de défense Ori', curUnit: 'ori_defense_satellite', alo: 'Ori_Space_Building_Satellite.ALO', note: 'Remplace le modèle léger 245 Ko par le canon satellite Ori fidèle à la série.' },
  { id: 'm_ori_shipyard', faction: 'Ori', wave: 3, priority: 'Élevée', action: 'Remplacer', label: 'Chantier spatial Ori', curUnit: 'ori_orbital_factory_capital', fallbacks: ['ori_orbital_factory_titan'], alo: 'Ori_Land_Building_ShipYard.ALO', note: 'Grand chantier Ori adaptable en chantier capital/titan orbital.' },
  { id: 'm_ori_sensor', faction: 'Ori', wave: 3, priority: 'Élevée', action: 'Remplacer', label: 'Relais culturel / Capteur Ori', curUnit: 'ori_orbital_culture', alo: 'Map_Space_Building_ORI_WM_Sensor.ALO', note: 'Structure spatiale Ori dédiée à la place du relais procédural 580 Ko.' },
  { id: 'm_ori_cruiser', faction: 'Ori', wave: 3, priority: 'Élevée', action: 'Remplacer', label: 'Croiseur Ori (Croisé / Champion)', curUnit: 'ori_cruiser_crusader', alo: 'Ori_Space_Unit_Cruiser.ALO', note: 'Croiseur spatial Ori EAW.' },
  { id: 'm_ori_corvette', faction: 'Ori', wave: 3, priority: 'Élevée', action: 'Remplacer', label: 'Corvette Ori (Sanctificatrice)', curUnit: 'ori_corvette_interceptor', alo: 'Ori_Space_Unit_Corvette.ALO', note: 'Corvette Ori EAW.' },
  { id: 'm_ori_fighter', faction: 'Ori', wave: 3, priority: 'Élevée', action: 'Remplacer', label: 'Chasseur Ori', curUnit: 'ori_fighter', alo: 'Ori_Space_Unit_Fighter.ALO', note: 'Chasseur Dart Ori canon de la série.' },
  { id: 'm_ori_doci', faction: 'Ori', wave: 3, priority: 'Critique', action: 'Remplacer', label: 'Constructeur / Vaisseau du Doci Ori', curUnit: 'ori_constructor', fallbacks: ['ori_prior_ship'], alo: 'Ori_Space_Unit_Doci.ALO', note: 'Supprime l\'un des 2 derniers meshes vanilla Sins II (advent_constructor_ship) ou enrichit le vaisseau de Prieur.' },

  // --- TAU'RI ---
  { id: 'm_tauri_starbase5', faction: "Tau'ri", wave: 3, priority: 'Critique', action: 'Remplacer', label: 'Base stellaire Tau\'ri Hadès (Station Niv. 5)', curUnit: 'tauri_starbase_hades', alo: 'Tauri_Space_Building_StationTech5.ALO', note: 'Énorme bond visuel face à tauri_starbase (496 Ko). EAW possède même les 5 stades StationTech1 à 5 !' },
  { id: 'm_tauri_starbase3', faction: "Tau'ri", wave: 4, priority: 'Moyenne', action: 'Alternative', label: 'Station Tau\'ri intermédiaire (Niv. 3)', curUnit: 'tauri_starbase_hades', alo: 'Tauri_Space_Building_StationTech3.ALO', note: 'Alternative plus compacte (ou stade intermédiaire / port commercial).' },
  { id: 'm_tauri_f302', faction: "Tau'ri", wave: 3, priority: 'Critique', action: 'Remplacer', label: 'Chasseur F-302', curUnit: 'tauri_f302', alo: 'Tauri_Space_Unit_F-302.ALO', note: 'Remplace le modèle actuel très simple (107 Ko) par le vrai F-302 détaillé.' },
  { id: 'm_tauri_t302c', faction: "Tau'ri", wave: 4, priority: 'Moyenne', action: 'Ajouter / Remplacer', label: 'Chasseur avancé T-302C', curUnit: 'tauri_scout', fallbacks: ['tauri_f302'], alo: 'Tauri_Space_Unit_T-302C.ALO', note: 'Variante lourde/éclaireur Tau\'ri très détaillée.' },
  { id: 'm_tauri_mine', faction: "Tau'ri", wave: 3, priority: 'Élevée', action: 'Remplacer', label: 'Extracteur orbital Tau\'ri (Mine spatiale)', curUnit: 'tauri_orbital_extractor_metal', alo: 'Tauri_Space_Building_Mine.ALO', note: 'Remplace l\'extracteur procédural 244 Ko par la station minière Tau\'ri.' },
  { id: 'm_tauri_shipyard', faction: "Tau'ri", wave: 4, priority: 'Élevée', action: 'Remplacer', label: 'Chantier spatial Tau\'ri', curUnit: 'tauri_orbital_factory_capital', alo: 'Tauri_Land_Building_ShipYard.ALO', note: 'Chantier Tau\'ri massif pour usine capitale/titan.' },
  { id: 'm_tauri_sol', faction: "Tau'ri", wave: 4, priority: 'Optionnel', action: 'Alternative', label: 'Super-cuirassé SOL (option Titan Héphaïstos)', curUnit: 'tauri_titan_hephestus', alo: 'Tauri_Space_Hero_SOL.ALO', note: 'Option massive (23 Mo ALO) si tu veux une autre silhouette pour l\'Héphaïstos.' },
  { id: 'm_tauri_cargo', faction: "Tau'ri", wave: 4, priority: 'Moyenne', action: 'Remplacer', label: 'Cargo / Colonisateur Tau\'ri', curUnit: 'tauri_colony', fallbacks: ['tauri_civilian_midas'], alo: 'Tauri_Space_Unit_Cargoship.ALO', note: 'Cargo spatial Tau\'ri pour colonisateur ou vaisseaux civils.' },

  // --- ASURANS & RÉPLICATEURS ---
  { id: 'm_asu_cruiser', faction: 'Asurans', wave: 4, priority: 'Élevée', action: 'Remplacer', label: 'Croiseur Asuran dédié', curUnit: 'asurans_cruiser_atropos', alo: 'Asuran_Space_Unit_Cruiser.ALO', note: 'Remplace le croiseur procédural (441 Ko) par un vrai design Asuran distinct des Anciens.' },
  { id: 'm_asu_dread', faction: 'Asurans', wave: 4, priority: 'Élevée', action: 'Remplacer', label: 'Dreadnought Asuran', curUnit: 'asurans_capital_antaeus', alo: 'Asuran_Space_Unit_Dreadnought.ALO', note: 'Vaisseau capital Asuran dédié (différencie la flotte Asurane des Anciens).' },
  { id: 'm_asu_frigate', faction: 'Asurans', wave: 4, priority: 'Moyenne', action: 'Remplacer', label: 'Frégate Asurane dédiée', curUnit: 'asurans_frigate_light', alo: 'Asuran_Space_Unit_Frigate.ALO', note: 'Silhouette Asurane propre (au lieu d\'une coque Ancienne retexturée).' },
  { id: 'm_asu_destroyer', faction: 'Asurans', wave: 4, priority: 'Moyenne', action: 'Remplacer', label: 'Destroyer Asuran dédié', curUnit: 'asurans_frigate_destroyer', alo: 'Asuran_Space_Unit_Destroyer.ALO', note: 'Destroyer Asuran EAW.' },
  { id: 'm_asu_corvette', faction: 'Asurans', wave: 4, priority: 'Moyenne', action: 'Remplacer', label: 'Corvette Asurane dédiée', curUnit: 'asurans_frigate_scout', alo: 'Asuran_Space_Unit_Corvette.ALO', note: 'Corvette / éclaireur Asuran dédié.' },
  { id: 'm_rep_carter', faction: 'Asurans', wave: 4, priority: 'Élevée', action: 'Ajouter / Remplacer', label: 'Vaisseau amiral RépliCarter', curUnit: 'asurans_replicator_battlecruiser', alo: 'Replicator_Space_Hero_RepliCarter.ALO', note: 'Vaisseau héros de RépliCarter (12,2 Mo ALO).' },
  { id: 'm_rep_fifth', faction: 'Asurans', wave: 4, priority: 'Moyenne', action: 'Ajouter / Remplacer', label: 'Vaisseau araignée de Numéro Cinq', curUnit: 'asurans_replicator_battleship', alo: 'Replicator_Space_Hero_Fifth.ALO', note: 'Vaisseau iconique de Numéro Cinq.' },

  // --- ASGARD ---
  { id: 'm_asg_carrier', faction: 'Asgard', wave: 3, priority: 'Critique', action: 'Remplacer / Ajouter', label: 'Porte-vaisseaux / Constructeur Asgard', curUnit: 'asgard_frigate_constructor', fallbacks: ['asgard_capital_carrier'], alo: 'Asgard_Space_Unit_Carrier.ALO', note: 'Permet de supprimer le 2e et dernier mesh vanilla BASE du mod (asgard_frigate_constructor).' },
  { id: 'm_asg_vanir', faction: 'Asgard', wave: 4, priority: 'Moyenne', action: 'Alternative', label: 'Frégate Vanir (Asgard de Pégase)', curUnit: 'asgard_cruiser_vanir', alo: 'Vanir_Space_Unit_Frigate.ALO', note: 'Modèle Vanir alternatif issu d\'EAW.' },
  { id: 'm_asg_furnace', faction: 'Asgard', wave: 4, priority: 'Moyenne', action: 'Remplacer', label: 'Fournaise / Extracteur orbital Asgard', curUnit: 'asgard_orbital_extractor_metal', alo: 'Map_Space_Building_AsgardFurnace.ALO', note: 'Structure industrielle Asgard dédiée.' },
  { id: 'm_asg_othala', faction: 'Asgard', wave: 4, priority: 'Moyenne', action: 'Remplacer', label: 'Chantier annulaire d\'Othala', curUnit: 'asgard_orbital_factory_capital', alo: 'Map_Asset_Othala_RingShipYard.ALO', note: 'Chantier spatial annulaire emblématique d\'Othala.' },
  { id: 'm_asg_odin', faction: 'Asgard', wave: 4, priority: 'Optionnel', action: 'Ajouter', label: 'Vaisseau amiral Odin (Asgard)', curUnit: 'asgard_capital_oneill', alo: 'Tauri_Space_Hero_Odin.ALO', note: 'Vaisseau héros Asgard additionnel.' },

  // --- ANCIENS ---
  { id: 'm_anc_fortress', faction: 'Anciens', wave: 4, priority: 'Moyenne', action: 'Alternative', label: 'Forteresse orbitale Ancienne Niv. 4', curUnit: 'ancients_starbase', alo: 'Ancient_Space_Building_Fortress_Tech_4.ALO', note: 'Station forteresse Ancienne très massive.' },
  { id: 'm_anc_janus', faction: 'Anciens', wave: 4, priority: 'Moyenne', action: 'Remplacer', label: 'Laboratoire orbital de Janus', curUnit: 'ancients_orbital_lab_civilian', alo: 'Map_Asset_Ancient_Janus_Lab.ALO', note: 'Laboratoire secret de Janus pour la recherche Ancienne.' },
  { id: 'm_anc_mine', faction: 'Anciens', wave: 4, priority: 'Moyenne', action: 'Remplacer', label: 'Station minière Ancienne', curUnit: 'ancients_orbital_extractor_metal', alo: 'Ancient_Space_Building_Mine.ALO', note: 'Extracteur spatial Ancien dédié.' },

  // --- GOA'ULD & BA'AL ---
  { id: 'm_goa_hassara', faction: "Goa'uld / Ba'al", wave: 4, priority: 'Élevée', action: 'Ajouter / Remplacer', label: 'Station Hassara (Sommet des Grands Maîtres)', curUnit: 'goauld_starbase', alo: 'Goauld_Space_Building_HassaraStation.ALO', note: 'La célèbre station neutre du sommet des Grands Maîtres !' },
  { id: 'm_goa_superhatak', faction: "Goa'uld / Ba'al", wave: 4, priority: 'Optionnel', action: 'Alternative', label: 'Super Ha\'tak d\'Anubis', curUnit: 'goauld_capital_anubis', alo: 'Goauld_Space_Unit_Anubis_Super_Hatak.ALO', note: 'Version EAW du vaisseau d\'Anubis.' },

  // --- WRAITH ---
  { id: 'm_wra_shipyard', faction: 'Wraith', wave: 4, priority: 'Moyenne', action: 'Remplacer', label: 'Chantier organique Wraith', curUnit: 'wraith_orbital_factory_capital', alo: 'Wraith_Space_Building_Shipyard.ALO', note: 'Chantier spatial Wraith organique massif (31 Mo ALO -> à décimer).' },
  { id: 'm_wra_todd', faction: 'Wraith', wave: 4, priority: 'Optionnel', action: 'Alternative', label: 'Ruche amirale de Todd', curUnit: 'wraith_capital_hiveship', alo: 'Wraith_Space_Hero_Todd.ALO', note: 'Variante dédiée de la Ruche de Todd.' },

  // --- PNJ / MINEURES ---
  { id: 'm_npc_grace', faction: 'PNJ / Mineures', wave: 3, priority: 'Critique', action: 'Remplacer', label: 'Vaisseau-mère alien « Grace »', curUnit: 'npc_grace_mothership', alo: 'Grace_Space_Unit_Mothership.ALO', note: 'Énorme bond qualitatif face au modèle actuel (647 Ko).' },
  { id: 'm_npc_tollan', faction: 'PNJ / Mineures', wave: 4, priority: 'Élevée', action: 'Ajouter', label: 'Canon ionique Tollan', curUnit: null, alo: 'Tollan_Ion_Cannon.ALO', note: 'Défense emblématique pour la faction mineure Tollan.' },
  { id: 'm_npc_genii', faction: 'PNJ / Mineures', wave: 4, priority: 'Optionnel', action: 'Ajouter', label: 'Destroyer Genii (nouveau PNJ possible)', curUnit: null, alo: 'Genii_Space_Unit_Destroyer.ALO', note: 'Permettrait d\'ajouter les Genii (avec Kolya + bruitages Flak/Missile).' },
  { id: 'm_npc_cyborg', faction: 'PNJ / Mineures', wave: 4, priority: 'Optionnel', action: 'Ajouter', label: 'Vaisseau-mère Cyborg de Pégase', curUnit: null, alo: 'Pegasus_Cyborg_Mothership.ALO', note: 'Vaisseau pirate/PNJ spatial inédit.' },
];

const models = [];
const renderJobs = { models: [], textures: [] };

for (const spec of MODEL_SPECS) {
  const mb = getAloMb(spec.alo);
  if (mb === null) continue;
  const curInfo = getMeshInfo(spec.curUnit);
  const curImg = findCurrentImage(spec.curUnit, spec.fallbacks || []);
  const renderFile = `${spec.id}.png`;
  renderJobs.models.push({
    alo: spec.alo,
    out: path.join(OUT_DIR, 'renders', renderFile),
    width: 560,
    height: 350,
  });
  models.push({
    ...spec,
    aloMb: mb,
    eawImg: `/renders/${renderFile}`,
    curImg,
    curMesh: curInfo.mesh,
    curSource: curInfo.source,
    curKb: curInfo.kb,
    defaultSelected: spec.wave === 3 && spec.action !== 'Alternative',
  });
}

// 2. Music (deduplicated EAW tracks categorized by recommended target faction)
const musicDir = path.join(EAW, 'Audio', 'Music');
function walkFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
}

function classifyMusic(base) {
  const n = base.toLowerCase();
  if (/supergate|ori_|the_ori|doci|celestis|stargate_origins|chosen_for_life|ancient_chant/.test(n)) {
    return { faction: 'Ori', wave: 1, tag: 'Ori / Superporte', rec: true };
  }
  if (/1945_sgc|abydos-sg1|sgc_battle|sg1_vs|o_neill|return_to_active|tauri_|the_armada|decision_main|final_battle|new_adventure|the_bomb|resistance|medical_time|stargate_advice/.test(n)) {
    return { faction: "Tau'ri", wave: 1, tag: "Tau'ri / SG-1", rec: true };
  }
  if (/replicator|tense_theme|the_cure|murderer_of|space_ambient1|map-loading|lazarus/.test(n)) {
    return { faction: 'Asurans', wave: 1, tag: 'Asurans / Sombre', rec: true };
  }
  if (/baal|goauld|alkesh|kull|system_lords|serpent|hathor|quetesh|jaffa|tokra/.test(n)) {
    return { faction: "Goa'uld / Ba'al", wave: 1, tag: /baal/.test(n) ? "Spécial Ba'al" : "Goa'uld / Jaffa", rec: /baal/.test(n) };
  }
  if (/wraith|dart_battle/.test(n)) {
    return { faction: 'Wraith', wave: 4, tag: 'Wraith', rec: false };
  }
  if (/thor|nox/.test(n)) {
    return { faction: 'Asgard', wave: 4, tag: 'Asgard / Nox', rec: false };
  }
  if (/atlantis|merlin|morgan|the_rising|teyla|hologram|messages/.test(n)) {
    return { faction: 'Anciens', wave: 4, tag: 'Anciens / Atlantis', rec: false };
  }
  return { faction: 'Général / Ambiance', wave: 4, tag: 'Ambiance', rec: false };
}

const seenMusic = new Set();
const music = [];
for (const fp of walkFiles(musicDir).filter(f => /\.mp3$/i.test(f)).sort()) {
  const bn = path.basename(fp, '.mp3');
  if (seenMusic.has(bn.toLowerCase())) continue;
  seenMusic.add(bn.toLowerCase());
  const rel = path.relative(path.join(EAW, 'Audio'), fp).replace(/\\/g, '/');
  const cls = classifyMusic(bn);
  music.push({
    id: 'mus_' + bn.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    name: bn.replace(/_/g, ' '),
    file: bn + '.mp3',
    audioUrl: '/api/eaw-audio/' + rel,
    mb: Number((fs.statSync(fp).size / 1048576).toFixed(2)),
    faction: cls.faction,
    wave: cls.wave,
    tag: cls.tag,
    defaultSelected: cls.rec,
  });
}

// 3. Voices (96 speakers grouped by faction, ENG/neutral wavs only)
const speechDir = path.join(EAW, 'Audio', 'Speech');
function speechFaction(folder) {
  const f = folder.toLowerCase();
  if (/^(adria|ori_|priest)/.test(f)) return { faction: 'Ori', wave: 2, rec: true };
  if (/^(apollo|artemis|bill_lee|carter|daedalus|emmerson|hammond|harper|jackson|kawalsky|korolev|lorne|marine|mitchell|oneill|paul_davis|prometheus|reynolds|sga|sun_tzu|tauri_|tealc|warren|x303|x304|zelenka)/.test(f)) return { faction: "Tau'ri", wave: 2, rec: true };
  if (/^(oberoth|niam|cetus|atavus|trebal)/.test(f)) return { faction: 'Asurans', wave: 2, rec: true };
  if (/^(atlantis|aurora|helia|janus|melia|moros)/.test(f)) return { faction: 'Anciens', wave: 2, rec: true };
  if (/^(asgard_|thor)/.test(f)) return { faction: 'Asgard', wave: 2, rec: false };
  if (/^(selmak|tokra|aris_boch|bratac|jaffa_rebel)/.test(f)) return { faction: 'PNJ / Mineures', wave: 2, rec: true };
  if (/^(general_wraith|michael|queen|steve|todd|wraith_)/.test(f)) return { faction: 'Wraith', wave: 2, rec: /todd|queen|steve|hive|superhive/.test(f) };
  return { faction: "Goa'uld / Ba'al", wave: 2, rec: /anubis|baal|apophis|sokar|hatak|jaffa/.test(f) };
}

const voices = [];
for (const d of fs.readdirSync(speechDir, { withFileTypes: true }).filter(x => x.isDirectory()).sort((a,b) => a.name.localeCompare(b.name))) {
  const files = walkFiles(path.join(speechDir, d.name))
    .filter(f => /\.wav$/i.test(f) && !/_ger(\b|_|\d|\.)/i.test(path.basename(f)));
  if (!files.length) continue;
  const cls = speechFaction(d.name);
  // Pick up to 6 diverse sample clips (Select, Move, Attack, Spawn, Ability, other)
  const samples = [];
  const used = new Set();
  for (const pat of [/select/i, /attack/i, /move/i, /spawn|ready|build/i, /ability|power|beam|fire/i, /defeat|hurt|die|shield/i]) {
    const hit = files.find(f => pat.test(path.basename(f)) && !used.has(f));
    if (hit) { used.add(hit); samples.push(hit); }
  }
  for (const f of files) {
    if (samples.length >= 6) break;
    if (!used.has(f)) { used.add(f); samples.push(f); }
  }
  voices.push({
    id: 'vox_' + d.name.toLowerCase(),
    speaker: d.name.replace(/_/g, ' '),
    folder: d.name,
    faction: cls.faction,
    wave: cls.wave,
    count: files.length,
    defaultSelected: cls.rec,
    samples: samples.map(f => ({
      label: path.basename(f, path.extname(f)).replace(/_ENG$/i, '').replace(/_/g, ' '),
      url: '/api/eaw-audio/' + path.relative(path.join(EAW, 'Audio'), f).replace(/\\/g, '/'),
    })),
  });
}

// 4. SFX (Supergate/Gates, Weapons, Engines, Shields/Effects, Explosions, GUI)
function findCurrentSfx(sfxBase) {
  const n = sfxBase.toLowerCase();
  const pairs = [
    [/ori_superlaser/, 'l1', 'sgr893_weapon_ori_beam_heavy_muzzle.ogg'],
    [/goauld_heavy_laser/, 'l1', 'sgr893_weapon_goauld_plasma_heavy_muzzle.ogg'],
    [/goauld_staff/, 'l1', 'sgr893_weapon_goauld_plasma_staff_muzzle.ogg'],
    [/wraith_heavy_plasma/, 'l1', 'sgr893_weapon_wraith_plasma_heavy_muzzle.ogg'],
    [/wraith_light_plasma/, 'l1', 'sgr893_weapon_wraith_plasma_light_muzzle.ogg'],
    [/ancient_superlaser/, 'l1', 'sgr893_weapon_ancients_beam_heavy_travel.ogg'],
    [/asgard_plasma_beam/, 'l1', 'sgr893_weapon_asgard_beam_heavy_travel.ogg'],
  ];
  for (const [re, src, fn] of pairs) {
    if (re.test(n)) {
      const fp = path.join(src === 'l1' ? MOD : L2, 'sounds', fn);
      if (fs.existsSync(fp)) return { label: fn.replace('.ogg', ''), url: `/api/cur-audio/${src}/${fn}` };
    }
  }
  return null;
}

function classifySfx(cat, bn) {
  const n = bn.toLowerCase();
  if (/supergate/.test(n)) return { group: 'Superporte & Portes', faction: 'Ori', wave: 1, rec: true };
  if (/stargate|sgu_gate|dhd|zpm|ringtransporter|transportation_rings|asgard_beam|wraith_beam|pjumper_stealth|replicator_convert/.test(n)) return { group: 'Superporte & Portes', faction: "Tau'ri", wave: 1, rec: true };
  if (/shield_/.test(n)) return { group: 'Boucliers & Effets', faction: 'Toutes', wave: 1, rec: true };
  if (cat === 'Engine') {
    const f = /ori/.test(n) ? 'Ori' : /tauri/.test(n) ? "Tau'ri" : /ancient/.test(n) ? 'Anciens' : /asgard/.test(n) ? 'Asgard' : /goauld/.test(n) ? "Goa'uld / Ba'al" : /wraith/.test(n) ? 'Wraith' : 'Toutes';
    return { group: 'Moteurs & Hyperespace', faction: f, wave: 1, rec: true };
  }
  if (cat === 'Explosions') {
    if (/dirt|concrete|grenade|c4/.test(n)) return null; // skip ground-only explosions
    return { group: 'Explosions spatiales', faction: 'Toutes', wave: 1, rec: /aurora|vbig|cruiser_death_1|frigate_death_1|corvette_death_1|figther_death_1|hardpoint_destroyed_1/.test(n) };
  }
  if (cat === 'GUI') return { group: 'Interface & Alertes', faction: 'Toutes', wave: 1, rec: /enemy_fleet_alarm/.test(n) };
  if (cat === 'Weapon') {
    if (/p90|pistol|sniper|shotgun|machinegun|mortar(?!_ion)|rocketlauncher|ronon|ashrak_blade|zat|handblaster|hand_device|tripod|tac_|stunner/.test(n)) return null; // skip ground infantry weapons
    const f = /ori/.test(n) ? 'Ori'
      : /railgun|tauri|daedalus/.test(n) ? "Tau'ri"
      : /asuran|replicator|anti_replicator|ter\b/.test(n) ? 'Asurans'
      : /ancient/.test(n) ? 'Anciens'
      : /asgard|thors_chariot/.test(n) ? 'Asgard'
      : /goauld|anubis|m_cannon|m_staff/.test(n) ? "Goa'uld / Ba'al"
      : /wraith/.test(n) ? 'Wraith'
      : 'PNJ / Mineures';
    const rec = /railgun|tauri_missile|tauri_ag3|tauri_b302|daedalus|ori_|asuran_|replicator_|anti_replicator|ancient_drone|ancient_jumper|ancient_superlaser|ancient_anti_ship|asgard_|wraith_cull|wraith_artillery|wraith_dart|wraith_torpedo|anubis_flash|goauld_orbital|aschen_|traveler_|grace_/.test(n);
    return { group: 'Armes spatiales', faction: f, wave: 1, rec };
  }
  if (/engine_boost|thors_chariot|replicator_walk|replicator_die|missile_death/.test(n)) {
    return { group: 'Boucliers & Effets', faction: 'Toutes', wave: 1, rec: true };
  }
  return null;
}

const sfx = [];
for (const sub of ['Effects', 'Weapon', 'Engine', 'Explosions', 'GUI']) {
  const dir = path.join(EAW, 'Audio', sub);
  if (!fs.existsSync(dir)) continue;
  for (const fp of walkFiles(dir).filter(f => /\.wav$/i.test(f)).sort()) {
    const bn = path.basename(fp, path.extname(fp));
    const cls = classifySfx(sub, bn);
    if (!cls) continue;
    const rel = path.relative(path.join(EAW, 'Audio'), fp).replace(/\\/g, '/');
    sfx.push({
      id: 'sfx_' + sub.toLowerCase() + '_' + bn.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
      name: bn.replace(/_/g, ' '),
      file: bn + '.wav',
      folder: sub,
      group: cls.group,
      faction: cls.faction,
      wave: cls.wave,
      kb: Math.round(fs.statSync(fp).size / 1024),
      audioUrl: '/api/eaw-audio/' + rel,
      currentSfx: findCurrentSfx(bn),
      defaultSelected: cls.rec,
    });
  }
}

// 5. Space Skydomes & Supergate textures (converted from DDS to PNG via Blender)
const texDir = path.join(EAW, 'Art', 'Textures');
const skydomes = [];
for (const fn of fs.readdirSync(texDir).sort()) {
  if (/^Map_Space_Skydome_.*\.dds$/i.test(fn) || /^Map_Planet_SuperGate_.*Diffuse\.dds$/i.test(fn)) {
    const isGate = /SuperGate/i.test(fn);
    const stem = path.basename(fn, path.extname(fn));
    const outPng = `tex_${stem}.png`;
    renderJobs.textures.push({
      dds: path.join(texDir, fn),
      out: path.join(OUT_DIR, 'renders', outPng),
      max_w: 640,
    });
    skydomes.push({
      id: 'tex_' + stem.toLowerCase(),
      name: stem.replace(/^Map_Space_Skydome_/, '').replace(/^Map_Planet_SuperGate_/, 'Superporte : ').replace(/_/g, ' '),
      file: fn,
      kind: isGate ? 'Texture Superporte' : 'Skydome spatial',
      wave: isGate ? 3 : 4,
      imgUrl: `/renders/${outPng}`,
      defaultSelected: isGate,
    });
  }
}

fs.mkdirSync(path.join(OUT_DIR, 'renders'), { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'catalog.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  counts: { models: models.length, music: music.length, voices: voices.length, sfx: sfx.length, skydomes: skydomes.length },
  models,
  music,
  voices,
  sfx,
  skydomes,
}, null, 2), 'utf8');

fs.writeFileSync(path.join(OUT_DIR, 'render_jobs.json'), JSON.stringify(renderJobs, null, 2), 'utf8');
console.log('Catalog generated:', { models: models.length, music: music.length, voices: voices.length, sfx: sfx.length, skydomes: skydomes.length });
console.log('Render jobs:', { models: renderJobs.models.length, textures: renderJobs.textures.length });
