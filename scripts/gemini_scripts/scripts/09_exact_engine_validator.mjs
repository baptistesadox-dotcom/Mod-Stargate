import fs from 'node:fs';
import path from 'node:path';

const ROOTS = {
  main: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul',
  sgr2: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987',
  mem: 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4527333',
  base: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Sins2',
};
const LAYER_ORDER = ['main', 'sgr2', 'mem', 'base'];
const OUT_DIR = 'C:\\Users\\bapti\\.gemini\\antigravity\\brain\\9d87b12c-3e64-4bf9-a24a-7059b9da021e\\scratch';

function walk(dir, baseDir = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, baseDir, out);
    else {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      out.push({ rel, relLower: rel.toLowerCase(), full, size: fs.statSync(full).size });
    }
  }
  return out;
}
function readJson(p) {
  const raw = fs.readFileSync(p, 'utf8');
  return JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
}

const layerFiles = {};
const vfs = new Map();
for (const layer of LAYER_ORDER) {
  const list = walk(ROOTS[layer]);
  layerFiles[layer] = new Map(list.map(f => [f.relLower, f]));
}
for (const layer of [...LAYER_ORDER].reverse()) {
  for (const [k, f] of layerFiles[layer]) vfs.set(k, { ...f, layer });
}

const assets = {
  particle: new Set(),
  beam: new Set(),
  shield: new Set(),
  exhaust: new Set(),
  sound: new Set(),
  texture: new Set(),
  brush: new Set(),
  mesh: new Set(),
  mesh_material: new Set(),
  portrait: new Set(),
  icon: new Set(),
  color_group: new Set(),
};
for (const [k] of vfs) {
  const ext = path.extname(k);
  const stem = path.basename(k, ext);
  if (k.startsWith('effects/')) {
    if (ext === '.particle_effect') assets.particle.add(stem);
    else if (ext === '.beam_effect') assets.beam.add(stem);
    else if (ext === '.shield_effect') assets.shield.add(stem);
    else if (ext === '.exhaust_trail_effect') assets.exhaust.add(stem);
  } else if (k.startsWith('sounds/') && (ext === '.sound' || ext === '.ogg')) {
    assets.sound.add(stem);
  } else if (k.startsWith('textures/')) {
    assets.texture.add(stem);
  } else if (k.startsWith('brushes/') && ext === '.brush') {
    assets.brush.add(stem);
  } else if (k.startsWith('meshes/') && ext === '.mesh') {
    assets.mesh.add(stem);
  } else if (k.startsWith('mesh_materials/') && ext === '.mesh_material') {
    assets.mesh_material.add(stem);
  } else if (k.startsWith('player_portraits/') && ext === '.player_portrait') {
    assets.portrait.add(stem);
  } else if (k.startsWith('player_icons/') && ext === '.player_icon') {
    assets.icon.add(stem);
  } else if (k.startsWith('player_colors/') && ext === '.player_color_group') {
    assets.color_group.add(stem);
  }
}

const cache = new Map();
function getEnt(type, id) {
  const key = `${type}:${id}`;
  if (cache.has(key)) return cache.get(key);
  const f = vfs.get(`entities/${id.toLowerCase()}.${type}`);
  if (!f) { cache.set(key, null); return null; }
  try {
    const d = readJson(f.full);
    const res = { layer: f.layer, rel: f.rel, data: d };
    cache.set(key, res);
    return res;
  } catch (e) {
    return null;
  }
}

// Get all Stargate playable + NPC players
const playerUniforms = readJson(vfs.get('uniforms/player.uniforms').full);
const PLAYABLE = playerUniforms.pickable_players || [];
const NPCS = [...(playerUniforms.npc_players_with_reputation || []), 'pirate_npc'];
const ALL_PLAYERS = [...PLAYABLE, ...NPCS];

