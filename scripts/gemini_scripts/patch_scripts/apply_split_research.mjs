import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const SGR2 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const wj = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');

function getRes(id) {
  for (const r of [MAIN, SGR2]) {
    const p = path.join(r, 'entities', `${id}.research_subject`);
    if (fs.existsSync(p)) return rj(p);
  }
  return null;
}

const enP = path.join(MAIN, 'localized_text', 'en.localized_text');
const frP = path.join(MAIN, 'localized_text', 'fr.localized_text');
const en = rj(enP);
const fr = rj(frP);

const manP = path.join(MAIN, 'entities', 'research_subject.entity_manifest');
const man = rj(manP);

const SPLITS = [
  {
    origId: 'ancients_research_citadel_defense',
    newId: 'ancients_research_upgrade_citadel_defense',
    player: 'sgr_ancients',
    origNameFr: 'Déblocage : Croiseur d’Escorte Citadelle',
    origDescFr: 'Débloque la construction du Croiseur d’Escorte Citadelle des Anciens.',
    origNameEn: 'Unlock: Citadel Escort Cruiser',
    origDescEn: 'Unlocks construction of the Ancient Citadel Escort Cruiser.',
    newNameFr: 'Doctrine de Défense de la Citadelle',
    newDescFr: 'Renforce de 25 % les boucliers des structures et bases stellaires et augmente de 12 % les dégâts des drones.',
    newNameEn: 'Citadel Defense Doctrine',
    newDescEn: 'Increases starbase and structure shields by 25% and boosts drone damage by 12%.',
  },
  {
    origId: 'ancients_research_unlock_destiny',
    newId: 'ancients_research_upgrade_destiny_ftl',
    player: 'sgr_ancients',
    origNameFr: 'Déblocage : Vaisseau « Le Destinée »',
    origDescFr: 'Débloque la construction du vaisseau explorateur ancien « Le Destinée ».',
    origNameEn: 'Unlock: Destiny Explorer',
    origDescEn: 'Unlocks construction of the Ancient explorer vessel Destiny.',
    newNameFr: 'Propulsion VSL du Destinée',
    newDescFr: 'Augmente de 12 % la vitesse hyperspatiale de toute la flotte et réduit de 10 % le temps de charge des sauts.',
    newNameEn: 'Destiny FTL Propulsion',
    newDescEn: 'Increases fleet hyperspace speed by 12% and reduces hyperspace charge time by 10%.',
  },
  {
    origId: 'ancients_research_unlock_ship_orion',
    newId: 'ancients_research_upgrade_orion_hangars',
    player: 'sgr_ancients',
    origNameFr: 'Déblocage : Cuirassé Classe Orion',
    origDescFr: 'Débloque la construction du cuirassé lourd Classe Orion des Anciens.',
    origNameEn: 'Unlock: Orion-Class Warship',
    origDescEn: 'Unlocks construction of the Ancient Orion-class heavy warship.',
    newNameFr: 'Baies de Lancement de Classe Orion',
    newDescFr: 'Réduit de 20 % le temps de construction des escadrilles dans tous les hangars de la flotte.',
    newNameEn: 'Orion-Class Launch Bays',
    newDescEn: 'Reduces strikecraft build time by 20% across all fleet hangars.',
  },
  {
    origId: 'asgard_research_vanir_raid_doctrine',
    newId: 'asgard_research_upgrade_vanir_raid_doctrine',
    player: 'sgr_asgard',
    origNameFr: 'Déblocage : Croiseur Pillard Vanir',
    origDescFr: 'Débloque la construction du Croiseur Pillard Vanir rapide.',
    origNameEn: 'Unlock: Vanir Raider Cruiser',
    origDescEn: 'Unlocks construction of the fast Vanir Raider Cruiser.',
    newNameFr: 'Doctrine Tactique de Raid Vanir',
    newDescFr: 'Réduit de 10 % le temps de recharge des capacités et augmente de 10 % la vitesse des frégates et croiseurs Asgard.',
    newNameEn: 'Vanir Raid Tactics',
    newDescEn: 'Reduces ability cooldowns by 10% and increases linear speed by 10% for Asgard frigates and cruisers.',
  },
  {
    origId: 'asurans_research_gate_satellite',
    newId: 'asurans_research_upgrade_gate_satellite_beams',
    player: 'sgr_asurans',
    origNameFr: 'Déblocage : Satellite Porte Spatiale',
    origDescFr: 'Débloque la construction des Satellites Portes Spatiales à faisceau concentré.',
    origNameEn: 'Unlock: Gate Beam Satellite',
    origDescEn: 'Unlocks construction of Asuran Gate Beam Satellites.',
    newNameFr: 'Focalisation des Faisceaux de Porte',
    newDescFr: 'Augmente de 14 % les dégâts de toutes les armes à faisceau de la flotte asurane.',
    newNameEn: 'Gate Beam Focusing',
    newDescEn: 'Increases damage of all Asuran beam weapons by 14%.',
  },
  {
    origId: 'ori_research_fighters_ori',
    newId: 'ori_research_upgrade_fighters_ori',
    player: 'sgr_ori',
    origNameFr: 'Déblocage : Croiseur Croisé & Hangars Ori',
    origDescFr: 'Débloque la construction du Croiseur Porte-Chasseurs Croisé et des Plateformes Hangars Ori.',
    origNameEn: 'Unlock: Crusader Carrier & Ori Hangars',
    origDescEn: 'Unlocks construction of the Ori Crusader Carrier Cruiser and Orbital Hangar Defense.',
    newNameFr: 'Escadrons Sanctifiés de l’Origine',
    newDescFr: 'Réduit de 22 % le temps de production des chasseurs/bombardiers et augmente de 15 % les dégâts des armes à impulsions et PD.',
    newNameEn: 'Sanctified Origin Squadrons',
    newDescEn: 'Reduces strikecraft build time by 22% and increases pulse and point-defense weapon damage by 15%.',
  },
  {
    origId: 'ori_research_unlock_supergate',
    newId: 'ori_research_upgrade_supergate_transit',
    player: 'sgr_ori',
    origNameFr: 'Déblocage : Super-Porte Ori',
    origDescFr: 'Débloque la construction des Super-Portes orbitales permettant le transit instantané de la Croisade.',
    origNameEn: 'Unlock: Ori Supergate',
    origDescEn: 'Unlocks construction of orbital Ori Supergates for instant fleet transit.',
    newNameFr: 'Harmonisation Subspatiale des Super-Portes',
    newDescFr: 'Augmente de 20 % la vitesse hyperspatiale de la flotte et réduit de 15 % le temps de charge des sauts.',
    newNameEn: 'Supergate Subspace Harmonization',
    newDescEn: 'Increases fleet hyperspace speed by 20% and reduces hyperspace charge time by 15%.',
  },
  {
    origId: 'tauri_research_era1_trinium_railguns',
    newId: 'tauri_research_upgrade_era1_trinium_railguns',
    player: 'sgr_tauri',
    origNameFr: 'Ère 1 : Déblocage Cerberus & F-303 Railgun',
    origDescFr: 'Débloque la construction du Porte-F-302 Cerberus et de la Frégate d’Escorte F-303 Railgun.',
    origNameEn: 'Era 1: Unlock Cerberus & F-303 Railgun',
    origDescEn: 'Unlocks construction of the Cerberus Carrier Cruiser and F-303 Railgun Escort Frigate.',
    newNameFr: 'Ère 1 : Blindages Trinium & Railguns Renforcés',
    newDescFr: 'Augmente de 15 % le blindage des vaisseaux Tau’ri et de 20 % les dégâts des canons électromagnétiques et autocanons.',
    newNameEn: 'Era 1: Trinium Armor & Upgraded Railguns',
    newDescEn: 'Increases Tau’ri ship armor by 15% and boosts railgun/autocannon damage by 20%.',
  },
  {
    origId: 'tauri_research_era2_bc304_program',
    newId: 'tauri_research_upgrade_era2_asgard_hyperdrive',
    player: 'sgr_tauri',
    origNameFr: 'Ère 2 : Déblocage Classe BC-304',
    origDescFr: 'Débloque la construction en série des croiseurs de bataille de classe BC-304.',
    origNameEn: 'Era 2: Unlock BC-304 Class',
    origDescEn: 'Unlocks serial construction of BC-304 class battlecruisers.',
    newNameFr: 'Ère 2 : Hyperpropulsion Asgard Intergalactique',
    newDescFr: 'Augmente de 25 % la vitesse hyperspatiale de l’ensemble de la flotte Tau’ri.',
    newNameEn: 'Era 2: Intergalactic Asgard Hyperdrive',
    newDescEn: 'Increases hyperspace speed of all Tau’ri ships by 25%.',
  },
  {
    origId: 'wraith_research_intergalactic_hunt',
    newId: 'wraith_research_upgrade_intergalactic_hunt',
    player: 'sgr_wraith',
    origNameFr: 'Déblocage : Croiseur Lourd E2PZ',
    origDescFr: 'Débloque la construction du Croiseur Lourd Wraith alimenté par E2PZ.',
    origNameEn: 'Unlock: ZPM Heavy Cruiser',
    origDescEn: 'Unlocks construction of the ZPM-powered Wraith Heavy Cruiser.',
    newNameFr: 'Chasse Intergalactique (Hyperespace E2PZ)',
    newDescFr: 'Augmente de 35 % la vitesse hyperspatiale et réduit de 20 % le temps de charge des sauts Wraith.',
    newNameEn: 'Intergalactic Hunt (ZPM Hyperdrive)',
    newDescEn: 'Increases Wraith hyperspace speed by 35% and reduces hyperspace charge time by 20%.',
  },
  {
    origId: 'wraith_research_kamikaze_swarms',
    newId: 'wraith_research_upgrade_kamikaze_swarms',
    player: 'sgr_wraith',
    origNameFr: 'Déblocage : Vaisseau-Ruche Kamikaze',
    origDescFr: 'Débloque la construction du Vaisseau-Ruche d’Assaut Kamikaze.',
    origNameEn: 'Unlock: Kamikaze Hive Ship',
    origDescEn: 'Unlocks construction of the Kamikaze Assault Hive Ship.',
    newNameFr: 'Couvées d’Essaims de Darts',
    newDescFr: 'Réduit de 15 % le temps de reconstitution des escadrilles de Darts dans tous les hangars Wraith.',
    newNameEn: 'Dart Swarm Broods',
    newDescEn: 'Reduces Wraith Dart squadron build time by 15% across all carriers.',
  },
];

