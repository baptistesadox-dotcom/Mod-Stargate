'use strict';
// Vérificateur hors jeu de « SGR2 Lore & Balance Overhaul ».
// Il ne lance pas le jeu et ne modifie aucun fichier : il lit le mod et écrit un rapport.
//
// Usage :
//   node Verifier_SGR2.js                       -> vérifie le mod installé
//   node Verifier_SGR2.js "<dossier du mod>"    -> vérifie un autre dossier (ex. une version préparée)
//   node Verifier_SGR2.js "<dossier>" "<rapport.md>"
//   node Verifier_SGR2.js --paquet "<dossier d'une version préparée>"   -> vérifie le mod tel qu'il serait après installation
//   (plusieurs --paquet s'appliquent dans l'ordre donné, ex. 8.9.6 puis 8.9.7 ; le rapport va dans le dernier)
// Code de sortie : 0 = aucune erreur, 1 = au moins une erreur.
//
// Références utilisées : le jeu de base, Stargate Races 2, M.E.M Framework et les chaînes de sins2.exe.
// Une valeur ou un champ que ni les trois références ni l'exécutable ne connaissent est une erreur.

const fs = require('fs');
const path = require('path');

const L = process.env.LOCALAPPDATA;
const GAME = 'C:/Program Files (x86)/Steam/steamapps/common/Sins2';
const args = process.argv.slice(2);
const PAQUETS = [];
for (let ip; (ip = args.indexOf('--paquet')) >= 0;) { PAQUETS.push(path.resolve(args[ip + 1])); args.splice(ip, 2); }
const PAQUET = PAQUETS.length ? PAQUETS[PAQUETS.length - 1] : null;
const MOD = path.resolve(args[0] || path.join(L, 'sins2/mods/SGR2_Lore_Overhaul'));
const OUT = args[1] || (PAQUET ? path.join(PAQUET, 'Rapport_verification.md') : path.join(__dirname, 'Rapport_verification.md'));
const REFS = {
  SGR2: path.join(L, 'sins2/mods/modio/5762/mods/4286987'),
  MEM: path.join(L, 'sins2/mods/modio/5762/mods/4527333'),
  BASE: GAME,
};
const BINARY = new Set(['dds', 'png', 'mesh', 'ogg', 'wav', 'lua', 'jpg', 'ttf', 'otf', 'bmp', 'webm', 'dat', 'exe', 'dll', 'txt', 'md', 'bak', 'ps1', 'scenario', 'zip', 'ini', 'vdf', 'bat', 'pdb', 'json5', 'xml', 'gif']);
const SKIP_DIRS = new Set(['meshes', 'textures', 'sounds', 'shaders', 'videos', 'fonts', 'Launcher', 'gdpr', 'welcome', 'legacy_player_portraits', 'scripts']);

const ext = f => (f.includes('.') ? f.slice(f.lastIndexOf('.') + 1) : '');
const stem = f => (f.includes('.') ? f.slice(0, f.lastIndexOf('.')) : f);
const isIdent = v => /^[a-z0-9_.]+$/.test(v) && /[a-z]/.test(v) && !/^[0-9a-f]{6,8}$/.test(v); // les couleurs ff00d8a8 ne sont pas des identifiants
function walk(d, acc = []) {
  if (!fs.existsSync(d)) return acc;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, acc); else acc.push(p);
  }
  return acc;
}
function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); }
function topDir(root, p) { return path.relative(root, p).split(path.sep)[0]; }

