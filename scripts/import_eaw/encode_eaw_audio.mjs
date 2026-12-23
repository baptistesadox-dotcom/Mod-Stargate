import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const REPO = 'C:\\Users\\baptiste\\Mod-Stargate';
const MOD_SOUNDS = path.join(REPO, 'mod', 'SGR2_Lore_Overhaul', 'sounds');
const EAW_AUDIO = 'D:\\SteamLibrary\\steamapps\\workshop\\content\\32470\\1145741406\\Data\\Audio';
const SEL_PATH = path.join(REPO, 'tools', 'comparateur_eaw', 'selection_baptiste.json');
const BLENDER = 'C:\\Program Files\\Blender Foundation\\Blender 5.2\\blender.exe';
const WORKER_PY = path.join(REPO, 'scripts', 'import_eaw', 'encode_worker.py');
const TMP_DIR = path.join(REPO, 'scripts', 'import_eaw', '_shards');

const sel = JSON.parse(fs.readFileSync(SEL_PATH, 'utf8'));

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
}

// Build index of EAW music files (handles Menu/ nested tracks!)
const musicIndex = new Map();
for (const fp of walkFiles(path.join(EAW_AUDIO, 'Music'))) {
  if (/\.mp3$/i.test(fp)) {
    const bn = path.basename(fp).toLowerCase();
    if (!musicIndex.has(bn)) musicIndex.set(bn, fp);
  }
}

const jobs = [];
const manifest = { music: [], voices: {}, sfx: [] };

// 1. Music (72 tracks)
for (const m of sel.music) {
  const src = musicIndex.get(m.file.toLowerCase());
  if (!src) { console.error('MISSING MUSIC:', m.file); continue; }
  const id = 'sgr_eaw_mus_' + slug(path.basename(m.file, '.mp3'));
  jobs.push({
    id,
    src,
    outOgg: path.join(MOD_SOUNDS, `${id}.ogg`),
    outSound: path.join(MOD_SOUNDS, `${id}.sound`),
    soundJson: { is_streaming: true, is_looping: true },
    channels: 2,
    rate: 44100,
    bitrate: 160000,
  });
  manifest.music.push({ id, file: m.file, targetFaction: m.targetFaction, tag: m.tag });
}

// 2. SFX (61 files)
for (const s of sel.sfx) {
  const src = path.join(EAW_AUDIO, s.folder, s.file);
  if (!fs.existsSync(src)) { console.error('MISSING SFX:', src); continue; }
  const bn = path.basename(s.file, path.extname(s.file));
  const id = `sgr_eaw_sfx_${slug(s.folder)}_${slug(bn)}`;

  let soundJson;
  const n = bn.toLowerCase();
  if (s.folder === 'GUI') {
    soundJson = { is_positionable: false, is_looping: false, is_streaming: false };
  } else if (s.folder === 'Engine' && !/hyperspace/.test(n)) {
    soundJson = { is_positionable: true, is_looping: true, is_streaming: false, min_attenuation_distance: 45, sound_group: 'exhaust' };
  } else if (s.folder === 'Weapon') {
    const grp = /small|min|pd|v2\.|v3\.|anti_rep/.test(n) ? 'weapon_muzzle_light' : /medium/.test(n) ? 'weapon_muzzle_medium' : 'weapon_muzzle_heavy';
    soundJson = { is_positionable: true, is_looping: false, is_streaming: false, min_attenuation_distance: 800, sound_group: grp };
  } else if (/supergate_horizon/.test(n)) {
    soundJson = { is_positionable: true, is_looping: true, is_streaming: false, min_attenuation_distance: 150 };
  } else if (s.folder === 'Explosions') {
    soundJson = { is_positionable: true, is_looping: false, is_streaming: false, min_attenuation_distance: 600 };
  } else {
    soundJson = { is_positionable: true, is_looping: false, is_streaming: false, min_attenuation_distance: 500 };
  }

  jobs.push({
    id,
    src,
    outOgg: path.join(MOD_SOUNDS, `${id}.ogg`),
    outSound: path.join(MOD_SOUNDS, `${id}.sound`),
    soundJson,
    channels: 1,
    rate: 44100,
    bitrate: 112000,
  });
  manifest.sfx.push({ id, folder: s.folder, file: s.file, group: s.group, faction: s.faction, mode: s.mode });
}

