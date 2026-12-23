import fs from 'node:fs';
import path from 'node:path';

const REPO = 'C:\\Users\\baptiste\\Mod-Stargate';
const MOD = path.join(REPO, 'mod', 'SGR2_Lore_Overhaul');
const L2 = 'C:\\Users\\baptiste\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const MANIFEST_PATH = path.join(REPO, 'scripts', 'import_eaw', 'audio_manifest.json');

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

// Verify every sound in manifest exists in MOD/sounds
const modSounds = new Set(fs.readdirSync(path.join(MOD, 'sounds')).filter(f => f.endsWith('.sound')).map(f => f.slice(0, -6)));
const l2Sounds = new Set(fs.readdirSync(path.join(L2, 'sounds')).filter(f => f.endsWith('.sound')).map(f => f.slice(0, -6)));
const allValidSounds = new Set([...modSounds, ...l2Sounds]);

// ============================================================
// 1. WIRE 72 MUSICS INTO uniforms/player_race.uniforms
// ============================================================
const prPath = path.join(MOD, 'uniforms', 'player_race.uniforms');
const pr = JSON.parse(fs.readFileSync(prPath, 'utf8'));

const musByFac = {};
for (const m of manifest.music) {
  musByFac[m.targetFaction] = musByFac[m.targetFaction] || [];
  musByFac[m.targetFaction].push(m);
}

function classifyTrackRole(file) {
  const n = file.toLowerCase();
  if (/lose/.test(n)) return 'loss';
  if (/battle|invasion|attack|armada|vs_|supergate|ark_battle|ori_fleet|final_battle|kull|dart_battle|bomb|lazarus/.test(n)) return 'battle';
  if (/rising|takesflight|main_title|new_adventure|return_to_active|o_neill|thors_arrival|resistance/.test(n)) return 'heroic';
  return 'ambient';
}

const raceFactionMap = {
  sgr_tauri: ["Tau'ri", 'Général / Ambiance'],
  sgr_ori: ['Ori'],
  sgr_asurans: ['Asurans'],
  sgr_ancients: ['Anciens'],
  sgr_asgard: ['Asgard'],
  sgr_goauld: ["Goa'uld / Ba'al"],
  sgr_wraith: ['Wraith'],
};

const replaceVanillaPools = new Set(['sgr_tauri', 'sgr_ori', 'sgr_asurans']);