// ---------- 1. Index des fichiers ----------
const t0 = Date.now();
const roots = { MOD, ...REFS };
const byStem = new Map(); // nom sans extension -> [{src, dir, ext, path}]
const filesOf = {};
for (const [src, root] of Object.entries(roots)) {
  filesOf[src] = [];
  if (!fs.existsSync(root)) { console.error('Dossier introuvable : ' + root); process.exit(2); }
  for (const top of fs.readdirSync(root, { withFileTypes: true })) {
    if (!top.isDirectory()) continue;
    for (const p of walk(path.join(root, top.name))) {
      const o = { src, dir: top.name, name: path.basename(p), stem: stem(path.basename(p)), ext: ext(p), path: p };
      filesOf[src].push(o);
      const lk = o.stem.toLowerCase(); (byStem.get(lk) || byStem.set(lk, []).get(lk)).push(o); // le jeu ignore la casse
    }
  }
}
// Paquet préparé : ses fichiers remplacent ou complètent ceux du mod, ses suppressions les retirent
for (const PAQUET of PAQUETS) {
  const man = readJson(path.join(PAQUET, 'manifeste.json'));
  const nouveau = Object.keys(man).length && fs.readdirSync(PAQUET).find(d => /^Fichiers(_|$)/.test(d));
  const touched = new Set(man.fichiers.map(f => f.fichier.split('\\').join(path.sep).toLowerCase()));
  const keep = o => !touched.has((o.rel || path.relative(MOD, o.path)).toLowerCase());
  filesOf.MOD = filesOf.MOD.filter(keep);
  for (const [k, list] of byStem) { const l2 = list.filter(o => o.src !== 'MOD' || keep(o)); if (l2.length) byStem.set(k, l2); else byStem.delete(k); }
  for (const f of man.fichiers) {
    if (f.action === 'supprimer') continue;
    const rel = f.fichier.split('\\').join(path.sep), p = path.join(PAQUET, nouveau, rel), nm = path.basename(p);
    const o = { src: 'MOD', dir: rel.split(path.sep)[0], name: nm, stem: stem(nm), ext: ext(nm), path: p, rel };
    filesOf.MOD.push(o);
    const lk = o.stem.toLowerCase(); (byStem.get(lk) || byStem.set(lk, []).get(lk)).push(o);
  }
}
const fileExists = v => byStem.has(String(v).toLowerCase());
const filesNamed = v => byStem.get(String(v).toLowerCase()) || [];

// ---------- 2. Chaînes de l'exécutable ----------
const exeTokens = new Set();
{
  const buf = fs.readFileSync(path.join(GAME, 'sins2.exe'));
  const s = buf.toString('latin1');
  for (const m of s.matchAll(/[\x20-\x7e]{3,}/g)) exeTokens.add(m[0]);
}

// ---------- 3. Textes traduits ----------
const loc = { en: new Set(), fr: new Set() };
const modLoc = { en: {}, fr: {} };
for (const [src, root] of Object.entries(roots)) {
  for (const lg of ['en', 'fr']) {
    let p = path.join(root, 'localized_text', lg + '.localized_text');
    if (src === 'MOD') { const o = filesOf.MOD.find(f => f.dir === 'localized_text' && f.name === lg + '.localized_text'); if (o) p = o.path; }
    if (!fs.existsSync(p)) continue;
    const j = readJson(p);
    Object.keys(j).forEach(k => loc[lg].add(k));
    if (src === 'MOD') modLoc[lg] = j;
  }
}

// ---------- 4. Corpus de référence ----------
function visit(o, cb, key = '', parentIsArray = false) {
  if (Array.isArray(o)) o.forEach(x => visit(x, cb, key, true));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { cb('key', k, v); visit(v, cb, k); }
  else cb('val', key, o);
}
const definedIds = new Set(); // identifiants définis quelque part (action_value_id, target_filter_id, name…)
const refKeys = new Map(); // ext -> Set(clés)
const refVals = new Map(); // clé -> Set(valeurs)
const stats = new Map();   // clé -> {n, file, loc}
for (const src of Object.keys(REFS)) {
  for (const f of filesOf[src]) {
    if (BINARY.has(f.ext) || SKIP_DIRS.has(f.dir) || f.dir === 'localized_text') continue;
    let j; try { j = readJson(f.path); } catch { continue; }
    const ks = refKeys.get(f.ext) || refKeys.set(f.ext, new Set()).get(f.ext);
    visit(j, (t, k, v) => {
      if (t === 'key') { ks.add(k); return; }
      if (typeof v !== 'string') return;
      if (/(^|_)(id|name)$/.test(k)) definedIds.add(v);
      (refVals.get(k) || refVals.set(k, new Set()).get(k)).add(v);
      const st = stats.get(k) || stats.set(k, { n: 0, file: 0, loc: 0, ident: 0 }).get(k);
      st.n++; if (fileExists(v)) st.file++; if (loc.en.has(v)) st.loc++; if (isIdent(v)) st.ident++;
    });
  }
}
function kind(k) {
  const st = stats.get(k);
  if (!st || st.n < 3) return 'libre';
  if (st.file / st.n >= 0.9) return 'fichier';
  if (st.loc / st.n >= 0.9) return 'texte';
  const distinct = refVals.get(k).size;
  if (st.file === 0 && st.loc === 0 && st.ident === st.n && distinct >= 2 && distinct <= 250) return 'liste';
  return 'libre';
}