const findings = {
  unboundWeaponEffects: [],
  brokenAliasBindingTargets: [],
  unbuildableUnitsCrossFactionPrereq: [],
  unbuildableItemsCrossFactionPrereq: [],
  unusableAbilityCrossFactionPrereq: [],
  researchTreeIssues: [],
  startingAbilityMismatches: [],
  loadoutIssues: [],
  missingMeshMaterialsOrTextures: [],
  portraitIconTextureIssues: [],
  scenarioIssues: [],
  duplicateResearchCoords: [],
  factionPickerMismatches: [],
  unitItemSlotIssues: [],
  missingWeaponMeshPoints: [],
};

// 1. Validate Unit -> Skin -> Weapon -> effect_alias_bindings for ALL units in MAIN and SGR2!
const allStargateUnitIds = new Set();
for (const layer of ['main', 'sgr2']) {
  for (const [k, f] of layerFiles[layer]) {
    if (k.startsWith('entities/') && k.endsWith('.unit')) {
      allStargateUnitIds.add(path.basename(f.rel, '.unit'));
    }
  }
}
console.log(`Checking ${allStargateUnitIds.size} Stargate units for weapon->skin effect alias bindings & mesh points...`);

// Helper: extract ASCII strings from binary .mesh file (to verify mesh_material & mesh_point names!)
const meshStringsCache = new Map();
function getMeshStrings(meshId) {
  const low = meshId.toLowerCase();
  if (meshStringsCache.has(low)) return meshStringsCache.get(low);
  const f = vfs.get(`meshes/${low}.mesh`);
  if (!f) { meshStringsCache.set(low, null); return null; }
  const buf = fs.readFileSync(f.full);
  // Extract printable ASCII strings >= 3 chars
  const str = buf.toString('latin1');
  const matches = str.match(/[A-Za-z0-9_.\-\/]{3,}/g) || [];
  const set = new Set(matches);
  const lowerSet = new Set(matches.map(s => s.toLowerCase()));
  const res = { set, lowerSet, size: buf.length, layer: f.layer };
  meshStringsCache.set(low, res);
  return res;
}