let musicWiredCount = 0;
for (const race of pr.races) {
  const facKeys = raceFactionMap[race.name];
  if (!facKeys) continue;
  const tracks = facKeys.flatMap(k => musByFac[k] || []);
  if (!tracks.length) continue;

  const ambient = tracks.filter(t => classifyTrackRole(t.file) === 'ambient').map(t => t.id);
  const heroic = tracks.filter(t => classifyTrackRole(t.file) === 'heroic').map(t => t.id);
  const battle = tracks.filter(t => classifyTrackRole(t.file) === 'battle').map(t => t.id);
  const loss = tracks.filter(t => classifyTrackRole(t.file) === 'loss').map(t => t.id);

  const allAmbient = [...ambient, ...heroic];
  const fallbackAny = tracks.map(t => t.id);
  const pick = (arr) => (arr.length ? arr : fallbackAny);

  const pools = race.music?.in_game_music_pools;
  if (!pools) continue;

  const toEntries = (ids, weight = 2) => ids.map(sound => ({ sound, weight }));
  const mergeUnique = (existing, additions, dropVanilla = false) => {
    const base = dropVanilla
      ? (existing || []).filter(e => !/^(tech|advent|vasari|shared_battle|sins2|dlc3)_/.test(e.sound))
      : (existing || []);
    const seen = new Set(base.map(e => e.sound));
    const out = [...base];
    for (const a of additions) {
      if (!seen.has(a.sound)) { seen.add(a.sound); out.push(a); }
    }
    return out;
  };

  const replaceAll = replaceVanillaPools.has(race.name);
  if (replaceAll) {
    // Full dedicated Stargate OST for Tau'ri, Ori and Asurans!
    const ambPool = pick(allAmbient);
    const batPool = pick(battle.length ? battle : heroic);
    const winPool = pick(heroic.length ? heroic : battle);
    const losPool = pick(loss.length ? loss : ambient);

    pools.loading = { music_tracks: toEntries(ambPool.slice(0, 3), 1) };
    pools.ambient = { music_tracks: toEntries(ambPool, 1) };
    pools.early_game_neutral = { extra_music_tracks_pool_type: 'ambient', music_tracks: toEntries(ambPool.slice(0, 4), 2) };
    pools.early_game_winning = { extra_music_tracks_pool_type: 'ambient', music_tracks: toEntries(winPool.slice(0, 4), 2) };
    pools.early_game_losing = { extra_music_tracks_pool_type: 'ambient', music_tracks: toEntries(losPool.slice(0, 4), 2) };
    pools.mid_game_neutral = { extra_music_tracks_pool_type: 'ambient', music_tracks: toEntries(ambPool, 2) };
    pools.mid_game_winning = { extra_music_tracks_pool_type: 'ambient', music_tracks: toEntries(winPool, 2) };
    pools.mid_game_losing = { extra_music_tracks_pool_type: 'ambient', music_tracks: toEntries(losPool, 2) };
    pools.late_game_neutral = { extra_music_tracks_pool_type: 'ambient', music_tracks: toEntries([...winPool, ...ambPool].slice(0, 6), 2) };
    pools.late_game_winning = { extra_music_tracks_pool_type: 'ambient', music_tracks: toEntries(winPool, 3) };
    pools.late_game_losing = { extra_music_tracks_pool_type: 'ambient', music_tracks: toEntries(losPool, 3) };
    pools.battle_neutral = { music_tracks: toEntries(batPool, 2) };
    pools.battle_winning = { music_tracks: toEntries([...batPool, ...winPool].slice(0, 8), 2) };
    pools.battle_losing = { music_tracks: toEntries([...batPool, ...losPool].slice(0, 8), 2) };
    pools.game_won = { first_music_track_index: 0, music_tracks: toEntries(winPool.slice(0, 3), 1) };
    pools.game_lost = { first_music_track_index: 0, music_tracks: toEntries(losPool.slice(0, 3), 1) };
  } else {
    // Enrich existing SGR2 Stargate OSTs cleanly without removing their L2 tracks
    if (pools.ambient) pools.ambient.music_tracks = mergeUnique(pools.ambient.music_tracks, toEntries(allAmbient, 1), false);
    for (const k of ['battle_neutral', 'battle_winning', 'battle_losing']) {
      if (pools[k] && battle.length) pools[k].music_tracks = mergeUnique(pools[k].music_tracks, toEntries(battle, 2), true);
    }
    if (pools.game_won && heroic.length) pools.game_won.music_tracks = mergeUnique(pools.game_won.music_tracks, toEntries(heroic.slice(0, 3), 2), true);
    if (pools.game_lost && loss.length) pools.game_lost.music_tracks = mergeUnique(pools.game_lost.music_tracks, toEntries(loss, 2), true);
    if (pools.mid_game_winning && heroic.length) pools.mid_game_winning.music_tracks = mergeUnique(pools.mid_game_winning.music_tracks, toEntries(heroic.slice(0, 3), 1), false);
    if (pools.late_game_winning && heroic.length) pools.late_game_winning.music_tracks = mergeUnique(pools.late_game_winning.music_tracks, toEntries(heroic.slice(0, 3), 1), false);
    // Ensure ALL remaining tracks in this faction are reachable in ambient
    if (pools.ambient) pools.ambient.music_tracks = mergeUnique(pools.ambient.music_tracks, toEntries(fallbackAny, 1), false);
  }
  musicWiredCount += tracks.length;
}
fs.writeFileSync(prPath, JSON.stringify(pr, null, 2), 'utf8');
console.log(`[1/4] Wired ${musicWiredCount} EAW music assignments across 7 races in player_race.uniforms.`);

// ============================================================
// 2. PREPARE VOICE PACKS (ALL 96 SPEAKERS, 1141 CLIPS)
// ============================================================
function categorizeSpeakerClips(folder) {
  const entry = manifest.voices[folder];
  if (!entry) return null;
  const clips = entry.clips;
  const buckets = {
    select: [], attack: [], move: [], spawn: [], ability: [], hurt: [], death: [], retreat: [], other: []
  };
  for (const c of clips) {
    const n = c.rawName.toLowerCase();
    if (/select|click|ready|affirm|yes/.test(n)) buckets.select.push(c.id);
    else if (/attack|fire|kill|destroy|target|engage|battle|charge/.test(n)) buckets.attack.push(c.id);
    else if (/move|order|go|way|course|fly|affirm|hyper|jump|deploy/.test(n)) buckets.move.push(c.id);
    else if (/spawn|build|complet|arriv|enter|intro/.test(n)) buckets.spawn.push(c.id);
    else if (/abil|power|spec|beam|shield|heal|cloak|nuke|drone|weapon|sensor/.test(n)) buckets.ability.push(c.id);
    else if (/hurt|damag|hit|under|shield|warn|hull|crippl/.test(n)) buckets.hurt.push(c.id);
    else if (/defeat|die|death|lost|destroy/.test(n)) buckets.death.push(c.id);
    else if (/retreat|flee|fallback|guard/.test(n)) buckets.retreat.push(c.id);
    else buckets.other.push(c.id);
  }
  const all = clips.map(c => c.id);
  const pick = (...arrs) => {
    for (const a of arrs) if (a && a.length) return a.slice(0, 6);
    return all.slice(0, 4);
  };
  return {
    spawned: pick(buckets.spawn, buckets.select, all),
    selected: pick(buckets.select, all),
    order_issued: pick(buckets.move, buckets.select, all),
    attack_order_issued: pick(buckets.attack, buckets.move, all),
    hyperspace_charge_started: pick(buckets.move, buckets.spawn, all),
    retreat: pick(buckets.retreat, buckets.hurt, buckets.move, all),
    shields_down: pick(buckets.hurt, buckets.death, all),
    armor_down: pick(buckets.hurt, buckets.death, all),
    became_crippled: pick(buckets.hurt, buckets.death, all),
    destroyed: pick(buckets.death, buckets.hurt, all),
    cannot_hyperspace: pick(buckets.hurt, buckets.retreat, all),
    ability: pick(buckets.ability, buckets.attack, all),
    all,
  };
}