// ---------- 5. Contrôles du mod ----------
const issues = { ERREUR: [], AVERTISSEMENT: [], INFO: [] };
const add = (lvl, cat, msg, where) => issues[lvl].push({ cat, msg, where });
const modJson = [];
for (const f of filesOf.MOD) {
  if (BINARY.has(f.ext) || SKIP_DIRS.has(f.dir) || f.dir === 'localized_text') continue;
  try { modJson.push({ f, j: readJson(f.path) }); }
  catch (e) { add('ERREUR', 'JSON illisible', e.message.slice(0, 140), f.dir + '/' + f.name); }
}
for (const { j } of modJson) visit(j, (t, k, v) => { if (t === 'val' && typeof v === 'string' && /(^|_)(id|name)$/.test(k)) definedIds.add(v); });

// 5a. Champs et valeurs
const usedLoc = new Set();
for (const { f, j } of modJson) {
  const known = refKeys.get(f.ext);
  // identifiants définis localement (alias, noms de valeurs d'action…)
  const local = new Set();
  visit(j, (t, k, v) => { if (t === 'val' && typeof v === 'string' && /(^|_)(id|name|alias_name)$/.test(k)) local.add(v); if (t === 'key') local.add(k); });
  visit(j, (t, k, v) => {
    const where = f.dir + '/' + f.name;
    if (t === 'key') {
      if (!known || known.has(k)) return;
      if (!isIdent(k) || fileExists(k) || loc.en.has(k)) return; // clés de dictionnaire
      if (exeTokens.has(k)) add('INFO', 'Champ rare', `« ${k} » n'est utilisé ni par le jeu, ni par SGR2, ni par M.E.M, mais le moteur le connaît`, where);
      else add('ERREUR', 'Champ inconnu', `« ${k} » est inconnu du moteur (.${f.ext})`, where);
      return;
    }
    if (typeof v !== 'string' || v === '') return;
    const kd = kind(k);
    if (kd === 'texte' || (loc.en.has(v) && /(name|description|text|tooltip|title)/.test(k))) usedLoc.add(v);
    if (kd === 'fichier') {
      if (!fileExists(v) && !local.has(v) && !definedIds.has(v) && !exeTokens.has(v)) add('ERREUR', 'Fichier introuvable', `${k} = « ${v} »`, where);
    } else if (kd === 'texte') {
      if (!loc.en.has(v) && !local.has(v) && !definedIds.has(v)) add('ERREUR', 'Texte introuvable', `${k} = « ${v} » n'a pas de traduction anglaise`, where);
    } else if (kd === 'liste') {
      if (refVals.get(k).has(v) || local.has(v) || definedIds.has(v) || fileExists(v) || loc.en.has(v)) return;
      if (exeTokens.has(v)) add('INFO', 'Valeur rare', `${k} = « ${v} » (inutilisée ailleurs mais connue du moteur)`, where);
      else add('ERREUR', 'Valeur inconnue', `${k} = « ${v} » ; valeurs connues : ${[...refVals.get(k)].slice(0, 6).join(', ')}…`, where);
    }
  });
}

// 5b. Contraintes composites (2 à 5 enfants)
for (const { f, j } of modJson) {
  const rec = o => {
    if (Array.isArray(o)) return o.forEach(rec);
    if (!o || typeof o !== 'object') return;
    if (/^composite_/.test(o.constraint_type || '') && Array.isArray(o.constraints) && (o.constraints.length < 2 || o.constraints.length > 5))
      add('ERREUR', 'Contrainte composite', `${o.constraint_type} avec ${o.constraints.length} enfant(s) (2 à 5 attendus)`, f.dir + '/' + f.name);
    Object.values(o).forEach(rec);
  };
  rec(j);
}

// 5c. Manifestes (ceux du mod s'ajoutent à ceux de SGR2, de M.E.M et du jeu)
const allManifest = new Set();
for (const src of Object.keys(roots)) for (const f of filesOf[src].filter(x => x.ext === 'entity_manifest')) { try { (readJson(f.path).ids || []).forEach(id => allManifest.add(f.stem + ':' + id)); } catch { } }
for (const f of filesOf.MOD.filter(x => x.ext === 'entity_manifest')) {
  let ids; try { ids = new Set(readJson(f.path).ids || []); } catch { continue; }
  const type = f.stem;
  for (const id of ids) if (!filesNamed(id).some(o => o.ext === type)) add('ERREUR', 'Manifeste', `« ${id} » est listé mais aucun fichier .${type} n'existe`, 'entities/' + f.name);
  for (const o of filesOf.MOD.filter(x => x.dir === 'entities' && x.ext === type)) if (!ids.has(o.stem) && !allManifest.has(type + ':' + o.stem)) add('AVERTISSEMENT', 'Manifeste', `${o.name} existe mais n'est pas listé : le jeu l'ignore`, 'entities/' + f.name);
}