// Helper: find an unoccupied [x, y] coordinate in the same (domain, field) and same tier column-band!
function findFreeCoord(pl, domain, field, origCoord) {
  const occupied = new Set();
  for (const rid of (pl.research?.research_subjects || [])) {
    const r = getRes(rid);
    if (r && r.domain === domain && r.field === field && Array.isArray(r.field_coord)) {
      occupied.add(`${r.field_coord[0]},${r.field_coord[1]}`);
    }
  }
  const [ox, oy] = origCoord;
  // Prefer adjacent row in same column or next column within same tier (2 columns per tier: T0=[0,1], T1=[2,3], T2=[4,5], T3=[6,7], T4=[8,9])
  const tierColStart = Math.floor(ox / 2) * 2;
  const candidateXs = [ox, ox === tierColStart ? tierColStart + 1 : tierColStart];
  const candidateYs = [oy + 1, oy - 1, oy + 2, oy - 2, 0, 1, 2, 3, 4, 5, 6, 7];
  for (const cx of candidateXs) {
    for (const cy of candidateYs) {
      if (cy < 0) continue;
      if (!occupied.has(`${cx},${cy}`)) return [cx, cy];
    }
  }
  // Fallback: scan further rows
  for (let cy = 0; cy < 15; cy++) {
    for (const cx of candidateXs) {
      if (!occupied.has(`${cx},${cy}`)) return [cx, cy];
    }
  }
  throw new Error(`No free coord in ${domain}/${field} near [${ox},${oy}]`);
}

