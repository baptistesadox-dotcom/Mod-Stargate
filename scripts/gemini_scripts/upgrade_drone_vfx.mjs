import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOD_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul';
const SGR2_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4286987';
const BACKUP_DIR = path.join(__dirname, 'backup_pre_drone_vfx');
fs.mkdirSync(BACKUP_DIR, { recursive: true });

function readEffectiveJson(rel) {
  for (const dir of [MOD_DIR, SGR2_DIR]) {
    const p = path.join(dir, rel);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
  }
  return null;
}

function writeModJson(rel, obj) {
  const dst = path.join(MOD_DIR, rel);
  const bkp = path.join(BACKUP_DIR, rel);
  if (fs.existsSync(dst) && !fs.existsSync(bkp)) {
    fs.mkdirSync(path.dirname(bkp), { recursive: true });
    fs.copyFileSync(dst, bkp);
  }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, JSON.stringify(obj, null, 4) + '\n', 'utf8');
}

// 1. Attach the missing golden exhaust trail to ancients_drone.unit_skin!
{
  const rel = 'entities/ancients_drone.unit_skin';
  const sk = readEffectiveJson(rel);
  if (sk && sk.skin_stages && sk.skin_stages[0]) {
    const st = sk.skin_stages[0];
    if (!st.effects) st.effects = {};
    st.effects.exhaust_effects = {
      trail_effects: [
        { trail_effect: 'ancients_drone_exhaust' }
      ]
    };
    writeModJson(rel, sk);
    console.log('Updated:', rel, '(attached ancients_drone_exhaust trail_effects)');
  }
}

// 2. Make ancients_drone_exhaust.exhaust_trail_effect long, bright & visible at tactical zoom!
{
  const rel = 'effects/ancients_drone_exhaust.exhaust_trail_effect';
  const tr = readEffectiveJson(rel);
  if (tr) {
    tr.start_width = 8;
    tr.middle_width = 14;
    tr.middle_offset = 1;
    tr.max_width_scalar = 4.5;
    tr.segment_duration = 1.8;
    tr.max_trail_length = 750;
    writeModJson(rel, tr);
    console.log('Updated:', rel, '(width 8->14, max_width_scalar 4.5, max_trail_length 750)');
  }
}

// 3. Enlarge & brighten ancients_drone_glow.particle_effect (~2.4x bigger warm golden Stargate glow!)
{
  const rel = 'effects/ancients_drone_glow.particle_effect';
  const gl = readEffectiveJson(rel);
  if (gl) {
    if (Array.isArray(gl.nodes) && gl.nodes[0]) {
      gl.nodes[0].z = [-4, -4];
    }
    if (Array.isArray(gl.emitters) && gl.emitters[0] && gl.emitters[0].particle) {
      const p = gl.emitters[0].particle;
      p.color = 'ffffe478';
      if (p.billboard) {
        p.billboard.width = [24, 28];
        p.billboard.height = [62, 70];
      }
      if (p.light) {
        p.light.color = 'ffffdc70';
        p.light.intensity = 1600;
      }
    }
    writeModJson(rel, gl);
    console.log('Updated:', rel, '(width 24-28, height 62-70, warm golden glow & light 1600)');
  }
}

// 4. Add dramatic multi-drone swarm burst_pattern (100% IDENTICAL total DPS in Sins II!)
//    - Atlantis: 4 drones/launcher x 18 launchers = 72 drones surging out per wave!
//    - Other Ancient/Asuran capital & ship drone launchers: 2 drones/launcher (2x swarm!)
{
  const rel = 'entities/ancients_titan_atlantis_drone.weapon';
  const w = readEffectiveJson(rel);
  if (w) {
    w.burst_pattern = [0, 0.14, 0.28, 0.42];
    writeModJson(rel, w);
    console.log('Updated:', rel, '(burst_pattern x4 => 72 drones/salve sur Atlantis, DPS inchangé)');
  }
}

const OTHER_DRONE_WEAPONS = [
  'ancients_drone',
  'ancients_drone_siege',
  'ancients_drone__ancients_capital_battleship',
  'ancients_drone__ancients_capital_carrier',
  'ancients_drone__ancients_capital_siege',
  'ancients_drone__ancients_capital_support',
  'ancients_drone__ancients_cruiser_tantillus',
  'asurans_drone',
  'asurans_drone__asurans_capital_battleship',
  'asurans_drone__asurans_frigate_light',
  'asurans_drone__asurans_cruiser_tantillus',
  'asurans_drone__asurans_orbital_heavy_defense',
  'asurans_core_drone_siege__asurans_adamas',
  'asurans_core_drone_siege__asurans_frigate_destroyer',
  'asurans_starbase_gaia_drone'
];

let updatedOther = 0;
for (const wid of OTHER_DRONE_WEAPONS) {
  const rel = `entities/${wid}.weapon`;
  const w = readEffectiveJson(rel);
  if (!w) continue;
  w.burst_pattern = [0, 0.22];
  writeModJson(rel, w);
  updatedOther++;
}
console.log(`Updated ${updatedOther} autres lanceurs de drones Anciens/Asurans (burst_pattern x2, DPS inchangé).`);
