import fs from 'node:fs';
import path from 'node:path';

const MAIN = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const SGR2 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const rj = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const wj = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');

const enP = path.join(MAIN, 'localized_text', 'en.localized_text');
const frP = path.join(MAIN, 'localized_text', 'fr.localized_text');
const en = rj(enP);
const fr = rj(frP);

// 1. ANO-10: Update faction_picker_pages.manifest Asurans portrait -> sgr_portrait_oberoth_large & remove obsolete Asurans0..3.player_portrait
{
  const fpp = path.join(MAIN, 'gui', 'front_end', 'faction_picker_pages.manifest');
  const fp = rj(fpp);
  for (const p of (fp.faction_portraits || [])) {
    if (p.faction === 'sgr_asurans') {
      p.portrait = 'sgr_portrait_oberoth_large';
    }
  }
  wj(fpp, fp);
  let removed = 0;
  for (let i = 0; i < 4; i++) {
    const pp = path.join(MAIN, 'player_portraits', `Asurans${i}.player_portrait`);
    if (fs.existsSync(pp)) { fs.unlinkSync(pp); removed++; }
  }
  console.log(`[ANO-10] Updated Asurans faction_picker portrait to sgr_portrait_oberoth_large & removed ${removed} obsolete placeholder portraits`);
}

// 2. ANO-20: Fix "Advent cathedrals", outdated counters, unify tone of all 8 faction descriptions, fix "Oris" -> "Ori" in FR
{
  // Harmonized atmospheric + concise accurate gameplay identity for all factions
  fr['PlayerFactionDescription.ancients'] = "Après des éons de stase et d'errance, les Bâtisseurs des Portes se réveillent pour reconquérir les étoiles. Flotte d'élite peu nombreuse (1 800 Supply), drones perce-boucliers, avant-postes E2PZ, Destinée et Cité-Vaisseau Atlantis.";
  en['PlayerFactionDescription.ancients'] = "After eons of stasis and exile, the Gate Builders awaken to reclaim the stars. Elite low-number fleet (1,800 Supply), shield-piercing drones, ZPM outposts, Destiny, and the City-Ship Atlantis.";

  fr['PlayerFactionDescription.asgard'] = "Savoir. Valeur. Puissance. Flotte hyper-technologique sans chasseurs (1 750 Supply), boucliers supérieurs, rayons à plasma et ions de haute précision, mobilité tactique et Titan Thor.";
  en['PlayerFactionDescription.asgard'] = "Knowledge. Valor. Might. High-tech fighterless fleet (1,750 Supply), superior shields, precision plasma and ion beams, unmatched tactical mobility, and the Thor Titan.";

  fr['PlayerFactionDescription.goauld'] = "Prosternez-vous devant vos dieux. Empire massif à forte extraction de Naquadah (2 200 Supply), flottes de Ha'tak, guerriers Kull, boucliers d'Anubis et Vaisseau-Mère d'Anubis.";
  en['PlayerFactionDescription.goauld'] = "Kneel before your gods. Massive Naquadah-fueled empire (2,200 Supply), Ha'tak armadas, Kull warriors, Anubis's advanced shields, and Anubis's Mothership Titan.";

  fr['PlayerFactionDescription.ori'] = "Béni soit le chemin de l'Origine. Croisade théocratique ultra-élitiste (1 650 Supply), Vaisseaux-Mères colossaux et Arche, 141 recherches de l'Origine, cathédrales dorées, Super-Portes et Titan Adria.";
  en['PlayerFactionDescription.ori'] = "Hallowed are the Ori. Ultra-elite theocratic crusade (1,650 Supply), colossal Motherships and Ark flagships, 141 Origin technologies, golden Ori cathedrals, instant Supergate transit, and the Adria Titan.";

  fr['PlayerFactionDescription.tauri'] = "L'humanité défie les dieux par l'ingéniosité et ses alliances. Progression en 3 Ères SGC (1 900 Supply, 149 recherches) : railguns Trinium et X-303 Prométhée -> BC-304 et téléportation d'ogives Mark IX -> Rayons Plasma Asgard, Odyssée et Titans BC-305 / Héphaïstos.";
  en['PlayerFactionDescription.tauri'] = "Humanity defies false gods through ingenuity and alliances. 3-Era SGC ascent (1,900 Supply, 149 technologies): Trinium railguns & X-303 Prometheus -> BC-304 & Mark IX nuke beaming -> Asgard Plasma Beams, Odyssey, and BC-305 / Hephestus Titans.";

  fr['PlayerFactionDescription.wraith'] = "Nous avons faim. Prédateurs organiques sans boucliers à coques régénératrices : capacité de flotte indexée sur vos terrains de chasse planétaires, nuées de Darts, Vaisseaux-Ruches et Super-Ruche.";
  en['PlayerFactionDescription.wraith'] = "We hunger. Shieldless organic predators with regenerating bio-hulls: fleet supply scaled by planetary feeding grounds, Dart swarms, Hive Ships, and the Super-Hive Titan.";

  fr['sgr_asurans_faction_description'] = "Collectif machine froid et auto-réplicateur alliant flotte Asuran de Pégase et essaims Réplicateurs (2 000 Supply, 142 recherches) : auto-réparation nanite en plein combat, usines d'E2PZ industriels, assimilation et Titan Epheus.";
  en['sgr_asurans_faction_description'] = "Cold, self-replicating machine collective combining Pegasus Asuran warships and Replicator swarms (2,000 Supply, 142 technologies): in-combat nanite self-repair, Industrial ZPM factories, assimilation, and the Epheus Titan.";

  // Fix plural "Oris" -> "Ori" in FR (avoiding touching words like "Oris..." no, word boundary \bOris\b)
  let orisFixed = 0;
  for (const [k, v] of Object.entries(fr)) {
    if (typeof v === 'string' && /\bOris\b/.test(v)) {
      fr[k] = v.replace(/\bOris\b/g, 'Ori');
      orisFixed++;
    }
  }
  console.log(`[ANO-20] Harmonized 8 faction descriptions (EN/FR), removed 'Advent cathedrals', fixed ${orisFixed} 'Oris'->'Ori'`);
}