for (const sp of SPLITS) {
  const origPath = path.join(MAIN, 'entities', `${sp.origId}.research_subject`);
  const orig = rj(origPath);
  const plPath = path.join(MAIN, 'entities', `${sp.player}.player`);
  const pl = rj(plPath);

  // Build new pure upgrade research_subject
  const newCoord = findFreeCoord(pl, orig.domain, orig.field, orig.field_coord);
  const upg = {
    version: 0,
    domain: orig.domain,
    tier: orig.tier,
    field: orig.field,
    field_coord: newCoord,
    research_time: Math.max(45, Math.round((orig.research_time || 90) * 0.85)),
    price: orig.price ? {
      credits: Math.round((orig.price.credits || 0) * 0.85),
      metal: Math.round((orig.price.metal || 0) * 0.85),
      crystal: Math.round((orig.price.crystal || 0) * 0.85),
    } : { credits: 800, metal: 175, crystal: 175 },
    prerequisites: [[sp.origId]],
    name: `${sp.newId}_name`,
    name_uppercase: `${sp.newId}_name_uppercase`,
    description: `${sp.newId}_description`,
    hud_icon: orig.hud_icon,
    tooltip_picture: orig.tooltip_picture,
  };
  if (orig.unit_modifiers) upg.unit_modifiers = orig.unit_modifiers;
  if (orig.weapon_modifiers) upg.weapon_modifiers = orig.weapon_modifiers;
  if (orig.empire_modifiers) upg.empire_modifiers = orig.empire_modifiers;
  if (orig.player_modifiers) upg.player_modifiers = orig.player_modifiers;

  // Strip combat/fleet upgrades from original unlock tech -> pure unit/structure unlock!
  delete orig.unit_modifiers;
  delete orig.weapon_modifiers;
  delete orig.empire_modifiers;
  delete orig.player_modifiers;
  wj(origPath, orig);
  wj(path.join(MAIN, 'entities', `${sp.newId}.research_subject`), upg);

  // Register in manifest & player research_subjects
  if (!man.ids.includes(sp.newId)) man.ids.push(sp.newId);
  if (!pl.research.research_subjects.includes(sp.newId)) {
    pl.research.research_subjects.push(sp.newId);
  }
  wj(plPath, pl);

  // Localization EN & FR (update original unlock + add new upgrade!)
  fr[orig.name] = sp.origNameFr;
  if (orig.name_uppercase) fr[orig.name_uppercase] = sp.origNameFr.toUpperCase();
  fr[orig.description] = sp.origDescFr;
  en[orig.name] = sp.origNameEn;
  if (orig.name_uppercase) en[orig.name_uppercase] = sp.origNameEn.toUpperCase();
  en[orig.description] = sp.origDescEn;

  fr[`${sp.newId}_name`] = sp.newNameFr;
  fr[`${sp.newId}_name_uppercase`] = sp.newNameFr.toUpperCase();
  fr[`${sp.newId}_description`] = sp.newDescFr;
  en[`${sp.newId}_name`] = sp.newNameEn;
  en[`${sp.newId}_name_uppercase`] = sp.newNameEn.toUpperCase();
  en[`${sp.newId}_description`] = sp.newDescEn;

  console.log(`[SPLIT] ${sp.origId} @[${orig.field_coord}] (unlock)  +  ${sp.newId} @[${newCoord}] (upgrade) [${sp.player}]`);
}

wj(manP, man);
wj(enP, en);
wj(frP, fr);
console.log(`[DONE] Dissociated ${SPLITS.length} hybrid unlock+upgrade research subjects cleanly`);