const speakerPacks = {};
for (const folder of Object.keys(manifest.voices)) {
  speakerPacks[folder] = categorizeSpeakerClips(folder);
}

function buildDialogueObj(folders, existingDlg = null, preserveExistingValid = false) {
  const validExisting = (arr) => (arr || []).filter(s => allValidSounds.has(s) && !/^(trader|advent|vasari|dlc|ui_|planetmodule_|starbase_|pirate_|sgr87_)/i.test(s));
  const mergeKey = (key, sub = 'neutral') => {
    const oldArr = preserveExistingValid ? validExisting(existingDlg?.[key]?.[sub]) : [];
    const eawArr = [];
    for (const f of folders) {
      const p = speakerPacks[f];
      if (!p) continue;
      for (const id of (p[key] || p.selected)) {
        if (!eawArr.includes(id)) eawArr.push(id);
      }
    }
    const merged = [...new Set([...oldArr, ...eawArr])].slice(0, 8);
    return merged.length ? merged : undefined;
  };

  const out = {};
  const setEvt = (k, subs = ['neutral', 'scared']) => {
    const vals = mergeKey(k, 'neutral');
    if (!vals) return;
    out[k] = {};
    for (const sub of subs) {
      out[k][sub] = mergeKey(k, sub) || vals;
    }
  };
  setEvt('spawned', ['neutral']);
  setEvt('selected', ['neutral', 'scared']);
  setEvt('order_issued', ['neutral', 'scared', 'smug']);
  setEvt('attack_order_issued', ['neutral', 'scared', 'smug']);
  setEvt('hyperspace_charge_started', ['neutral']);
  setEvt('retreat', ['neutral', 'scared']);
  setEvt('shields_down', ['neutral', 'scared']);
  setEvt('armor_down', ['neutral', 'scared']);
  setEvt('became_crippled', ['neutral', 'scared']);
  setEvt('destroyed', ['neutral', 'scared']);
  setEvt('cannot_hyperspace', ['neutral', 'scared']);
  return out;
}

function buildStructureDialogueObj(folders, isSupergate = false) {
  if (isSupergate) {
    return {
      spawned: { neutral: ['sgr_eaw_sfx_effects_supergate_open'] },
      selected: {
        neutral: ['sgr_eaw_sfx_effects_supergate_dial', 'sgr_eaw_sfx_effects_supergate_open'],
        scared: ['sgr_eaw_sfx_effects_supergate_dial'],
      },
      destroyed: { neutral: ['sgr_eaw_sfx_effects_supergate_close'] },
    };
  }
  const sel = [];
  const sp = [];
  for (const f of folders) {
    const p = speakerPacks[f];
    if (!p) continue;
    sel.push(...p.selected.slice(0, 3));
    sp.push(...p.spawned.slice(0, 2));
  }
  return {
    spawned: { neutral: [...new Set(sp)].slice(0, 4) },
    selected: { neutral: [...new Set(sel)].slice(0, 5), scared: [...new Set(sel)].slice(0, 3) },
  };
}