const checkedSkins = new Set();
for (const uid of allStargateUnitIds) {
  const u = getEnt('unit', uid);
  if (!u || !u.data) continue;
  const skins = u.data.skins || [];
  const weapons = (u.data.weapons?.weapons || []).map(w => ({ id: w.weapon, mesh_point: w.mesh_point }));

  for (const skinId of skins) {
    const sk = getEnt('unit_skin', skinId);
    if (!sk || !sk.data) continue;
    const stages = sk.data.skin_stages || [];
    for (let si = 0; si < stages.length; si++) {
      const stage = stages[si];
      const bindings = stage.effects?.effect_alias_bindings || [];
      const aliasMap = new Map();
      for (const b of bindings) {
        if (b.alias_name) aliasMap.set(b.alias_name.toLowerCase(), b.alias_binding || {});
      }

      // Check binding targets once per skin
      if (!checkedSkins.has(`${skinId}:${si}`)) {
        checkedSkins.add(`${skinId}:${si}`);
        for (const b of bindings) {
          const ab = b.alias_binding || {};
          if (ab.particle_effect && !assets.particle.has(ab.particle_effect.toLowerCase())) {
            findings.brokenAliasBindingTargets.push({ skin: skinId, layer: sk.layer, alias: b.alias_name, kind: 'particle_effect', target: ab.particle_effect });
          }
          if (ab.beam && !assets.beam.has(ab.beam.toLowerCase())) {
            findings.brokenAliasBindingTargets.push({ skin: skinId, layer: sk.layer, alias: b.alias_name, kind: 'beam', target: ab.beam });
          }
          for (const snd of (ab.sounds || [])) {
            if (!assets.sound.has(snd.toLowerCase())) {
              findings.brokenAliasBindingTargets.push({ skin: skinId, layer: sk.layer, alias: b.alias_name, kind: 'sound', target: snd });
            }
          }
        }
        // Check shield_effect, exhaust_trail_effect
        if (stage.effects?.shield_effect && !assets.shield.has(stage.effects.shield_effect.toLowerCase())) {
          findings.brokenAliasBindingTargets.push({ skin: skinId, layer: sk.layer, alias: 'shield_effect', kind: 'shield_effect', target: stage.effects.shield_effect });
        }
        // Check mesh points for weapons on stage 0
        if (si === 0 && stage.unit_mesh?.mesh) {
          const ms = getMeshStrings(stage.unit_mesh.mesh);
          if (ms) {
            for (const w of weapons) {
              if (w.mesh_point && !ms.lowerSet.has(w.mesh_point.toLowerCase())) {
                findings.missingWeaponMeshPoints.push({ unit: uid, unitLayer: u.layer, skin: skinId, mesh: stage.unit_mesh.mesh, meshLayer: ms.layer, weapon: w.id, mesh_point: w.mesh_point });
              }
            }
          }
        }
      }

      // Check every weapon equipped on this unit against this skin's aliasMap!
      if (si === 0) {
        for (const wRef of weapons) {
          const w = getEnt('weapon', wRef.id);
          if (!w || !w.data || !w.data.effects) continue;
          const ef = w.data.effects;
          for (const field of ['muzzle_effect', 'projectile_travel_effect', 'beam_effect', 'hit_hull_effect', 'hit_shield_effect']) {
            const val = ef[field];
            if (!val) continue;
            const low = val.toLowerCase();
            const isBound = aliasMap.has(low);
            const isDirect = field === 'beam_effect' ? assets.beam.has(low) : assets.particle.has(low);
            if (!isBound && !isDirect) {
              findings.unboundWeaponEffects.push({
                unit: uid,
                unitLayer: u.layer,
                skin: skinId,
                skinLayer: sk.layer,
                weapon: wRef.id,
                weaponLayer: w.layer,
                field,
                effectId: val,
              });
            }
          }
        }
      }
    }
  }
}