// 3. Voices (96 speakers, ALL EN/neutral wavs)
for (const v of sel.voices) {
  const dir = path.join(EAW_AUDIO, 'Speech', v.folder);
  if (!fs.existsSync(dir)) { console.error('MISSING VOICE DIR:', v.folder); continue; }
  const wavs = walkFiles(dir)
    .filter(f => /\.wav$/i.test(f) && !/_ger(\b|_|\d|\.)/i.test(path.basename(f)))
    .sort();
  const spSlug = slug(v.folder);
  manifest.voices[v.folder] = { faction: v.faction, speaker: v.speaker, mode: v.mode, clips: [] };

  const seenClipIds = new Set();
  for (const fp of wavs) {
    const bn = path.basename(fp, path.extname(fp)).replace(/_ENG$/i, '');
    let id = `sgr_eaw_vox_${spSlug}_${slug(bn)}`;
    let k = 2;
    while (seenClipIds.has(id)) { id = `sgr_eaw_vox_${spSlug}_${slug(bn)}_${k++}`; }
    seenClipIds.add(id);

    jobs.push({
      id,
      src: fp,
      outOgg: path.join(MOD_SOUNDS, `${id}.ogg`),
      outSound: path.join(MOD_SOUNDS, `${id}.sound`),
      soundJson: { is_positionable: false, is_looping: false, is_streaming: false },
      channels: 1,
      rate: 44100,
      bitrate: 96000,
    });
    manifest.voices[v.folder].clips.push({ id, rawName: bn });
  }
}

fs.mkdirSync(MOD_SOUNDS, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });
fs.writeFileSync(path.join(REPO, 'scripts', 'import_eaw', 'audio_manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

console.log(`Total audio jobs to encode: ${jobs.length} (music=${manifest.music.length}, sfx=${manifest.sfx.length}, voices=${jobs.length - manifest.music.length - manifest.sfx.length})`);

// Interleave jobs across 6 workers so heavy MP3s are balanced evenly!
const WORKERS = 6;
const shards = Array.from({ length: WORKERS }, () => []);
jobs.forEach((j, i) => shards[i % WORKERS].push(j));

const t0 = Date.now();
Promise.all(shards.map((shard, idx) => new Promise((resolve, reject) => {
  const sf = path.join(TMP_DIR, `shard_${idx}.json`);
  fs.writeFileSync(sf, JSON.stringify(shard), 'utf8');
  const p = spawn(BLENDER, ['-b', '-P', WORKER_PY, '--', sf], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  p.stdout.on('data', d => { out += d.toString(); });
  p.stderr.on('data', d => { out += d.toString(); });
  p.on('close', code => {
    const doneLine = out.split(/\r?\n/).find(l => l.includes('SHARD_DONE')) || `exit=${code}`;
    const errs = out.split(/\r?\n/).filter(l => /ENCODE_ERR|EMPTY_OUT/.test(l));
    console.log(`Worker ${idx} (${shard.length} files): ${doneLine}${errs.length ? ' | ERRS: ' + errs.slice(0, 5).join('; ') : ''}`);
    if (code === 0) resolve();
    else reject(new Error(`Worker ${idx} failed with code ${code}: ${errs.slice(0, 3).join('; ')}`));
  });
}))).then(() => {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  console.log(`ALL ${jobs.length} AUDIO FILES ENCODED IN ${((Date.now() - t0) / 1000).toFixed(1)}s!`);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