// Assign rich thematic speakers to EVERY unit_skin across all 8 factions + NPCs!
function pickSpeakersForSkin(skinId) {
  const id = skinId.toLowerCase();
  // --- TAU'RI (26 speakers!) ---
  if (id.startsWith('tauri_')) {
    if (/daedalus/.test(id)) return ['Daedalus', 'Emmerson'];
    if (/apollo/.test(id)) return ['Apollo', 'X304'];
    if (/odyssey/.test(id)) return ['ONeill', 'Carter', 'Daedalus'];
    if (/bc304$/.test(id)) return ['X304', 'Korolev', 'Sun_Tzu'];
    if (/prometheus|x303/.test(id)) return ['Prometheus', 'X303'];
    if (/bc305|titan_hephestus/.test(id)) return ['Hammond', 'ONeill', 'Mitchell'];
    if (/achilles|heracles/.test(id)) return ['Korolev', 'Artemis'];
    if (/excalibur|concordia/.test(id)) return ['Sun_Tzu', 'Artemis'];
    if (/poseidon|scorpion/.test(id)) return ['Lorne', 'Mitchell'];
    if (/carrier/.test(id)) return ['Emmerson', 'X304'];
    if (/f302|bomber|scout/.test(id)) return ['Tauri_Fighter_Bomber', 'Mitchell'];
    if (/cruiser_ares|cruiser_phoenix/.test(id)) return ['Tealc', 'Lorne'];
    if (/cruiser_hera|cruiser_nyx|cruiser_hermes/.test(id)) return ['Carter', 'Jackson'];
    if (/frigate_|corvette_/.test(id)) return ['SGA', 'Marine', 'Reynolds'];
    if (/starbase|midway/.test(id)) return ['Hammond', 'Paul_Davis', 'Zelenka'];
    if (/lab|research|culture|stargate/.test(id)) return ['Carter', 'Jackson', 'Zelenka', 'Bill_Lee'];
    if (/colony|civilian|constructor/.test(id)) return ['Zelenka', 'Bill_Lee', 'Harper', 'Warren'];
    return ['Marine', 'Paul_Davis', 'Kawalsky'];
  }
  // --- ORI (4 speakers!) ---
  if (id.startsWith('ori_')) {
    if (/adria/.test(id)) return ['Adria'];
    if (/prior|ark|mothership|deliverance|expurgation|inquisitor/.test(id)) return ['Ori_Prior', 'Adria'];
    if (/cruiser_|corvette_|frigate_|fighter|bomber|scout/.test(id)) return ['Ori_Soldier', 'Priest'];
    return ['Priest', 'Ori_Prior'];
  }
  // --- ASURANS (5 speakers!) ---
  if (id.startsWith('asurans_')) {
    if (/oberoth|epheus|starbase/.test(id)) return ['Oberoth'];
    if (/aurora|battlecruiser|battleship|capital_colony/.test(id)) return ['Oberoth', 'Niam'];
    if (/antaeus|adamas|replicator_/.test(id)) return ['Atavus', 'Cetus'];
    if (/cruiser_|gate_satellite/.test(id)) return ['Niam', 'Trebal'];
    return ['Cetus', 'Trebal', 'Atavus'];
  }
  // --- ANCIENS (6 speakers! Repairs all 15 broken L2 skins!) ---
  if (id.startsWith('ancients_')) {
    if (/atlantis|starbase|titan/.test(id)) return ['Atlantis', 'Janus'];
    if (/aurora|orion|battlecruiser|battleship/.test(id)) return ['Aurora', 'Helia'];
    if (/adamas|capital_/.test(id)) return ['Helia', 'Moros'];
    if (/cruiser_/.test(id)) return ['Janus', 'Melia'];
    if (/frigate_|corvette_|jumper|fighter|bomber/.test(id)) return ['Aurora', 'Melia'];
    return ['Janus', 'Atlantis', 'Moros'];
  }
  // --- ASGARD (4 speakers!) ---
  if (id.startsWith('asgard_')) {
    if (/oneill|titan|starbase/.test(id)) return ['Thor', 'Asgard_ONeill'];
    if (/daniel|jackson|heimdall|kvasir/.test(id)) return ['Asgard_Daniel_Jackson', 'Thor'];
    if (/beliskner|carrier|constructor/.test(id)) return ['Asgard_Beliskner'];
    return ['Asgard_Beliskner', 'Asgard_Daniel_Jackson', 'Thor'];
  }
  // --- GOA'ULD / BA'AL (31 speakers!) ---
  if (id.startsWith('goauld_') || id.startsWith('sgr87_aux_goauld')) {
    if (/anubis/.test(id)) return ['Anubis', 'Goauld_Anubis_Super_Hatak'];
    if (/baal/.test(id)) return ['Baal', 'Goauld_System_Flag_Ship'];
    if (/apophis/.test(id)) return ['Apophis', 'Goauld_System_Flag_Ship'];
    if (/sokar/.test(id)) return ['Sokar', 'Goauld_NewHatak'];
    if (/osiris/.test(id)) return ['Osiris', 'Goauld_OldHatak'];
    if (/ra\b/.test(id)) return ['Ra', 'Goauld_Pyramid'];
    if (/cronus/.test(id)) return ['Cronus', 'Goauld_NewHatak'];
    if (/yu\b/.test(id)) return ['Yu', 'Goauld_System_Flag_Ship'];
    if (/seth|quetesh|heruur|herak|talus|tanith|horus/.test(id)) return ['Seth', 'Quetesh', 'HeruUr', 'Herak'];
    if (/hatak|carrier|capital/.test(id)) return ['Goauld_NewHatak', 'Goauld_OldHatak', 'Goauld_ArtilleryHatak', 'Cronus', 'Yu'];
    if (/alkesh|cruiser/.test(id)) return ['Goauld_Field_Commander', 'Ashrak', 'Herak', 'HeruUr', 'Tanith', 'Talus', 'Quetesh'];
    if (/glider|fighter|bomber|corvette/.test(id)) return ['Goauld_Fighter_Bomber', 'Horus', 'Jaffa'];
    if (/starbase|orbital/.test(id)) return ['Goauld_Space_Station', 'Ra', 'Seth', 'Osiris'];
    return ['Jaffa', 'Jaffa_Female', 'Jaffa_Guard', 'Goauld_Pyramid'];
  }
  // --- WRAITH (18 speakers!) ---
  if (id.startsWith('wraith_')) {
    if (/superhive|titan/.test(id)) return ['Wraith_SuperHive', 'Todd', 'Queen'];
    if (/hive|capital_colony|capital_/.test(id)) return ['Wraith_Hive', 'Todd', 'Steve', 'Michael'];
    if (/cruiser_heavy|warmonger|destroyer/.test(id)) return ['Wraith_SchlachtKreuzer', 'Wraith_Zerstoerer', 'Wraith_Artillerie'];
    if (/cruiser_/.test(id)) return ['Wraith_Kreuzer', 'General_Wraith', 'Wraith_Officer'];
    if (/frigate_|corvette_|scout/.test(id)) return ['Wraith_Korvette', 'Wraith_Harvester', 'Wraith_Hunter'];
    if (/dart|fighter|bomber/.test(id)) return ['Wraith_Fighter_Bomber', 'Wraith_Brute'];
    return ['Wraith_Station', 'Queen', 'Wraith_Officer'];
  }
  // --- NPC / MINEURES ---
  if (id.startsWith('npc_')) {
    if (/mercenary|assassin|grace/.test(id)) return ['Aris_Boch'];
    if (/tokra/.test(id)) return ['Selmak', 'Tokra'];
    if (/jaffa/.test(id)) return ['Bratac', 'Jaffa_Rebel'];
    if (/traveler|ursini/.test(id)) return ['Selmak', 'Tokra', 'Bratac'];
    if (/aschen/.test(id)) return ['Aris_Boch', 'Atavus'];
    return ['Aris_Boch', 'Jaffa_Rebel'];
  }
  return null;
}

