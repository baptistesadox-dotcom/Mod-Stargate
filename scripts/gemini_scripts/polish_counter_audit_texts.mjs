import fs from 'fs';
import path from 'path';

const L1 = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\mods\\SGR2_Lore_Overhaul';
const frPath = path.join(L1, 'localized_text', 'fr.localized_text');
const enPath = path.join(L1, 'localized_text', 'en.localized_text');

const fr = JSON.parse(fs.readFileSync(frPath, 'utf8'));
const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));

const SUPPLY_SYNC = [
  ['asurans_research_max_supply_0', 'I',   300,  "Bande Passante d'Essaim",    'Swarm Bandwidth'],
  ['asurans_research_max_supply_1', 'II',  600,  "Bande Passante d'Essaim",    'Swarm Bandwidth'],
  ['asurans_research_max_supply_2', 'III', 1020, "Bande Passante d'Essaim",    'Swarm Bandwidth'],
  ['asurans_research_max_supply_3', 'IV',  1450, "Bande Passante d'Essaim",    'Swarm Bandwidth'],
  ['asurans_research_max_supply_4', 'V',   1850, "Bande Passante d'Essaim",    'Swarm Bandwidth'],
  ['ori_research_max_supply_0',     'I',   330,  'Mobilisation de la Croisade','Crusade Mobilization'],
  ['ori_research_max_supply_1',     'II',  480,  'Mobilisation de la Croisade','Crusade Mobilization'],
  ['ori_research_max_supply_2',     'III', 840,  'Mobilisation de la Croisade','Crusade Mobilization'],
  ['ori_research_max_supply_3',     'IV',  1280, 'Mobilisation de la Croisade','Crusade Mobilization'],
  ['ori_research_max_supply_4',     'V',   1750, 'Mobilisation de la Croisade','Crusade Mobilization'],
  ['tauri_research_max_supply_0',   'I',   290,  'Flotte Homeworld Command',   'Homeworld Command Fleet'],
  ['tauri_research_max_supply_1',   'II',  560,  'Flotte Homeworld Command',   'Homeworld Command Fleet'],
  ['tauri_research_max_supply_2',   'III', 950,  'Flotte Homeworld Command',   'Homeworld Command Fleet'],
  ['tauri_research_max_supply_3',   'IV',  1400, 'Flotte Homeworld Command',   'Homeworld Command Fleet'],
  ['tauri_research_max_supply_4',   'V',   1800, 'Flotte Homeworld Command',   'Homeworld Command Fleet']
];

for (const [baseKey, rom, val, frTitle, enTitle] of SUPPLY_SYNC) {
  const valFr = String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const valEn = String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  fr[`${baseKey}_name`] = `${frTitle} ${rom} (${valFr} ravitaillement)`;
  fr[`${baseKey}_name_uppercase`] = `${frTitle.toUpperCase()} ${rom} (${valFr} RAVITAILLEMENT)`;
  en[`${baseKey}_name`] = `${enTitle} ${rom} (${valEn} Supply)`;
  en[`${baseKey}_name_uppercase`] = `${enTitle.toUpperCase()} ${rom} (${valEn} SUPPLY)`;
}

// Fix the 2 double-'1 ' typos in FR descriptions
fr['ori_research_max_supply_4_description'] = "Porte le ravitaillement Ori à son maximum canon de 1 750 (armada compacte de colosses).";
fr['tauri_research_max_supply_4_description'] = "Porte le ravitaillement maximal de la flotte Tau'ri à 1 800.";

// Check any remaining PlayerFactionDescription keys
for (const [k, v] of Object.entries(fr)) {
  if (k.startsWith('PlayerFactionDescription.')) {
    console.log('FR', k, '=>', v);
  }
}
for (const [k, v] of Object.entries(en)) {
  if (k.startsWith('PlayerFactionDescription.')) {
    console.log('EN', k, '=>', v);
  }
}

fs.writeFileSync(frPath, JSON.stringify(fr, null, 4) + '\n', 'utf8');
fs.writeFileSync(enPath, JSON.stringify(en, null, 4) + '\n', 'utf8');
console.log('Polished FR & EN localized_text successfully.');