// 2. Check Playable Factions: Research Trees, Prerequisites, Unit/Item/Ability Reachability, Starting Abilities, Faction Picker!
console.log('Checking Playable Factions (research DAGs, prereqs, reachability, starting abilities)...');
for (const pid of PLAYABLE) {
  const pl = getEnt('player', pid);
  if (!pl || !pl.data) continue;
  const d = pl.data;
  const resIds = new Set(d.research?.research_subjects || []);

  // Build research map & check coordinates, prerequisites, tiers
  const coordMap = new Map();
  const resTier = new Map();
  const resDomain = new Map();
  const resPrereqs = new Map();

  for (const rid of resIds) {
    const r = getEnt('research_subject', rid);
    if (!r || !r.data) {
      findings.researchTreeIssues.push({ player: pid, research: rid, issue: 'missing_file' });
      continue;
    }
    const rd = r.data;
    resTier.set(rid, rd.tier);
    resDomain.set(rid, rd.domain);
    const coord = `${rd.domain}:${rd.field_coord?.[0]},${rd.field_coord?.[1]}`;
    if (rd.field_coord) {
      if (coordMap.has(coord)) {
        findings.duplicateResearchCoords.push({ player: pid, coord, a: coordMap.get(coord), b: rid });
      } else {
        coordMap.set(coord, rid);
      }
    }
    // Check field exists in player's research_domains[domain].research_fields
    const domDef = d.research?.research_domains?.[rd.domain];
    if (!domDef) {
      findings.researchTreeIssues.push({ player: pid, research: rid, issue: `invalid_domain:${rd.domain}` });
    } else {
      const validFields = new Set((domDef.research_fields || []).map(f => f.id));
      if (rd.field && !validFields.has(rd.field)) {
        findings.researchTreeIssues.push({ player: pid, research: rid, issue: `invalid_field:${rd.field}` });
      }
      if (typeof rd.tier === 'number' && rd.tier >= (domDef.research_tiers || []).length) {
        findings.researchTreeIssues.push({ player: pid, research: rid, issue: `tier_out_of_bounds:${rd.tier}` });
      }
    }
    // Check prerequisites exist in THIS player's research_subjects
    const prereqGroups = rd.prerequisites || [];
    const flatPrereqs = [];
    for (const grp of prereqGroups) {
      const arr = Array.isArray(grp) ? grp : [grp];
      for (const pr of arr) {
        flatPrereqs.push(pr);
        if (!resIds.has(pr)) {
          findings.researchTreeIssues.push({ player: pid, research: rid, issue: `prereq_not_in_player_tree:${pr}` });
        }
      }
    }
    resPrereqs.set(rid, flatPrereqs);
  }

  // Check prerequisite tier inversions (tech at tier T requiring tech at tier > T) and cycles
  for (const [rid, prereqs] of resPrereqs) {
    const t = resTier.get(rid);
    const dom = resDomain.get(rid);
    for (const pr of prereqs) {
      if (resDomain.get(pr) === dom && resTier.get(pr) > t) {
        findings.researchTreeIssues.push({ player: pid, research: rid, issue: `tier_inversion:tier_${t}_requires_${pr}_tier_${resTier.get(pr)}` });
      }
    }
  }
  // Cycle detection via DFS
  const state = new Map();
  const dfs = (node, stack) => {
    state.set(node, 1);
    for (const pr of (resPrereqs.get(node) || [])) {
      if (!resIds.has(pr)) continue;
      if (state.get(pr) === 1) {
        findings.researchTreeIssues.push({ player: pid, research: node, issue: `cycle_detected:${[...stack, pr].join('->')}` });
      } else if (!state.has(pr)) {
        dfs(pr, [...stack, pr]);
      }
    }
    state.set(node, 2);
  };
  for (const rid of resIds) if (!state.has(rid)) dfs(rid, [rid]);

  // Helper to check if a prerequisite CNF [[a,b],[c]] is satisfiable by player's research tree
  // In Sins 2, prerequisites is OR of ANDs (or array of AND groups — at least ONE group must have all prereqs in resIds, actually check every prereq)
  const checkPrereqs = (prereqs) => {
    if (!prereqs || prereqs.length === 0) return { ok: true, missing: [] };
    const missing = [];
    let anyGroupSatisfiable = false;
    for (const grp of prereqs) {
      const arr = Array.isArray(grp) ? grp : [grp];
      const grpMissing = arr.filter(p => !resIds.has(p));
      if (grpMissing.length === 0) anyGroupSatisfiable = true;
      else missing.push(...grpMissing);
    }
    return { ok: anyGroupSatisfiable, missing };
  };

  // Check all buildable_units of player
  for (const uid of (d.buildable_units || [])) {
    const u = getEnt('unit', uid);
    if (!u || !u.data) continue;
    const pr = checkPrereqs(u.data.build?.prerequisites);
    if (!pr.ok) {
      findings.unbuildableUnitsCrossFactionPrereq.push({ player: pid, unit: uid, unitLayer: u.layer, missingPrereqs: pr.missing });
    }
    // Check unit's abilities prerequisites
    for (const abRef of (u.data.abilities || [])) {
      const abId = abRef.ability_id || abRef.ability || abRef;
      if (typeof abId !== 'string') continue;
      const ab = getEnt('ability', abId);
      if (!ab || !ab.data) continue;
      const apr = checkPrereqs(ab.data.prerequisites);
      if (!apr.ok) {
        findings.unusableAbilityCrossFactionPrereq.push({ player: pid, unit: uid, ability: abId, missingPrereqs: apr.missing });
      }
    }
  }

  // Check buildable unit_items of player
  const pItems = [
    ...(d.unit_items?.ship_components || []),
    ...(d.unit_items?.planet_components || []),
    ...(d.unit_items?.starbase_components || []),
    ...(d.buildable_items || []),
  ];
  for (const itId of pItems) {
    const it = getEnt('unit_item', itId);
    if (!it || !it.data) continue;
    const pr = checkPrereqs(it.data.prerequisites);
    if (!pr.ok) {
      findings.unbuildableItemsCrossFactionPrereq.push({ player: pid, item: itId, itemLayer: it.layer, missingPrereqs: pr.missing });
    }
  }

  // Check starting_units_in_hyperspace forced_leveled_up_ability properly (using ability_id / abilities)
  for (const req of (d.starting_units_in_hyperspace?.required_units || [])) {
    if (req.options?.forced_leveled_up_ability) {
      const u = getEnt('unit', req.unit);
      const abList = (u?.data?.abilities || []).map(a => typeof a === 'string' ? a : (a.ability_id || a.ability));
      if (!abList.includes(req.options.forced_leveled_up_ability)) {
        findings.startingAbilityMismatches.push({ player: pid, unit: req.unit, forced: req.options.forced_leveled_up_ability, actualAbilities: abList });
      }
    }
  }
}