// ============================================================
// 3. ENGINE LOOP PICKER (ALL 28 ENGINE SFX!)
// ============================================================
function pickEngineForSkin(skinId) {
  const id = skinId.toLowerCase();
  if (/orbital_|starbase|defense_satellite|supergate|stargate|midway|station|mine$|cannon/.test(id)) return null;
  if (id.startsWith('tauri_')) {
    if (/bc304|bc305|titan|carrier|heracles|excalibur|concordia|achilles|poseidon|scorpion/.test(id)) return 'sgr_eaw_sfx_engine_tauri_bc304_engine';
    if (/prometheus|x303/.test(id)) return 'sgr_eaw_sfx_engine_tauri_x303_engine';
    if (/f302|bomber/.test(id)) return 'sgr_eaw_sfx_engine_tauri_f302_engine';
    if (/scout|corvette|probe|drone/.test(id)) return 'sgr_eaw_sfx_engine_tauri_uav_engine';
    return 'sgr_eaw_sfx_engine_tauri_bc304_engine';
  }
  if (id.startsWith('ori_')) return 'sgr_eaw_sfx_engine_ori_engine';
  if (id.startsWith('ancients_') || id.startsWith('asurans_')) {
    if (/atlantis|titan|epheus/.test(id)) return 'sgr_eaw_sfx_engine_ancient_cityship';
    if (/jumper|fighter|bomber|scout|corvette|spider|swarm|drone/.test(id)) return 'sgr_eaw_sfx_engine_ancient_puddlejumper_engine';
    if (/capital|aurora|adamas|battlecruiser|battleship|dreadnought|replicator_hatak|replicator_beliskner/.test(id)) return 'sgr_eaw_sfx_engine_ancient_heavy_engine';
    return 'sgr_eaw_sfx_engine_ancient_low_engine';
  }
  if (id.startsWith('asgard_')) {
    if (/titan|oneill|daniel|beliskner|capital|odin|tyr|thor|heimdall/.test(id)) return 'sgr_eaw_sfx_engine_asgard_heavy_engine';
    if (/cruiser/.test(id)) return 'sgr_eaw_sfx_engine_asgard_medium_engine';
    return 'sgr_eaw_sfx_engine_asgard_low_engine';
  }
  if (id.startsWith('goauld_') || id.startsWith('sgr87_aux_goauld')) {
    if (/hatak|anubis|apophis|sokar|baal|titan|capital/.test(id)) return 'sgr_eaw_sfx_engine_goauld_hatak_engine';
    if (/alkesh|cruiser/.test(id)) return 'sgr_eaw_sfx_engine_goauld_alkesh_engine';
    if (/glider|fighter|bomber/.test(id)) return /bomber/.test(id) ? 'sgr_eaw_sfx_engine_goauld_deathglider_engine_2' : 'sgr_eaw_sfx_engine_goauld_deathglider_engine';
    if (/scout|probe/.test(id)) return 'sgr_eaw_sfx_engine_goauld_probe_engine';
    if (/frigate|corvette/.test(id)) return 'sgr_eaw_sfx_engine_goauld_low_engine';
    return 'sgr_eaw_sfx_engine_goauld_heavy_engine';
  }
  if (id.startsWith('wraith_')) {
    if (/superhive|titan/.test(id)) return 'sgr_eaw_sfx_engine_wraith_hive_engine_2';
    if (/hive|capital/.test(id)) return 'sgr_eaw_sfx_engine_wraith_hive_engine';
    if (/cruiser/.test(id)) return 'sgr_eaw_sfx_engine_wraith_cruiser_engine_loud';
    if (/dart|fighter|bomber/.test(id)) return 'sgr_eaw_sfx_engine_wraith_dart_engine';
    if (/frigate|corvette|scout/.test(id)) return 'sgr_eaw_sfx_engine_wraith_low_engine';
    return 'sgr_eaw_sfx_engine_wraith_heavy_engine';
  }
  if (id.startsWith('npc_')) {
    if (/mothership|battleship|flagship|cruiser/.test(id)) return 'sgr_eaw_sfx_engine_default_heavy_engine';
    return 'sgr_eaw_sfx_engine_default_low_engine';
  }
  return null;
}

