// node scripts/retours_2512/build.cjs [--write | --copie <dossier>] : rayons asgard des Tau'ri debloques par une recherche (idee de l'utilisateur, 25/12/2026, valeurs choisies par simulation).
// A lancer apres ship_abilities, retours_2212, ajouts_2312 et retours_2312. Rejouable.
'use strict';
const o = require('../research_effects/overlay.cjs'), { fs, path, assert, entity, revise, translate, phrases } = o;
const RAYON = /^tauri_(asgard|capital|achilles|bc305_asgard)_plasma_beam$|^tauri_sol_asgard_superbeam$/, CLE = 'tauri_research_asgard_beaming', P = entity('sgr_tauri', 'player');

// 1. Le rayon reste eteint jusqu'a la recherche. Inutile pour les vaisseaux qui l'exigent deja (Odyssee, Hammond...). Le Bastion orbital garde le sien : c'est sa seule arme.
const amont = (r, vus = new Set()) => { if (!vus.has(r)) { vus.add(r); for (const g of entity(r, 'research_subject').prerequisites || []) g.forEach(x => amont(x, vus)); } return vus; }, exige = u => (u.build?.prerequisites || []).some(g => g.some(r => amont(r).has(CLE)));
const AVEC = ['tauri_capital_achilles', 'tauri_capital_scorpion'], verrous = [];
// 2. L'Achille et le Scorpion attendent cette recherche : ils n'arrivent jamais sans leur arme principale.
for (const id of AVEC) revise(id, 'unit', u => { for (const g of u.build.prerequisites) if (!g.includes(CLE)) g.push(CLE); });
for (const id of P.buildable_units) { const u = entity(id, 'unit'); if (!u.weapons?.weapons.some(w => RAYON.test(w.weapon)) || exige(u)) continue; verrous.push(id); revise(id, 'unit', v => { for (const w of v.weapons.weapons) if (RAYON.test(w.weapon)) w.required_research_prerequisites = [[CLE]]; }); }

// 3. Canons du modele au-dessus, deja dans le mod : l'Ares tient sans son rayon, l'Achille et le Scorpion redressent le palier 3.
const monter = (id, de, vers, places) => revise(id, 'unit', u => { const L = u.weapons.weapons.filter(w => w.weapon === de || w.weapon === vers); assert(L.length >= Math.max(...places) + 1, id); places.forEach(i => { L[i].weapon = vers; }); if (u.ai.attack_target_type_groups_matching_weapon === de && !u.weapons.weapons.some(w => w.weapon === de)) u.ai.attack_target_type_groups_matching_weapon = vers; });
monter('tauri_cruiser_ares', 'tauri_railgun_heavy', 'tauri_railgun_heavy_2x', [0, 1]);
monter('tauri_capital_scorpion', 'tauri_railgun_heavy', 'tauri_railgun_heavy_2x', [0, 1]);
monter('tauri_capital_achilles', 'tauri_railgun_heavy_2x', 'tauri_railgun_heavy_3x', [0, 2]);   // un par flanc

// Rayon de l'Ares plus modeste (525 -> 290) : avec ses nouveaux canons, sa puissance totale reste celle d'avant une fois la recherche faite.
revise('tauri_asgard_plasma_beam', 'weapon', w => { w.damage = 290; });

// 4. L'ordinateur recherche aussi ces vaisseaux (jamais vus dans 13 parties relevees).
const IA = [['tauri_research_v7_tactical_frigates', 'tauri_research_railgun_0'], ['tauri_research_v7_cruiser_corps', 'tauri_research_era1_trinium_railguns'], ['tauri_research_v7_capital_fleet', CLE], ['tauri_research_v7_supercapital_heracles', 'tauri_research_asgard_legacy_beams']];
revise('sgr_tauri', 'player', p => { const L = p.ai.research_priorities; for (const [r, apres] of IA) if (!L.includes(r)) { assert(L.includes(apres), apres); L.splice(L.indexOf(apres) + 1, 0, r); } });

// 5. Textes.
const T = (id, fr, en) => { const d = entity(id, 'research_subject').description, [f, e] = phrases.map(p => p[d]); translate(d, fr(f), en(e)); };
const nom = entity(CLE, 'research_subject').name; translate(nom, 'Boucliers & Rayons Asgard', 'Asgard Shields & Beams'); translate(nom + '_uppercase', 'BOUCLIERS & RAYONS ASGARD', 'ASGARD SHIELDS & BEAMS');
const AJ = ["Débloque\n• Rayons Asgard de l'Arès\n• Achille et Scorpion (avec la Flotte Capitale Tau'ri Élargie)\n\n", "Unlocks\n• Asgard beams on the Ares\n• Achilles and Scorpion (with the Expanded Tau'ri Capital Fleet)\n\n"];
T(CLE, f => f.startsWith(AJ[0]) ? f : AJ[0] + f, e => e.startsWith(AJ[1]) ? e : AJ[1] + e);
T('tauri_research_v7_capital_fleet', f => f.replace('• Scorpion (protection)\n', '• Scorpion (protection, avec Boucliers & Rayons Asgard)\n').replace('• Achille (percée)\n', '• Achille (percée, avec Boucliers & Rayons Asgard)\n'), e => e.replace('• Scorpion (fleet protection)\n', '• Scorpion (fleet protection, with Asgard Shields & Beams)\n').replace('• Achilles (breakthrough)\n', '• Achilles (breakthrough, with Asgard Shields & Beams)\n'));
{ const d = entity(entity('tauri_cruiser_ares', 'unit').skin_groups[0].skins[0], 'unit_skin').skin_stages[0].gui.description, [f, e] = phrases.map(p => p[d]), A = [' Son rayon Asgard s’allume avec la recherche « Boucliers & Rayons Asgard ».', ' Its Asgard beam needs the Asgard Shields & Beams technology.']; translate(d, f.includes(A[0]) ? f : f + A[0], e.includes(A[1]) ? e : e + A[1]); }

const files = o.changes(); console.log(files.size + ' fichiers | rayons verrouilles :', verrous.join(' ')); for (const k of files.keys()) console.log('  ', k);
const i = process.argv.indexOf('--copie'); if (i > 0) for (const [k, v] of files) { const f = path.join(process.argv[i + 1], k); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v); }
if (process.argv.includes('--write') && files.size) console.log('Sauvegarde', o.write(files, 'rayons'));