// 3. Check ALL loadouts in MAIN & SGR2
for (const layer of ['main', 'sgr2']) {
  for (const [k, f] of layerFiles[layer]) {
    if (!k.startsWith('entities/') || !k.endsWith('.loadout')) continue;
    if (layer === 'sgr2' && layerFiles.main.has(k)) continue;
    const id = path.basename(f.rel, '.loadout');
    const u = getEnt('unit', id);
    const ld = readJson(f.full);
    if (!u || !u.data) {
      findings.loadoutIssues.push({ layer, loadout: id, issue: 'no_matching_unit' });
      continue;
    }
    const abCount = (u.data.abilities || []).length;
    for (const lo of (ld.loadouts || [])) {
      const order = lo.ability_picking_order || [];
      const badIdx = order.filter(i => i < 0 || i >= abCount);
      if (badIdx.length > 0) {
        findings.loadoutIssues.push({ layer, loadout: id, loadoutName: lo.name, issue: `invalid_ability_index:${badIdx.join(',')}_max_${abCount - 1}` });
      }
    }
  }
}

// 4. Check ALL mesh_materials in MAIN for texture existence
for (const [k, f] of layerFiles.main) {
  if (!k.startsWith('mesh_materials/') || !k.endsWith('.mesh_material')) continue;
  const d = readJson(f.full);
  for (const [tk, tv] of Object.entries(d)) {
    if (tk.endsWith('_texture') && typeof tv === 'string' && tv.length > 0) {
      if (!assets.texture.has(tv.toLowerCase())) {
        findings.missingMeshMaterialsOrTextures.push({ file: f.rel, field: tk, target: tv });
      }
    }
  }
}

// 5. Check ALL player_portraits and player_icons in MAIN for texture existence
for (const [k, f] of layerFiles.main) {
  if (k.startsWith('player_portraits/') && k.endsWith('.player_portrait')) {
    const d = readJson(f.full);
    for (const [tk, tv] of Object.entries(d)) {
      if (typeof tv === 'string' && !assets.texture.has(tv.toLowerCase())) {
        findings.portraitIconTextureIssues.push({ file: f.rel, field: tk, target: tv });
      }
    }
  }
  if (k.startsWith('player_icons/') && k.endsWith('.player_icon')) {
    const d = readJson(f.full);
    for (const [tk, tv] of Object.entries(d.sizes || {})) {
      if (typeof tv === 'string' && !assets.texture.has(tv.toLowerCase())) {
        findings.portraitIconTextureIssues.push({ file: f.rel, field: `sizes.${tk}`, target: tv });
      }
    }
  }
}