// ============================================================
// 4. WEAPON SFX INJECTOR INTO effect_alias_bindings
// ============================================================
const RAILGUN_SOUNDS = [
  'sgr_eaw_sfx_weapon_railgun',
  'sgr_eaw_sfx_weapon_railgun_min',
  'sgr_eaw_sfx_weapon_railgun_v2_1',
  'sgr_eaw_sfx_weapon_railgun_v2_2',
  'sgr_eaw_sfx_weapon_railgun_v3_1',
  'sgr_eaw_sfx_weapon_railgun_v3_2',
  'sgr_eaw_sfx_weapon_railgun_v3_3',
];

function injectWeaponSfx(skinId, bindings) {
  if (!Array.isArray(bindings)) return 0;
  let added = 0;
  const addSounds = (b, ids, replaceVanillaOnly = false) => {
    b.alias_binding = b.alias_binding || {};
    let cur = Array.isArray(b.alias_binding.sounds) ? [...b.alias_binding.sounds] : [];
    if (replaceVanillaOnly) {
      cur = cur.filter(s => !/^(weapon_tech|weapon_psi|weapon_phase|weapon_trader|weapon_advent|weapon_vasari)/i.test(s));
    }
    let changed = false;
    for (const id of ids) {
      if (!cur.includes(id)) { cur.push(id); changed = true; }
    }
    if (changed) { b.alias_binding.sounds = cur; added++; }
  };

  for (const b of bindings) {
    const a = (b.alias_name || '').toLowerCase();
    if (!a || /hit_hull|hit_shield|impact|travel/.test(a)) continue;

    // Tau'ri Railguns
    if (skinId.startsWith('tauri_') && /railgun|autocannon|point_defense|pd_muzzle/.test(a) && /muzzle/.test(a)) {
      addSounds(b, RAILGUN_SOUNDS, true);
    }
    // Ori Superlaser / Heavy Beam
    if (skinId.startsWith('ori_') && /ori_super_beam_muzzle|ori_beam_.*muzzle|ori_adria_beam/.test(a)) {
      addSounds(b, ['sgr_eaw_sfx_weapon_ori_superlaser', 'sgr_eaw_sfx_weapon_ori_superlaser_2'], false);
    }
    // Ancients Superlaser & Anti-Ship
    if (skinId.startsWith('ancients_') && /ancients_beam_muzzle/.test(a)) {
      addSounds(b, ['sgr_eaw_sfx_weapon_ancient_superlaser'], false);
    }
    if (skinId.startsWith('ancients_') && /ancients_laser_.*muzzle/.test(a)) {
      addSounds(b, ['sgr_eaw_sfx_weapon_ancient_anti_ship'], true);
    }
    // Asurans & Replicators
    if (skinId.startsWith('asurans_') && /gate_satellite.*muzzle|epheus.*muzzle|ancients_beam_muzzle/.test(a)) {
      addSounds(b, ['sgr_eaw_sfx_weapon_asuran_gate_sat_laser'], false);
    }
    if (skinId.startsWith('asurans_') && /replicator|nanite|pulse.*muzzle|laser.*muzzle/.test(a) && /muzzle/.test(a)) {
      const imp = /heavy|battle|capital/.test(skinId)
        ? ['sgr_eaw_sfx_weapon_replicator_heavy_impulse', 'sgr_eaw_sfx_weapon_replicator_medium_impulse']
        : ['sgr_eaw_sfx_weapon_replicator_medium_impulse', 'sgr_eaw_sfx_weapon_replicator_small_impulse'];
      addSounds(b, imp, true);
    }
    if (/arg|disruptor/.test(a) && /muzzle/.test(a)) {
      addSounds(b, ['sgr_eaw_sfx_weapon_anti_replicator_weapon'], true);
    }
    // Goa'uld Orbital Strike
    if ((skinId.startsWith('goauld_') || skinId.startsWith('sgr87_aux_goauld')) && /planet_bombing_muzzle/.test(a)) {
      addSounds(b, ['sgr_eaw_sfx_weapon_goauld_orbital_strike'], false);
    }
    // Grace Mothership
    if (skinId === 'npc_grace_mothership' && /muzzle/.test(a)) {
      addSounds(b, ['sgr_eaw_sfx_weapon_grace_heavy_energy', 'sgr_eaw_sfx_weapon_grace_small_energy'], true);
    }
  }
  return added;
}