// 5d. Traductions françaises
for (const k of Object.keys(modLoc.en)) if (!loc.fr.has(k) && usedLoc.has(k)) add('INFO', 'Traduction', `« ${k} » n'a pas de version française`, 'localized_text/fr');

// 5e. Images d'interface (icônes et illustrations) fournies par le mod
function pngSize(p) {
  const fd = fs.openSync(p, 'r'); const b = Buffer.alloc(24); fs.readSync(fd, b, 0, 24, 0); fs.closeSync(fd);
  if (b.readUInt32BE(0) !== 0x89504e47) return null;
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
const pngOf = s => filesNamed(s).find(o => o.ext === 'png');
const uiRefs = new Set();
for (const { j } of modJson) visit(j, (t, k, v) => { if (t === 'val' && typeof v === 'string' && /(icon|picture|portrait|image|logo)/.test(k)) uiRefs.add(v); });
let uiChecked = 0;
for (const v of uiRefs) {
  const p100 = pngOf(v); if (!p100 || p100.src !== 'MOD') continue;
  uiChecked++;
  const s100 = pngSize(p100.path); if (!s100) { add('ERREUR', 'Image', `${v}.png n'est pas un PNG valide`, 'textures'); continue; }
  for (const [suf, r] of [['150', 1.5], ['200', 2]]) {
    const o = pngOf(v + suf);
    if (!o) { add('AVERTISSEMENT', 'Image', `${v}${suf}.png manque (échelle d'interface ${suf} %)`, 'textures'); continue; }
    const s = pngSize(o.path);
    if (!s || Math.abs(s[0] - s100[0] * r) > 3 || Math.abs(s[1] - s100[1] * r) > 3) add('AVERTISSEMENT', 'Image', `${v}${suf}.png mesure ${s && s.join('×')} au lieu d'environ ${Math.round(s100[0] * r)}×${Math.round(s100[1] * r)}`, 'textures');
  }
}

// 5f. Textures du mod que plus rien n'utilise
const allVals = new Set();
for (const src of Object.keys(roots)) for (const f of filesOf[src]) {
  if (BINARY.has(f.ext) || f.dir === 'localized_text' || f.dir === 'meshes' || f.dir === 'textures') continue;
  try { visit(readJson(f.path), (t, k, v) => { if (t === 'val' && typeof v === 'string') allVals.add(v.toLowerCase()); }); } catch { }
}
let orphanCount = 0, orphanBytes = 0; const orphanEx = [];
for (const f of filesOf.MOD.filter(x => x.dir === 'textures')) {
  const s = f.stem.replace(/(150|200)$/, '');
  if (allVals.has(s.toLowerCase()) || allVals.has(f.stem.toLowerCase())) continue;
  if (filesNamed(f.stem).some(o => o.src !== 'MOD')) continue; // remplace un fichier existant
  orphanCount++; orphanBytes += fs.statSync(f.path).size; if (orphanEx.length < 10) orphanEx.push(f.name);
}
if (orphanCount) add('INFO', 'Textures orphelines', `${orphanCount} textures propres au mod ne sont référencées nulle part (${(orphanBytes / 2 ** 20).toFixed(1)} Mio), ex. : ${orphanEx.join(', ')}`, 'textures');

// 5g. Armes des unités du mod : un repère par arme, effets d'arme déclarés dans l'apparence
// Plusieurs armes sur le même repère : aucune unité du jeu, de SGR2 ni de M.E.M ne le fait ; c'était la cause du plantage
// sins2.exe+0x953F1E (lecture 0x1F0) à la création du Hor'kesh et au chargement des Tok'ra (16/12/2026).
// Un effet d'arme (muzzle, travel, hit) absent de effect_alias_bindings de l'apparence donne au chargement
// « Missing effect_alias_definition » (fenêtre d'erreur du jeu).
const ORDER = ['MOD', 'SGR2', 'MEM', 'BASE'];
const resolve = (id, e) => { const l = filesNamed(id).filter(o => o.ext === e); for (const s of ORDER) { const o = l.find(x => x.src === s); if (o) return o; } return null; };
const jsonCache = new Map();
const jsonOf = o => { if (!jsonCache.has(o.path)) { let j = null; try { j = readJson(o.path); } catch { } jsonCache.set(o.path, j); } return jsonCache.get(o.path); };
let weaponUnits = 0;
for (const { f, j } of modJson) {
  if (f.ext !== 'unit' || !j.weapons || !Array.isArray(j.weapons.weapons)) continue;
  weaponUnits++;
  const where = f.dir + '/' + f.name, perPoint = {};
  const isTurret = id => { const o = resolve(id, 'weapon'), wj = o && jsonOf(o); return !!(wj && wj.turret && wj.turret.type && wj.turret.type !== 'none'); };
  for (const w of j.weapons.weapons) if (w.mesh_point) (perPoint[w.mesh_point] ||= []).push(w.weapon);
  for (const [p, l] of Object.entries(perPoint)) {
    if (l.length < 2) continue;
    const t = l.filter(isTurret).length, list = [...new Set(l)].join(', ');
    // Deux tourelles sur un repère : plantage constaté. Armes fixes partagées : SGR2 le fait une fois (asgard_cruiser_siege), sans plantage connu.
    if (t >= 2) add('ERREUR', 'Tourelles sur un même repère', `${t} tourelles sur le repère « ${p} » (${list}) : le jeu plante à l'apparition de l'unité`, where);
    else if (t === 1) add('AVERTISSEMENT', 'Tourelle et arme fixe sur un même repère', `${l.length} armes sur « ${p} » dont une tourelle (${list})`, where);
    else add('INFO', 'Armes fixes sur un même repère', `${l.length} armes fixes sur « ${p} » (${list})`, where);
  }
  const bound = new Set();
  for (const g of j.skin_groups || []) for (const s of g.skins || []) {
    const so = resolve(s, 'unit_skin'), sj = so && jsonOf(so); if (!sj) continue;
    for (const st of sj.skin_stages || []) for (const b of (st.effects && st.effects.effect_alias_bindings) || []) bound.add(b.alias_name);
  }
  if (!bound.size) continue;
  const missing = new Set();
  for (const w of j.weapons.weapons) {
    const wo = resolve(w.weapon, 'weapon'), wj = wo && jsonOf(wo); if (!wj || !wj.effects) continue;
    for (const k of ['muzzle_effect', 'projectile_travel_effect', 'hit_hull_effect', 'hit_shield_effect', 'beam_effect']) {
      const v = wj.effects[k]; if (typeof v === 'string' && !bound.has(v)) missing.add(`${v} (${w.weapon})`);
    }
  }
  if (missing.size) add('ERREUR', "Effets d'arme non déclarés", `effect_alias_bindings de l'apparence ne déclare pas : ${[...missing].join(', ')}`, where);
}

// ---------- 6. Rapport ----------
const lines = [];
const n = l => issues[l].length;
lines.push('# Vérification de SGR2 Lore & Balance Overhaul', '');
lines.push(`- Dossier vérifié : \`${MOD}\``);
let ver = '?'; try { const mm = filesOf.MOD.find(o => o.name === '.mod_meta_data'); ver = readJson(mm ? mm.path : path.join(MOD, '.mod_meta_data')).display_version; } catch { }
for (const P of PAQUETS) lines.push(`- Paquet appliqué virtuellement : \`${P}\``);
lines.push(`- Version : ${ver}`, `- Date : ${new Date().toLocaleString('fr-FR')}`, `- Fichiers JSON lus : ${modJson.length} ; images d'interface du mod contrôlées : ${uiChecked}`);
lines.push(`- Résultat : **${n('ERREUR')} erreur(s)**, ${n('AVERTISSEMENT')} avertissement(s), ${n('INFO')} remarque(s)`, '');
const label = { ERREUR: 'Erreurs (à corriger)', AVERTISSEMENT: 'Avertissements (à regarder)', INFO: 'Remarques' };
for (const lvl of ['ERREUR', 'AVERTISSEMENT', 'INFO']) {
  if (!n(lvl)) continue;
  lines.push(`## ${label[lvl]}`, '');
  const byCat = {};
  for (const i of issues[lvl]) (byCat[i.cat] ||= []).push(i);
  for (const [cat, list] of Object.entries(byCat)) {
    lines.push(`### ${cat} (${list.length})`, '');
    const max = process.env.SGR_TOUT ? Infinity : lvl === 'INFO' ? 25 : 200; // SGR_TOUT=1 : liste complète
    for (const i of list.slice(0, max)) lines.push(`- ${i.msg} — \`${i.where}\``);
    if (list.length > max) lines.push(`- … et ${list.length - max} autre(s)`);
    lines.push('');
  }
}
fs.writeFileSync(OUT, lines.join('\n'), 'utf8');
console.log(`${n('ERREUR')} erreur(s), ${n('AVERTISSEMENT')} avertissement(s), ${n('INFO')} remarque(s) en ${((Date.now() - t0) / 1000).toFixed(1)} s. Rapport : ${OUT}`);
process.exit(n('ERREUR') ? 1 : 0);