// 6. Check faction_picker_pages.manifest unit_ids vs actual buildable_units of each faction!
const fp = readJson(vfs.get('gui/front_end/faction_picker_pages.manifest').full);
for (const sec of (fp.unit_sections || [])) {
  const pl = getEnt('player', sec.race);
  if (!pl || !pl.data) {
    findings.factionPickerMismatches.push({ race: sec.race, issue: 'missing_player' });
    continue;
  }
  const buildable = new Set(pl.data.buildable_units || []);
  for (const uid of (sec.unit_ids || [])) {
    if (!getEnt('unit', uid)) {
      findings.factionPickerMismatches.push({ race: sec.race, section: sec.section_id, unit: uid, issue: 'unit_does_not_exist' });
    } else if (!buildable.has(uid)) {
      findings.factionPickerMismatches.push({ race: sec.race, section: sec.section_id, unit: uid, issue: 'not_in_player_buildable_units' });
    }
  }
}
for (const fpPort of (fp.faction_portraits || [])) {
  if (!assets.texture.has(fpPort.portrait.toLowerCase()) && !assets.brush.has(fpPort.portrait.toLowerCase())) {
    findings.factionPickerMismatches.push({ race: fpPort.faction, portrait: fpPort.portrait, issue: 'missing_portrait_texture' });
  }
}

// 7. Check unzipped scenarios for localization, skybox, fillings, etc.
const scenTmp = path.join(OUT_DIR, 'scenarios_unzipped');
const locEn = {};
const locFr = {};
for (const layer of [...LAYER_ORDER].reverse()) {
  const fe = layerFiles[layer].get('localized_text/en.localized_text');
  if (fe) Object.assign(locEn, readJson(fe.full));
  const ff = layerFiles[layer].get('localized_text/fr.localized_text');
  if (ff) Object.assign(locFr, readJson(ff.full));
}
for (const sf of ['sgr87_routes_2', 'sgr87_routes_4', 'sgr87_routes_6']) {
  const info = readJson(path.join(scenTmp, sf, 'scenario_info.json'));
  const chart = readJson(path.join(scenTmp, sf, 'galaxy_chart.json'));
  const fill = readJson(path.join(scenTmp, sf, 'galaxy_chart_fillings.json'));
  if (info.name && !(info.name in locEn)) findings.scenarioIssues.push({ scenario: sf, issue: `missing_loc_en:${info.name}` });
  if (info.name && !(info.name in locFr)) findings.scenarioIssues.push({ scenario: sf, issue: `missing_loc_fr:${info.name}` });
  if (info.description && !(info.description in locEn)) findings.scenarioIssues.push({ scenario: sf, issue: `missing_loc_en:${info.description}` });
  if (info.description && !(info.description in locFr)) findings.scenarioIssues.push({ scenario: sf, issue: `missing_loc_fr:${info.description}` });
  // Check skybox
  if (chart.skybox && !vfs.has(`skyboxes/${chart.skybox.toLowerCase()}.skybox`)) {
    findings.scenarioIssues.push({ scenario: sf, issue: `missing_skybox:${chart.skybox}` });
  }
  console.log(`  Scenario ${sf}: name="${locFr[info.name] || info.name}", planets=${JSON.stringify(info.planet_counts)}, players=${JSON.stringify(info.desired_player_slots_configuration)}, has_npcs=${info.has_npcs}`);
}

fs.writeFileSync(path.join(OUT_DIR, '09_exact_engine_validation.json'), JSON.stringify(findings, null, 2));

console.log('\n=== EXACT ENGINE VALIDATION SUMMARY ===');
for (const [k, v] of Object.entries(findings)) {
  console.log(`  ${k.padEnd(40)}: ${v.length}`);
  if (v.length > 0 && v.length <= 15) {
    for (const item of v) console.log('    -', JSON.stringify(item));
  } else if (v.length > 15) {
    for (const item of v.slice(0, 10)) console.log('    -', JSON.stringify(item));
    console.log(`    ... (+${v.length - 10} more)`);
  }
}