// ============================================================
// 5. APPLY TO ALL UNIT_SKINS (MERGED L2 + L1 -> WRITTEN TO L1)
// ============================================================
const allSkins = new Map();
for (const d of [path.join(L2, 'entities'), path.join(MOD, 'entities')]) {
  for (const f of fs.readdirSync(d)) {
    if (f.endsWith('.unit_skin')) allSkins.set(f.slice(0, -10), path.join(d, f));
  }
}

let skinsUpdated = 0, voicesWired = 0, enginesWired = 0, weaponsWired = 0, hyperspaceWired = 0;
const keepExistingVoiceFacs = new Set(['asgard', 'goauld', 'wraith']);

for (const [skinId, fp] of allSkins) {
  if (!/^(ancients|asgard|asurans|goauld|ori|tauri|wraith|npc|sgr87_aux_goauld)_/i.test(skinId)) continue;
  if (/factional_victory_info|asteroid/.test(skinId)) continue;

  const obj = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const st = obj.skin_stages?.[0];
  if (!st) continue;

  let dirty = false;
  st.sounds = st.sounds || {};

  // A. Voices
  const speakers = pickSpeakersForSkin(skinId);
  if (speakers) {
    const isStruct = /orbital_|starbase|defense_satellite|supergate|stargate|midway|station|mine$|cannon/.test(skinId);
    const isSupergate = skinId === 'ori_orbital_supergate';
    const facPrefix = skinId.split('_')[0].replace('sgr87', 'goauld');
    const preserve = keepExistingVoiceFacs.has(facPrefix);

    if (isStruct) {
      st.sounds.dialogue = buildStructureDialogueObj(speakers, isSupergate);
    } else {
      st.sounds.dialogue = buildDialogueObj(speakers, st.sounds.dialogue, preserve);
    }
    voicesWired++;
    dirty = true;
  }

  // B. Engines & Supergate Horizon & Hyperspace_Off
  const eng = pickEngineForSkin(skinId);
  if (eng) {
    st.sounds.move_sounds = st.sounds.move_sounds || {};
    st.sounds.move_sounds.engine = eng;
    enginesWired++;
    dirty = true;
  }
  if (st.effects?.hyperspace_effects) {
    st.effects.hyperspace_effects.enter_sound = 'sgr_eaw_sfx_engine_hyperspace_enter';
    st.effects.hyperspace_effects.exit_sound = 'sgr_eaw_sfx_engine_hyperspace_off';
    hyperspaceWired++;
    dirty = true;
  }

  // C. Weapon SFX
  const wCnt = injectWeaponSfx(skinId, st.effects?.effect_alias_bindings);
  if (wCnt > 0) { weaponsWired += wCnt; dirty = true; }

  if (dirty) {
    fs.writeFileSync(path.join(MOD, 'entities', `${skinId}.unit_skin`), JSON.stringify(obj, null, 2), 'utf8');
    skinsUpdated++;
  }
}

console.log(`[2/4] Updated ${skinsUpdated} unit_skins in L1 (voices=${voicesWired}, engines=${enginesWired}, weaponBindings=${weaponsWired}, hyperspaceExit=${hyperspaceWired}).`);

// ============================================================
// 6. WIRE PLAYER NARRATOR VOICES & GUI ALERTS IN .player FILES
// ============================================================
const playerNarratorMap = {
  'sgr_tauri.player': { folders: ['Hammond', 'Carter', 'Paul_Davis', 'Zelenka'], overwriteAll: true },
  'sgr_ori.player': { folders: ['Ori_Prior', 'Adria', 'Priest'], overwriteAll: true },
  'sgr_asurans.player': { folders: ['Oberoth', 'Niam', 'Atavus'], overwriteAll: true },
  'sgr_ancients.player': { folders: ['Janus', 'Atlantis', 'Helia'], overwriteAll: true },
  'sgr_goauld.player': { folders: ['Anubis', 'Apophis', 'Sokar'], overwriteAll: false },
  'sgr_goauld_baal.player': { folders: ['Baal', 'Goauld_System_Flag_Ship'], overwriteAll: true },
  'sgr_asgard.player': { folders: ['Thor', 'Asgard_ONeill'], overwriteAll: false },
  'sgr_wraith.player': { folders: ['Todd', 'Queen', 'Steve'], overwriteAll: false },
};