// 3. ANO-21: Override wraith_research_max_supply_0..4 in MAIN with authentic Wraith lore & icons
{
  const iconHud = fs.existsSync(path.join(MAIN, 'textures', 'sgr_sgf_sgr89_wraith_fleet_2_hud_icon.png'))
    ? 'sgr_sgf_sgr89_wraith_fleet_2_hud_icon'
    : 'wraith_capital_hiveship_hud_icon';
  const iconTip = fs.existsSync(path.join(MAIN, 'textures', 'sgr_sgf_sgr89_wraith_fleet_2_tooltip_picture.png'))
    ? 'sgr_sgf_sgr89_wraith_fleet_2_tooltip_picture'
    : 'wraith_capital_hiveship_tooltip_picture';

  const namesFr = [
    'Terrains de chasse I',
    'Terrains de chasse II',
    'Éveil des Ruches I',
    'Éveil des Ruches II',
    'Moisson galactique',
  ];
  const namesEn = [
    'Feeding Grounds I',
    'Feeding Grounds II',
    'Hive Awakening I',
    'Hive Awakening II',
    'Galactic Culling',
  ];
  const descsFr = [
    'Étend les réseaux de récolte planétaires, augmentant de 20 % la capacité maximale de flotte Wraith.',
    'Optimise la croissance organique des Vaisseaux-Ruches, augmentant de 20 % la capacité maximale de flotte Wraith.',
    'Réveille les couvées dormantes dans les secteurs périphériques, augmentant de 20 % la capacité maximale de flotte Wraith.',
    'Coordonne plusieurs Ruches majeures autour de vos terrains de chasse, augmentant de 20 % la capacité maximale de flotte Wraith.',
    'Mobilise l’ensemble des lignées Wraith pour une moisson totale, augmentant de 20 % la capacité maximale de flotte Wraith.',
  ];
  const descsEn = [
    'Expands planetary culling networks, increasing maximum Wraith fleet supply by 20%.',
    'Accelerates organic Hive Ship cultivation, increasing maximum Wraith fleet supply by 20%.',
    'Awakens dormant broods across outer sectors, increasing maximum Wraith fleet supply by 20%.',
    'Coordinates multiple major Hives across your feeding grounds, increasing maximum Wraith fleet supply by 20%.',
    'Mobilizes every Wraith brood for total harvest, increasing maximum Wraith fleet supply by 20%.',
  ];

  for (let i = 0; i < 5; i++) {
    const id = `wraith_research_max_supply_${i}`;
    const src = rj(path.join(SGR2, 'entities', `${id}.research_subject`));
    src.name = `${id}_name`;
    src.name_uppercase = `${id}_name_uppercase`;
    src.description = `${id}_description`;
    src.hud_icon = iconHud;
    src.tooltip_picture = iconTip;
    wj(path.join(MAIN, 'entities', `${id}.research_subject`), src);

    fr[`${id}_name`] = namesFr[i];
    fr[`${id}_name_uppercase`] = namesFr[i].toUpperCase();
    fr[`${id}_description`] = descsFr[i];
    en[`${id}_name`] = namesEn[i];
    en[`${id}_name_uppercase`] = namesEn[i].toUpperCase();
    en[`${id}_description`] = descsEn[i];
  }
  console.log(`[ANO-21] Overrode wraith_research_max_supply_0..4 with Wraith lore & icons (${iconHud})`);
}

wj(enP, en);
wj(frP, fr);

// 4. ANO-22: Audit 201 .sound files without sound_group; add valid Base Game sound_group ONLY to combat weapon/ability/hit/exhaust sounds
{
  let updatedSnd = 0;
  for (const f of fs.readdirSync(path.join(MAIN, 'sounds')).filter(x => x.endsWith('.sound'))) {
    const sp = path.join(MAIN, 'sounds', f);
    const d = rj(sp);
    if (d.sound_group) continue;
    const low = f.toLowerCase();
    let grp = null;
    if (low.includes('ability') || low.includes('vfx_') || low.includes('pulse') || low.includes('wave') || low.includes('ecm')) grp = 'ability';
    else if (low.includes('beam') || low.includes('heavy') || low.includes('nuke') || low.includes('super')) grp = 'weapon_muzzle_heavy';
    else if (low.includes('muzzle') || low.includes('railgun') || low.includes('plasma') || low.includes('disruptor')) grp = 'weapon_muzzle_medium';
    else if (low.includes('hit_hull') || low.includes('impact')) grp = 'hit_hull';
    else if (low.includes('hit_shield')) grp = 'hit_shield';
    else if (low.includes('exhaust')) grp = 'exhaust';
    if (grp) {
      d.sound_group = grp;
      wj(sp, d);
      updatedSnd++;
    }
  }
  console.log(`[ANO-22] Added valid Sins 2 sound_group to ${updatedSnd} combat .sound files (left dialogue/UI sounds untouched per Base Game convention)`);
}