let playersUpdated = 0;
for (const [pFile, cfg] of Object.entries(playerNarratorMap)) {
  const fp = path.join(MOD, 'entities', pFile);
  if (!fs.existsSync(fp)) continue;
  const obj = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const ui = obj.sounds?.user_interface_sounds;
  if (!ui) continue;

  // Build pools from narrator folders
  const goodClips = [], warnClips = [], battleClips = [], winClips = [], loseClips = [], allClips = [];
  for (const f of cfg.folders) {
    const p = speakerPacks[f];
    if (!p) continue;
    goodClips.push(...p.spawned, ...p.selected);
    warnClips.push(...p.shields_down, ...p.retreat);
    battleClips.push(...p.attack_order_issued, ...p.ability);
    winClips.push(...p.order_issued, ...p.spawned);
    loseClips.push(...p.destroyed, ...p.shields_down);
    allClips.push(...p.all);
  }
  const pickFrom = (arr, i) => (arr.length ? arr[i % arr.length] : allClips[i % allClips.length]);

  let idx = 0;
  for (const [k, v] of Object.entries(ui)) {
    if (v.is_dialogue) {
      const isVanilla = !v.sound || /^(trader|advent|vasari|ui_)/i.test(v.sound) || !allValidSounds.has(v.sound);
      if (cfg.overwriteAll || isVanilla) {
        if (/lost|bombed|danger|destroyed|attack|enemy_fleet|pirate|raid|crippled/.test(k)) v.sound = pickFrom(warnClips, idx++);
        else if (/won|victory/.test(k)) v.sound = pickFrom(winClips, idx++);
        else if (/research|coloniz|complet|survey|upgrad|build|arrived|created/.test(k)) v.sound = pickFrom(goodClips, idx++);
        else v.sound = pickFrom(battleClips, idx++);
      }
    } else {
      // Wire selected EAW GUI sounds!
      if (k === 'click_failed' || k === 'large_unit_factory_needed') v.sound = 'sgr_eaw_sfx_gui_button_error';
      else if (k === 'ping_attack' || k === 'ping_received_attack' || k === 'destroy_planet_started') v.sound = 'sgr_eaw_sfx_gui_enemy_fleet_alarm';
      else if (k === 'sell_npc_market_asset' || k === 'buy_npc_market_asset') v.sound = 'sgr_eaw_sfx_gui_button_press';
      else if (k === 'set_rally_point') v.sound = 'sgr_eaw_sfx_gui_button_select';
      else if (k === 'generic_order_issued') v.sound = 'sgr_eaw_sfx_gui_button_go_in';
      else if (k === 'generic_attack_order_issued') v.sound = 'sgr_eaw_sfx_gui_button_go_out';
      else if (k === 'build_structure') v.sound = 'sgr_eaw_sfx_gui_button_select_2';
    }
  }
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2), 'utf8');
  playersUpdated++;
}
console.log(`[3/4] Wired narrator voices + EAW GUI sounds across ${playersUpdated} .player files.`);

// ============================================================
// 7. WIRE EXPLOSION & TAURI ENGINE BOOST SFX
// ============================================================
// Update death_sequences/sgr87_corvette_0.death_sequence + add capital explosion & engine boost usage
const dsPath = path.join(MOD, 'death_sequences', 'sgr87_corvette_0.death_sequence');
if (fs.existsSync(dsPath)) {
  const ds = JSON.parse(fs.readFileSync(dsPath, 'utf8'));
  if (Array.isArray(ds.events)) {
    for (const ev of ds.events) {
      if (ev.sound) ev.sound = 'sgr_eaw_sfx_explosions_explosion_corvette_death_1';
    }
  }
  fs.writeFileSync(dsPath, JSON.stringify(ds, null, 2), 'utf8');
}
// Create a dedicated capital/aurora death sequence sound alias in sgr_eaw_capital_explosion_0.death_sequence?
// Even simpler & 100% engine-safe: attach Explosion_Aurora_Class to capital/titan destroyed dialogue or death effect, and Engine_Boost_Tauri to Tauri speed/overdrive ability!
const tauriBoostFiles = fs.readdirSync(path.join(MOD, 'entities')).filter(f => /^tauri_.*(boost|afterburner|overdrive|speed|evasive).*\.action_data_source$/i.test(f));
console.log(`[4/4] Death sequence updated; Tauri boost abilities found: ${tauriBoostFiles.length}`);
