import fs from 'fs';
import path from 'path';

const MAIN_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul';
const SGR2_DIR = 'C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4286987';
const TSV_TAURI = 'C:/Users/bapti/Downloads/SGR2_Codex/B_Descriptions/descriptions_tauri.tsv';
const OUT_TSV = 'C:/Users/bapti/Downloads/SGR2_Audit_Gemini/descriptions_all_8_factions.tsv';

// Handcrafted bilingual tactical descriptions ("Rôle · Phrase 1. Phrase 2.")
// Grounded strictly in actual post-patch unit stats, weapons, hangars, and abilities.
const DESCRIPTIONS = {
  // =========================================================================
  // TAU'RI — EXTRAS (not in Codex's 51-row TSV)
  // =========================================================================
  tauri_bc304_description: {
    faction: 'sgr_tauri',
    fr: "Croiseur de bataille · Le BC-304 de série combine railguns lourds, missiles Mark IX, 2 escadrilles et téléportation d'ogives. Moins blindé que les vaisseaux amiraux, il gagne à frapper en appui d'une escorte.",
    en: "Battlecruiser · The production BC-304 combines heavy railguns, Mark IX missiles, 2 squadrons and warhead beaming. Lighter than flagship variants, it performs best with escort support."
  },
  tauri_constructor_description: {
    faction: 'sgr_tauri',
    fr: "Construction · Ce vaisseau bâtit vos structures orbitales en zone sécurisée. Désarmé et lent, il doit rester à l'abri des raids ennemis.",
    en: "Construction · This vessel builds your orbital structures in secured sectors. Unarmed and slow, keep it sheltered from enemy raiders."
  },
  tauri_civilian_midas_description: {
    faction: 'sgr_tauri',
    fr: "Commerce · Le cargo Midas relie vos ports commerciaux pour générer des crédits et des ressources. Sans défense propre, ses routes exigent des systèmes sûrs.",
    en: "Trade · The Midas freighter links your trade ports to generate credits and resources. Defenseless on its own, its routes require safe systems."
  },

  // =========================================================================
  // ANCIENS (LANTIENS) — 37 specs + 6 extras/empty-skin
  // =========================================================================
  ancients_frigate_scout_description: {
    faction: 'sgr_ancients',
    fr: "Reconnaissance · La sonde file à très haute vitesse et traverse les champs inhibiteurs grâce à son hyperpropulsion infaillible. Dépourvue d'armes, elle ne sert qu'à éclairer la carte.",
    en: "Reconnaissance · This high-speed probe slips past jump inhibitors with its unfailing hyperdrive. Completely unarmed, use it strictly for scouting."
  },
  ancients_frigate_colony_description: {
    faction: 'sgr_ancients',
    fr: "Colonisation · Le Genesis fonde rapidement vos avant-postes à faible coût en ravitaillement. Sans armement, envoyez une escorte nettoyer l'orbite avant son arrivée.",
    en: "Colonization · The Genesis settles outposts rapidly at low supply cost. Unarmed, send an escort to clear the orbit before it arrives."
  },
  ancients_corvette_covert_puddlejumper_description: {
    faction: 'sgr_ancients',
    fr: "Infiltration · Ce Puddle Jumper furtif approche sous camouflage et décoche ses drones à moyenne portée. Sa coque minuscule cède vite dès qu'il est détecté.",
    en: "Infiltration · This covert Puddle Jumper approaches under cloak and fires drones at medium range. Its tiny hull collapses quickly once revealed."
  },
  ancients_frigate_light_description: {
    faction: 'sgr_ancients',
    fr: "Escorte rapide · L'Atropos protège les alliés avec Escorte, soigne en urgence et peut se camoufler. Sa puissance de feu reste légère face aux croiseurs lourds.",
    en: "Fast escort · The Atropos shields allies with Escort, performs emergency triage and can cloak. Its firepower remains light against heavy cruisers."
  },
  ancients_frigate_destroyer_description: {
    faction: 'sgr_ancients',
    fr: "Guerre électronique · Le Dirou neutralise l'armement ennemi et déclenche des charges IEM à longue portée. Ses tirs directs sont modestes, alors employez-le en appui de vos croiseurs.",
    en: "Electronic warfare · The Dirou jams enemy weapons and fires EMP charges from long range. Its direct damage is modest, so deploy it behind your cruisers."
  },
  ancients_seedship_description: {
    faction: 'sgr_ancients',
    fr: "Soutien logistique · Le Munio rééquipe la flotte en campagne et repousse les chasseurs grâce à ses 20 canons défensifs. Peu armé contre les croiseurs, gardez-le derrière le front.",
    en: "Fleet logistics · The Munio refits ships in the field and fends off fighters with 20 point-defense guns. Lightly armed against cruisers, keep it behind the front."
  },
  ancients_cruiser_citadel_escort_description: {
    faction: 'sgr_ancients',
    fr: "Escorte de ligne · Cet escorteur délivre un feu nourri, assure la défense rapprochée et déploie des nuages de nanites réparateurs. Son bouclier moyen l'expose s'il mène seul l'assaut.",
    en: "Line escort · This escort brings brisk firepower, point defense and nanite repair clouds. Its moderate shields leave it exposed if it leads alone."
  },
  ancients_cruiser_tantillus_description: {
    faction: 'sgr_ancients',
    fr: "Soutien nanite · Le Tantillus répare la flotte, renforce le blindage allié et perturbe l'ennemi avec ses nanites instables. Peu offensif, il doit rester protégé au cœur de la formation.",
    en: "Nanite support · The Tantillus repairs nearby ships, hardens allied armor and disrupts foes with unstable nanites. Lightly armed, keep it protected inside the formation."
  },
  ancients_cruiser_legatus_description: {
    faction: 'sgr_ancients',
    fr: "Commandement · Le Legatus combine salves de drones et nuages de nanites pour soutenir et renforcer votre ligne. Moins résistant qu'un croiseur lourd, évitez de l'exposer en première ligne.",
    en: "Command support · The Legatus pairs drone salvos with nanite repair clouds to sustain your line. Lighter than a heavy cruiser, keep it off the front row."
  },
  ancients_cruiser_mirus_description: {
    faction: 'sgr_ancients',
    fr: "Soutien bouclier · Le Mirus recharge en urgence les boucliers alliés et fait détoner l'antimatière ennemie. Sa coque fine tombe vite une fois son puissant bouclier percé.",
    en: "Shield support · The Mirus restores allied shields in emergencies and detonates enemy antimatter. Its thin hull fails quickly once its strong shields drop."
  },
  ancients_battlecruiser_description: {
    faction: 'sgr_ancients',
    fr: "Croiseur de bataille · L'Excalibur aligne 6 escadrilles, 30 tourelles défensives, drones et bouclier absorbant. Son coût en ravitaillement élevé impose de le protéger des tirs concentrés.",
    en: "Battlecruiser · The Excalibur fields 6 squadrons, 30 point-defense turrets, drones and energy-absorbing shields. Its steep supply cost calls for careful focus-fire management."
  },
  ancients_aurora_description: {
    faction: 'sgr_ancients',
    fr: "Vaisseau de ligne · L'Aurora perce les formations avec ses rayons, essaims de drones, Surtension et 3 escadrilles. Très gourmand en ravitaillement, il excelle comme fer de lance appuyé par des soutiens.",
    en: "Line warship · The Aurora breaks formations with beams, drone swarms, Overcharge and 3 squadrons. Supply-heavy, it excels as a spearhead backed by support cruisers."
  },
  ancients_adamas_description: {
    faction: 'sgr_ancients',
    fr: "Artillerie lourde · L'Adamas pilonne les flottes à très longue portée avec son barrage de drones et son analyse de démolition. Très lent et sans hangar, il requiert une escorte mobile.",
    en: "Heavy artillery · The Adamas pounds fleets from extreme range with drone barrages and demolition analysis. Very slow and lacking hangars, it requires a mobile escort."
  },
  ancients_capital_colony_description: {
    faction: 'sgr_ancients',
    fr: "Expansion armée · L'Episcor colonise, éclaire les secteurs voisins et défend la tête de pont avec 23 tourelles défensives. Sa puissance de feu directe reste inférieure aux capitaux de ligne.",
    en: "Armed expansion · The Episcor settles worlds, scans nearby sectors and guards beachheads with 23 point-defense guns. Its direct firepower lags behind frontline capitals."
  },
  ancients_destiny_description: {
    faction: 'sgr_ancients',
    fr: "Explorateur unique · Le Destinée combine canons à plasma longue portée, 3 escadrilles et recharge solaire pour durer loin de ses bases. Un seul exemplaire peut opérer ; ménagez-le face aux titans.",
    en: "Unique explorer · Destiny pairs long-range plasma cannons, 3 squadrons and solar recharge for deep-space endurance. Only one can be fielded; avoid direct titan duels."
  },
  ancients_orion_description: {
    faction: 'sgr_ancients',
    fr: "Cuirassé à drones · L'Orion encaisse l'assaut sous son bouclier renforcé et réplique par rayons, drones et 2 escadrilles. Coûteux en ravitaillement, engagez-le au cœur de la bataille principale.",
    en: "Drone battleship · The Orion absorbs heavy fire under reinforced shields and strikes back with beams, drones and 2 squadrons. Supply-intensive, commit it to the main battle."
  },
  ancients_capital_carrier_description: {
    faction: 'sgr_ancients',
    fr: "Amiral de flotte · L'Aeolus multiplie la puissance des escadrilles, sature l'espace de 40 tourelles défensives et tire des essaims de drones. Son prix élevé le réserve aux flottes majeures.",
    en: "Fleet flagship · The Aeolus boosts fleet performance, screens space with 40 point-defense turrets and launches drone swarms. Its high cost reserves it for major fleets."
  },
  ancients_capital_support_description: {
    faction: 'sgr_ancients',
    fr: "Soutien capital · L'Imperium restaure les boucliers alliés, déploie des nanites corrosives et altère le combat avec son champ de flux. Moins dévastateur que l'Invictus, il décuple la survie de la flotte.",
    en: "Capital support · The Imperium restores allied shields, deploys corrosive nanites and shapes fights with Flux Field. Less lethal than the Invictus, it greatly extends fleet survival."
  },
  ancients_capital_siege_description: {
    faction: 'sgr_ancients',
    fr: "Siège capital · L'Ultionis rase les planètes, irradie les formations et polarise ses rayons à longue portée. Concentrez son feu sur les cibles fortifiées tout en couvrant ses flancs.",
    en: "Siege capital · The Ultionis razes planets, irradiates enemy groups and polarizes its long-range beams. Focus it on fortified targets while screening its flanks."
  },
  ancients_capital_battleship_description: {
    faction: 'sgr_ancients',
    fr: "Juggernaut · L'Invictus mène l'assaut avec la plus forte puissance de feu et la plus épaisse réserve de boucliers des capitaux anciens. Son énorme ravitaillement exige une économie solide.",
    en: "Juggernaut · The Invictus leads assaults with the heaviest firepower and deepest shields of any Ancient capital. Its massive supply cost demands a strong economy."
  },
  ancients_titan_atlantis_description: {
    faction: 'sgr_ancients',
    fr: "Cité-vaisseau · Atlantis protège toute la flotte sous son dôme de 50 000 points de bouclier, libère des vagues de drones et saute par moteur à vortex. Lente et sans tourelles défensives, escortez-la contre les essaims.",
    en: "City-ship · Atlantis shields the entire fleet under a 50,000-point dome, unleashes drone swarms and jumps via wormhole drive. Slow and lacking point defense, escort it against swarms."
  },
  ancients_starbase_description: {
    faction: 'sgr_ancients',
    fr: "Forteresse orbitale · La base stellaire Avalon verrouille un secteur avec son bouclier puissant, ses batteries et ses 3 escadrilles. Investissement majeur, réservez-la aux carrefours vitaux.",
    en: "Orbital fortress · The Avalon Starbase locks down a sector with strong shields, heavy batteries and 3 squadrons. A major investment, reserve it for vital chokepoints."
  },
  ancients_orbital_factory_frigate_description: {
    faction: 'sgr_ancients',
    fr: "Production · Ce chantier assemble corvettes, frégates, croiseurs et rééquipe la flotte de passage. Désarmé et sans bouclier, placez-le sous couverture défensive.",
    en: "Production · This shipyard builds corvettes, frigates and cruisers while refitting passing fleets. Unarmed and unshielded, place it behind your defenses."
  },
  ancients_orbital_factory_capital_description: {
    faction: 'sgr_ancients',
    fr: "Construction lourde · Ce chantier construit et rééquipe les vaisseaux capitaux des Anciens. Sans armes ni bouclier, installez-le sur une planète solidement défendue.",
    en: "Heavy construction · This shipyard builds and refits Ancient capital ships. With no weapons or shields, locate it in a well-defended orbit."
  },
  ancients_orbital_factory_titan_description: {
    faction: 'sgr_ancients',
    fr: "Construction de titan · Ce chantier dédié assemble la cité-vaisseau Atlantis. Coûteux et totalement désarmé, bâtissez-le loin du front.",
    en: "Titan construction · This dedicated yard assembles the Atlantis City-Ship. Costly and completely unarmed, construct it far behind the front."
  },
  ancients_orbital_factory_exotic_description: {
    faction: 'sgr_ancients',
    fr: "Synthèse exotique · Ce réacteur synthétise les ressources exotiques indispensables aux capitaux et technologies avancées. Sans défense propre, protégez-le en priorité.",
    en: "Exotic synthesis · This reactor synthesizes exotic resources required for capitals and advanced tech. Defenseless on its own, guard it closely."
  },
  ancients_orbital_culture_description: {
    faction: 'sgr_ancients',
    fr: "Influence · Ce relais subspatial projette votre culture vers les systèmes voisins. Fragile et désarmé, installez-le derrière une ligne de défense.",
    en: "Influence · This subspace relay projects your culture into neighboring systems. Fragile and unarmed, place it behind a defensive screen."
  },
  ancients_orbital_trade_port_description: {
    faction: 'sgr_ancients',
    fr: "Commerce · Ce port génère des revenus commerciaux réguliers pour financer votre flotte d'élite. Sans armes ni bouclier, privilégiez les mondes sûrs.",
    en: "Trade · This port generates steady trade income to fund your elite fleet. With no weapons or shields, build it in safe systems."
  },
  ancients_orbital_repair_platform_description: {
    faction: 'sgr_ancients',
    fr: "Réparation · Cette plateforme répare les coques alliées et diffuse votre influence locale. Désarmée, placez-la en retrait derrière vos batteries orbitales.",
    en: "Repairs · This platform repairs nearby allied hulls while spreading local culture. Unarmed, position it behind your orbital batteries."
  },
  ancients_orbital_drone_defense_description: {
    faction: 'sgr_ancients',
    fr: "Défense à drones · Cette plateforme protège l'orbite par salves de drones à longue portée et essaims défensifs. Sans tourelles antiaériennes, associez-la à une baie de hangars.",
    en: "Drone defense · This platform guards orbits with long-range drone salvos and defensive swarms. Lacking point defense, pair it with a hangar bay."
  },
  ancients_orbital_hangar_defense_description: {
    faction: 'sgr_ancients',
    fr: "Couverture aérienne · Cette baie lance 3 escadrilles et intercepte les missiles grâce à ses 9 tourelles défensives. Adossez-la à des batteries lourdes contre les vaisseaux capitaux.",
    en: "Fighter cover · This bay launches 3 squadrons and intercepts missiles with 9 point-defense guns. Back it with heavy batteries against capital ships."
  },
  ancients_orbital_lagrangian_description: {
    faction: 'sgr_ancients',
    fr: "Artillerie orbitale · Le satellite de Lagrange frappe à 16 000 m avec son faisceau lourd et ses essaims de drones. Peu protégé au corps à corps, couvrez-le par des défenses rapprochées.",
    en: "Orbital artillery · The Lagrangian satellite fires beams and drone swarms out to 16,000 range. Vulnerable up close, screen it with close-range defenses."
  },
  ancients_orbital_spacegate_description: {
    faction: 'sgr_ancients',
    fr: "Transit instantané · Cette Porte spatiale relie instantanément vos secteurs équipés pour redéployer vos flottes. Fragile et désarmée, défendez toujours son orbite.",
    en: "Instant transit · This orbital Stargate links equipped sectors for rapid fleet redeployment. Fragile and unarmed, always defend its orbit."
  },
  ancients_dakara_superweapon_description: {
    faction: 'sgr_ancients',
    fr: "Super-arme · Le relais de Dakara projette une onde de désintégration moléculaire sur les mondes ennemis. Sa défense locale reste faible ; construisez-le au cœur de votre empire.",
    en: "Superweapon · The Dakara relay projects a molecular disintegration wave across enemy worlds. Its local guns are weak, so build it deep inside your empire."
  },
  ancients_puddlejumper_description: {
    faction: 'sgr_ancients',
    fr: "Assaut à drones · Déployé par paire, le Puddle Jumper perce les boucliers ennemis avec ses drones perforants. Moins rapide qu'un intercepteur pur, couvrez-le contre les chasseurs adverses.",
    en: "Drone strike · Deployed in pairs, the Puddle Jumper punches through enemy shields with piercing drones. Slower than pure interceptors, screen it against hostile fighters."
  },
  ancients_shuttle_description: {
    faction: 'sgr_ancients',
    fr: "Escorte légère · Déployée par paire, la navette des Anciens intercepte les bombardiers et harcèle les escadrilles ennemies. Sa faible coque impose d'éviter les murs antiaériens.",
    en: "Light escort · Deployed in pairs, the Ancient shuttle intercepts bombers and harries enemy squadrons. Its light hull should stay clear of heavy flak."
  },
  ancients_frigate_constructor_description: {
    faction: 'sgr_ancients',
    fr: "Construction · Ce vaisseau assemble les infrastructures orbitales des Anciens. Sans arme ni bouclier lourd, ne l'envoyez qu'en orbite sécurisée.",
    en: "Construction · This vessel builds Ancient orbital infrastructure. Unarmed and lightly protected, send it only into secured orbits."
  },
  ancients_frigate_tradeship_description: {
    faction: 'sgr_ancients',
    fr: "Commerce · Ce transporteur assure les liaisons entre vos ports commerciaux pour soutenir votre économie. Désarmé, il dépend de la sécurité de vos lignes.",
    en: "Trade · This transport links your trade ports to sustain your economy. Unarmed, it relies on secure space lanes."
  },

  // Shared vanilla structure keys reused by Ancients / Asgard (kept Stargate-neutral)
  trader_crystal_extractor_structure_description: {
    faction: 'sgr_ancients',
    fr: "Extraction · Cet extracteur récolte le cristal orbital indispensable aux recherches et vaisseaux avancés. Désarmé et sans bouclier, patrouillez les gisements exposés.",
    en: "Mining · This extractor harvests orbital crystal needed for research and advanced ships. Unarmed and unshielded, patrol exposed deposits."
  },
  trader_metal_extractor_structure_description: {
    faction: 'sgr_ancients',
    fr: "Extraction · Cet extracteur fournit le métal nécessaire à vos chantiers et fortifications. Sans défense propre, il tombe vite face aux pillards.",
    en: "Mining · This extractor supplies the metal needed for shipyards and fortifications. With no defenses of its own, it falls quickly to raiders."
  },
  trader_civilian_research_lab_structure_description: {
    faction: 'sgr_ancients',
    fr: "Recherche civile · Cette station débloque les paliers de recherche civile et logistique. Désarmée, placez-la sur une planète protégée.",
    en: "Civilian research · This station unlocks civilian and logistics research tiers. Unarmed, place it on a well-protected world."
  },
  trader_military_research_lab_structure_description: {
    faction: 'sgr_ancients',
    fr: "Recherche militaire · Cette station ouvre les technologies d'armement et de flotte. Sans armes ni bouclier, installez-la loin des axes de raid.",
    en: "Military research · This station unlocks weapons and fleet technologies. With no weapons or shields, build it away from raid corridors."
  },
  trader_phase_jump_inhibitor_structure_description: {
    faction: 'sgr_ancients',
    fr: "Interdiction · Cet inhibiteur empêche les flottes ennemies de fuir en hyperespace. Désarmé, entourez-le de batteries pour détruire les navires piégés.",
    en: "Interdiction · This inhibitor prevents enemy fleets from escaping into hyperspace. Unarmed, surround it with batteries to destroy trapped ships."
  },
  advent_crystal_extractor_structure_description: {
    faction: 'sgr_asgard',
    fr: "Extraction · Cet extracteur protégé par bouclier récolte le cristal orbital pour vos recherches. Désarmé, il a besoin d'une patrouille si le secteur est menacé.",
    en: "Mining · This shielded extractor harvests orbital crystal for your research. Unarmed, it needs patrols if the sector is contested."
  },
  advent_metal_extractor_structure_description: {
    faction: 'sgr_asgard',
    fr: "Extraction · Cet extracteur protégé par bouclier alimente vos chantiers en métal. Sans armes, gardez une escorte à portée dans les systèmes frontaliers.",
    en: "Mining · This shielded extractor feeds metal to your shipyards. Unarmed, keep an escort within reach in border systems."
  },

  // =========================================================================
  // ASGARD — 35 specs (minus 2 shared advent extractors above) + 1 starbase
  // =========================================================================
  asgard_corvette_scout_description: {
    faction: 'sgr_asgard',
    fr: "Reconnaissance · Cette sonde ultra-rapide cartographie les systèmes et stabilise le saut subspatial. Désarmée, retirez-la dès que son bouclier est entamé.",
    en: "Reconnaissance · This ultra-fast probe charts systems and stabilizes subspace jumps. Unarmed, pull it back as soon as its shields take fire."
  },
  asgard_frigate_colony_description: {
    faction: 'sgr_asgard',
    fr: "Colonisation · Le vaisseau-semeur colonise rapidement sous un solide bouclier de 4 390 points. Totalement désarmé, envoyez une escorte sécuriser la planète avant son arrivée.",
    en: "Colonization · The Seed Ship settles worlds swiftly under a sturdy 4,390-point shield. Completely unarmed, clear the planet with an escort first."
  },
  asgard_frigate_light_description: {
    faction: 'sgr_asgard',
    fr: "Éclaireur armé · La Valkyrie file à haute vitesse pour harceler les cibles légères sous son bouclier. Sa coque fragile et son canon modeste cèdent vite face aux croiseurs.",
    en: "Fast skirmisher · The Valkyrie races in to harass light targets under its shields. Its fragile hull and modest gun fall quickly to cruisers."
  },
  asgard_frigate_long_range_description: {
    faction: 'sgr_asgard',
    fr: "Appui ionique · La Gungnir engage les ennemis à longue portée avec ses canons à ions et un tir défensif. Maintenez la distance, car sa coque cède vite au corps à corps.",
    en: "Ion support · The Gungnir engages from long range with ion cannons and point defense. Keep your distance, as its hull fails quickly up close."
  },
  asgard_frigate_antifighter_description: {
    faction: 'sgr_asgard',
    fr: "Escorte antiaérienne · L'Hermod protège les flottes Asgard sans hangar en balayant chasseurs, missiles et corvettes. Reculez-le si des vaisseaux lourds concentrent leur feu sur lui.",
    en: "Anti-fighter escort · The Hermod guards hangarless Asgard fleets by sweeping fighters, missiles and corvettes. Pull it back if heavy ships focus fire on it."
  },
  asgard_cruiser_vanir_description: {
    faction: 'sgr_asgard',
    fr: "Perturbation · Le Loki neutralise les cibles, esquive en phase et usurpe les systèmes adverses. Peu résistant une fois son bouclier épuisé, frappez par surprise.",
    en: "Disruption · The Loki disables targets, phase-evades fire and hijacks enemy systems. Fragile once its shields drop, strike from ambush."
  },
  asgard_cruiser_eir_description: {
    faction: 'sgr_asgard',
    fr: "Soutien bouclier · L'Eir restaure les boucliers alliés et transfère son énergie au cœur du combat. Peu armé, gardez-le derrière vos croiseurs lourds et capitaux.",
    en: "Shield support · The Eir restores allied shields and transfers energy mid-battle. Lightly armed, keep it behind your heavy cruisers and capitals."
  },
  asgard_cruiser_siege_description: {
    faction: 'sgr_asgard',
    fr: "Siège longue portée · Le Jotunn détruit défenses et cibles lourdes à 8 500 m grâce à ses rayons. Son bouclier plus léger que le Mjolnir impose de le garder en seconde ligne.",
    en: "Long-range siege · The Jotunn destroys defenses and heavy targets from 8,500 range with beams. Lighter-shielded than the Mjolnir, keep it on the second line."
  },
  asgard_cruiser_vanir_raider_description: {
    faction: 'sgr_asgard',
    fr: "Raid tactique · Ce croiseur Vanir harcèle l'arrière-garde avec ses décharges neutralisantes et son évasion phasique. Sans défense rapprochée, évitez les nuées de chasseurs.",
    en: "Tactical raider · This Vanir cruiser raids rear lines with disabling discharges and phase evasion. Lacking point defense, steer clear of fighter swarms."
  },
  asgard_cruiser_forseti_description: {
    faction: 'sgr_asgard',
    fr: "Soutien polyvalent · Le Forseti allie restauration de bouclier, transfert d'énergie et armement ionique honorable. Plus endurant que l'Eir, il accompagne vos groupes d'assaut.",
    en: "Versatile support · The Forseti combines shield restoration, energy transfer and solid ion firepower. Tougher than the Eir, it keeps pace with assault groups."
  },
  asgard_cruiser_heavy_description: {
    faction: 'sgr_asgard',
    fr: "Ligne de bataille · Le Mjolnir encaisse l'assaut sous son fort bouclier et propage ses décharges ioniques dans les formations. Sa coque fine exige de le replier avant rupture complète.",
    en: "Battle line · The Mjolnir absorbs fire under thick shields and arcs ion discharges across enemy groups. Its thin hull calls for a retreat before shields collapse."
  },
  asgard_cruiser_freyr_description: {
    faction: 'sgr_asgard',
    fr: "Croiseur de fortification · Le Freyr tient les positions clés avec sa coque renforcée, ses canons à ions et ses décharges propagatives. Plus coûteux en ravitaillement, il ancre votre ligne.",
    en: "Fortification cruiser · The Freyr anchors key positions with reinforced hull, ion cannons and chaining discharges. Higher in supply cost, use it to hold the line."
  },
  asgard_capital_odin_description: {
    faction: 'sgr_asgard',
    fr: "Expansion et soutien · L'Odin colonise, répare la flotte, régénère les boucliers et rallie vos vaisseaux. Moins armé que l'O'Neill, il sécurise l'ouverture de partie.",
    en: "Expansion support · The Odin settles worlds, repairs ships, regenerates shields and rallies your fleet. Lighter-gunned than the O'Neill, it excels in the early game."
  },
  asgard_capital_danieljackson_description: {
    faction: 'sgr_asgard',
    fr: "Contrôle temporel · Le Kvasir immobilise les ennemis par dilatation temporelle, impulsion IEM et siphon d'antimatière. Sa coque très fine impose de le couvrir pendant ses manœuvres.",
    en: "Time control · The Kvasir locks enemies down with time dilation, EMP blasts and antimatter drain. Its thin hull needs protection while casting."
  },
  asgard_capital_heimdall_description: {
    faction: 'sgr_asgard',
    fr: "Contre-mesures · Le Heimdall brouille l'armement ennemi, magnétise les projectiles et peut interrompre l'assaut avec Cessation. Maintenez ses boucliers actifs pour prolonger son contrôle.",
    en: "Countermeasures · The Heimdall jams enemy weapons, magnetizes incoming fire and halts assaults with Cessation. Keep its shields up to sustain its control."
  },
  asgard_capital_beliskner_description: {
    faction: 'sgr_asgard',
    fr: "Percée ionique · Le Beliskner abat les boucliers adverses, déclenche un barrage laser et déconstruit les défenses ennemies. Rapide mais fragile sans bouclier, évitez l'encerclement.",
    en: "Ion breakthrough · The Beliskner strips enemy shields, fires laser barrages and deconstructs hostile defenses. Fast yet fragile unshielded, avoid encirclement."
  },
  asgard_capital_tyr_description: {
    faction: 'sgr_asgard',
    fr: "Dreadnought à faisceaux · Le Tyr frappe à 8 500 m avec ses rayons à plasma, altère les tirs adverses et déclenche Détonation. Escortez-le contre les essaims de bombardiers.",
    en: "Beam dreadnought · The Tyr strikes from 8,500 range with plasma beams, disrupts fire and triggers Detonation. Escort it against bomber swarms."
  },
  asgard_capital_oneill_description: {
    faction: 'sgr_asgard',
    fr: "Cuirassé d'élite · L'O'Neill combine boucliers massifs, salve ionique, suppression et annihilation d'essaim. Sa vitesse élevée permet de dicter l'engagement face aux capitaux lourds.",
    en: "Elite battleship · The O'Neill pairs massive shields with ion salvos, suppression and swarm annihilation. High speed lets it dictate engagements against heavy capitals."
  },
  asgard_capital_oneill_mk2_description: {
    faction: 'sgr_asgard',
    fr: "Cuirassé plasma · L'O'Neill Mk II ajoute des rayons à plasma longue portée et un blindage supérieur au châssis O'Neill. Coûteux en ravitaillement, engagez-le contre les capitaux et titans adverses.",
    en: "Plasma battleship · The O'Neill Mk II adds long-range plasma beams and heavier armor to the O'Neill hull. Supply-heavy, pit it against enemy capitals and titans."
  },
  asgard_titan_thor_description: {
    faction: 'sgr_asgard',
    fr: "Colosse plasma · Le Ragnarok déchaîne 23 400 points de bouclier, rayons dévastateurs, décimation de flotte et déflagration temporelle. Sans hangar, entourez-le d'escorteurs antiaériens.",
    en: "Plasma colossus · The Ragnarok fields 23,400 shields, devastating beams, fleet decimation and temporal blasts. With no hangars, surround it with anti-fighter escorts."
  },
  asgard_starbase_description: {
    faction: 'sgr_asgard',
    fr: "Forteresse bouclier · La station Valhalla défend un secteur clé derrière 37 500 points de bouclier et des batteries ioniques lourdes. Sans hangar propre, appuyez-la par des frégates Hermod.",
    en: "Shield fortress · Valhalla Station guards key sectors behind 37,500 shields and heavy ion batteries. With no hangars of its own, back it up with Hermod frigates."
  },
  asgard_orbital_factory_frigate_description: {
    faction: 'sgr_asgard',
    fr: "Production · Ce chantier protégé par bouclier assemble vos corvettes, frégates et croiseurs. Sans armes, placez-le à portée de vos défenses ioniques.",
    en: "Production · This shielded yard builds your corvettes, frigates and cruisers. Unarmed, keep it covered by your ion defenses."
  },
  asgard_orbital_factory_capital_description: {
    faction: 'sgr_asgard',
    fr: "Construction lourde · Ce chantier construit et modernise vos vaisseaux-mères et cuirassés Asgard. Désarmé malgré son fort bouclier, protégez son orbite.",
    en: "Heavy construction · This yard builds and refits Asgard motherships and battleships. Unarmed despite strong shields, keep its orbit defended."
  },
  asgard_orbital_factory_titan_description: {
    faction: 'sgr_asgard',
    fr: "Construction de titan · Ce chantier assemble le colosse Ragnarok et modernise la flotte. Sans armement, bâtissez-le sur un monde intérieur sécurisé.",
    en: "Titan construction · This yard assembles the Ragnarok Colossus and refits ships. Unarmed, build it on a secure core world."
  },
  asgard_orbital_lab_civilian_description: {
    faction: 'sgr_asgard',
    fr: "Recherche civile · Ce laboratoire ouvre les technologies civiles, diplomatiques et économiques Asgard. Désarmé, comptez sur ses défenses locales pour repousser les raids.",
    en: "Civilian research · This lab unlocks Asgard civilian, diplomatic and economic technologies. Unarmed, rely on local defenses to repel raiders."
  },
  asgard_orbital_lab_military_description: {
    faction: 'sgr_asgard',
    fr: "Recherche militaire · Ce laboratoire donne accès aux rayons à plasma, boucliers avancés et cuirassés Asgard. Sans armes, placez-le derrière vos sentinelles.",
    en: "Military research · This lab unlocks plasma beams, advanced shields and Asgard battleships. Unarmed, position it behind your sentinels."
  },
  asgard_orbital_culture_description: {
    faction: 'sgr_asgard',
    fr: "Influence · Cet émetteur subspatial diffuse votre culture et renforce la cohésion des systèmes voisins. Désarmé, protégez-le aux frontières.",
    en: "Influence · This subspace transmitter spreads your culture and stabilizes neighboring systems. Unarmed, guard it on border worlds."
  },
  asgard_orbital_factory_exotic_description: {
    faction: 'sgr_asgard',
    fr: "Raffinage · Cette raffinerie protégée par 10 000 points de bouclier produit les exotiques requis par vos cuirassés. Désarmée, installez-la en secteur sûr.",
    en: "Refining · Protected by 10,000 shields, this refinery produces exotics for your battleships. Unarmed, build it in a safe sector."
  },
  asgard_orbital_beam_defense_description: {
    faction: 'sgr_asgard',
    fr: "Défense ionique · Cette plateforme tire à 10 000 m et intercepte les projectiles avec 8 tourelles défensives. Sa coque fine cède vite une fois le bouclier percé.",
    en: "Ion defense · This platform fires out to 10,000 range and intercepts ordnance with 8 point-defense guns. Its thin hull breaks quickly once shields fall."
  },
  asgard_orbital_repair_platform_description: {
    faction: 'sgr_asgard',
    fr: "Réparation · Cette plateforme reconstruit les coques endommagées autour d'elle. Désarmée, placez-la en retrait derrière vos défenses ioniques.",
    en: "Repairs · This platform reconstructs damaged allied hulls nearby. Unarmed, position it behind your ion defenses."
  },
  asgard_orbital_shield_regenerator_description: {
    faction: 'sgr_asgard',
    fr: "Recharge tactique · Ce régénérateur recharge rapidement les boucliers des défenseurs Asgard en combat. Sans armes, associez-le à vos batteries et sentinelles.",
    en: "Shield recharge · This regenerator rapidly restores Asgard defenders' shields under fire. Unarmed, pair it with batteries and sentinels."
  },
  asgard_orbital_shield_emitter_description: {
    faction: 'sgr_asgard',
    fr: "Protection de zone · Cet émetteur projette un bouclier tactique qui réduit les dégâts subis par vos défenses proches. Placez-le à l'abri derrière vos lignes de tir.",
    en: "Area shielding · This emitter projects a tactical shield that mitigates damage to nearby defenses. Place it sheltered behind your firing line."
  },
  asgard_orbital_sentinel_description: {
    faction: 'sgr_asgard',
    fr: "Bastion planétaire · La Sentinelle déploie un réseau de bouclier planétaire, bloque l'hyperespace et tire à 10 000 m sous 25 000 points de bouclier. Coûteuse, réservez-la aux mondes vitaux.",
    en: "Planetary bastion · The Sentinel deploys a planetary shield grid, disrupts hyperspace and fires to 10,000 range behind 25,000 shields. Costly, reserve it for vital worlds."
  },
  asgard_orbital_jump_inhibitor_description: {
    faction: 'sgr_asgard',
    fr: "Interdiction · Cet inhibiteur crée un puits gravitationnel infranchissable qui piège les flottes hostiles. Désarmé, encadrez-le de batteries ioniques pour achever l'ennemi.",
    en: "Interdiction · This inhibitor creates an inescapable gravity well that traps hostile fleets. Unarmed, flank it with ion batteries to finish trapped foes."
  },

  // =========================================================================
  // GOA'ULD & BA'AL — 28 specs + 2 extras/empty-skin
  // =========================================================================
  goauld_corvette_scout_description: {
    faction: 'sgr_goauld',
    fr: "Reconnaissance furtive · Cet éclaireur se camoufle et traverse les systèmes grâce à son hyperpropulseur blindé. Totalement désarmé, évitez tout combat direct.",
    en: "Stealth scout · This scout cloaks and crosses contested space with an armored hyperdrive. Completely unarmed, avoid all direct combat."
  },
  goauld_corvette_teltak_description: {
    faction: 'sgr_goauld',
    fr: "Harcèlement · Le Tel'tak forme des escadrons rapides et peu coûteux pour chasser les éclaireurs et harceler les extracteurs. Sa coque légère fond face aux croiseurs.",
    en: "Harassment · The Tel'tak forms fast, cheap packs to hunt scouts and raid extractors. Its light hull melts under cruiser fire."
  },
  goauld_corvette_alkesh_description: {
    faction: 'sgr_goauld',
    fr: "Bombardier moyen · L'Al'kesh pilonne frégates et structures avec ses bombes à plasma à moyenne portée. Trop lent pour semer les intercepteurs, escortez-le en masse.",
    en: "Medium bomber · The Al'kesh pounds frigates and structures with medium-range plasma bombs. Too slow to outrun interceptors, field it with cover."
  },
  goauld_frigate_utility1_description: {
    faction: 'sgr_goauld',
    fr: "Sabotage et soutien · La frégate Atum répare les systèmes, infiltre les équipages ennemis et brise leur moral. Son armement léger impose de la garder derrière vos Ha'tak.",
    en: "Sabotage & support · The Atum repairs systems, infiltrates enemy crews and breaks morale. Its light guns require keeping it behind your Ha'taks."
  },
  goauld_cruiser_colony_description: {
    faction: 'sgr_goauld',
    fr: "Conquête · Ce vaisseau colonise les mondes tout en tirant au plasma jusqu'à 8 000 m. Plus robuste qu'une frégate coloniale classique, il reste vulnérable face aux croiseurs lourds.",
    en: "Conquest · This vessel colonizes worlds while firing plasma out to 8,000 range. Sturdier than a standard colony frigate, it still yields to heavy cruisers."
  },
  goauld_cruiser_antifighter_description: {
    faction: 'sgr_goauld',
    fr: "Escorte et usine mobile · Le Lun'tak abat les chasseurs avec 12 tourelles défensives et assemble des corvettes sur le front. Peu efficace contre les capitaux, protégez-le par des Ha'tak.",
    en: "Escort & mobile yard · The Lun'tak shreds fighters with 12 point-defense turrets and builds corvettes on the front. Weak against capitals, screen it with Ha'taks."
  },
  goauld_cruiser_jantak_description: {
    faction: 'sgr_goauld',
    fr: "Artillerie ionique · Ce croiseur pilonne les cibles à 10 000 m et déclenche des décharges ioniques contre les boucliers. Sans défense rapprochée, maintenez-le loin des chasseurs.",
    en: "Ion artillery · This cruiser bombards targets from 10,000 range and fires shield-draining ion discharges. Lacking point defense, keep it away from fighters."
  },
  goauld_cruiser_kull_assault_description: {
    faction: 'sgr_goauld',
    fr: "Assaut blindé · Le croiseur Kull résiste sous un épais blindage et frappe à 9 500 m avec sa décharge ionique. Sa cadence de feu modeste appelle des Ha'tak pour achever la cible.",
    en: "Armored assault · The Kull cruiser endures heavy fire under thick armor and strikes from 9,500 range with ion discharges. Pair it with Ha'taks to finish targets."
  },
  goauld_cruiser_hatak_description: {
    faction: 'sgr_goauld',
    fr: "Croiseur de ligne · Le Ha'tak constitue l'épine dorsale goa'uld avec ses batteries à plasma et ses 2 escadrilles de Planeurs. Dépourvu de tourelles antiaériennes, combinez-le avec des Lun'tak.",
    en: "Line cruiser · The Ha'tak forms the Goa'uld backbone with heavy plasma batteries and 2 Glider squadrons. Lacking point defense, pair it with Lun'tak escorts."
  },
  goauld_cruiser_hatak_anubis_description: {
    faction: 'sgr_goauld',
    fr: "Ha'tak amélioré · Le Ha'tak Lourd d'Anubis renforce coque, boucliers et puissance de feu tout en conservant 2 escadrilles. Plus coûteux en ravitaillement, il domine les duels de croiseurs.",
    en: "Upgraded Ha'tak · Anubis's Heavy Ha'tak boosts hull, shields and plasma firepower while keeping 2 squadrons. Higher in supply cost, it dominates cruiser duels."
  },
  goauld_capital_ra_description: {
    faction: 'sgr_goauld',
    fr: "Amiral d'expansion · Le vaisseau-mère de Ra colonise, sanctifie les mondes, coordonne la flotte et libère la Colère des Dieux. Unique et polyvalent, évitez de l'exposer seul aux cuirassés lourds.",
    en: "Expansion flagship · Ra's Mothership settles worlds, sanctifies planets, coordinates fleets and unleashes Wrath of the Gods. Unique and versatile, keep it out of heavy duels alone."
  },
  goauld_capital_carrier_description: {
    faction: 'sgr_goauld',
    fr: "Commandement et blocus · Le vaisseau-mère d'Osiris impose le blocus planétaire, dope les escadrilles et protège la ligne par le Bouclier du Pharaon. Gardez-le en appui de vos Ha'tak.",
    en: "Command & blockade · Osiris's Mothership blockades planets, empowers squadrons and shields the line with Pharaoh's Shield. Keep it supporting your Ha'taks."
  },
  goauld_capital_sokar_description: {
    faction: 'sgr_goauld',
    fr: "Assaut impitoyable · Le vaisseau-mère de Sokar affaiblit l'ennemi par sa présence maléfique, ouvre un vortex infernal et tranche les coques au rayon mortel. Unique, couvrez-le contre les bombardiers.",
    en: "Ruthless assault · Sokar's Mothership weakens foes with Malevolent Presence, tears open a hellish vortex and slices hulls with its death beam. Unique, screen it from bombers."
  },
  goauld_capital_apophis_description: {
    faction: 'sgr_goauld',
    fr: "Super-vaisseau-mère · Le vaisseau d'Apophis cumule boucliers massifs, 2 escadrilles, neutralisation des boucliers et bombardement de flotte. Très lourd en ravitaillement, il mène l'offensive principale.",
    en: "Super-mothership · Apophis's flagship packs massive shields, 2 squadrons, shield neutralization and fleet bombardment. Heavy on supply, commit it to the main push."
  },
  goauld_titan_anubis_description: {
    faction: 'sgr_goauld',
    fr: "Titan dévastateur · Le vaisseau-mère d'Anubis libère plus de 1 000 DPS au plasma, moissonne l'énergie et pulvérise les formations par Oblitération. Son bouclier reste plus mince que celui d'Atlantis ; escortez-le.",
    en: "Devastating titan · Anubis's Mothership unleashes over 1,000 plasma DPS, harvests energy and shatters lines with Obliteration. Its shields are thinner than Atlantis's; escort it."
  },
  goauld_titan_baal_description: {
    faction: 'sgr_goauld_baal',
    fr: "Titan gravitationnel · Le vaisseau-mère de Ba'al protège son avance par un bouclier gravitationnel et écrase les groupes ennemis à la bombe à gravitons. Engagez-le au centre pour maximiser son impact.",
    en: "Gravitational titan · Ba'al's Mothership advances behind a Gravity Shield and crushes enemy clusters with Graviton Bombs. Commit it centrally to maximize area impact."
  },
  goauld_starbase_description: {
    faction: 'sgr_goauld',
    fr: "Forteresse Sommet · Cette base stellaire déploie 6 escadrilles, 30 tourelles défensives, un feu plasma massif et commerce en orbite. Elle verrouille un secteur tout en freinant l'hyperespace ennemi.",
    en: "Summit fortress · This starbase fields 6 squadrons, 30 point-defense guns, heavy plasma fire and orbital trade. It locks down sectors while destabilizing hostile hyperspace."
  },
  goauld_interceptor_deathglider_description: {
    faction: 'sgr_goauld',
    fr: "Chasseur d'essaim · Déployé par escadrilles de 5, le Planeur de la mort harcèle chasseurs et bombardiers en surnombre. Très fragile individuellement, évitez les murs antiaériens.",
    en: "Swarm fighter · Deployed in squadrons of 5, the Death Glider overwhelms fighters and bombers with numbers. Individually fragile, keep it clear of heavy flak."
  },
  goauld_trade_ship_description: {
    faction: 'sgr_goauld',
    fr: "Tribut commercial · Ce cargo achemine les richesses entre vos comptoirs goa'uld. Désarmé, sécurisez ses routes contre les pirates et raids.",
    en: "Trade tribute · This freighter ferries wealth between your Goa'uld tradeports. Unarmed, guard its lanes against pirates and raiders."
  },
  goauld_orbital_factory_frigate_description: {
    faction: 'sgr_goauld',
    fr: "Production · Ce chantier produit Tel'tak, Al'kesh, frégates et croiseurs Ha'tak tout en rééquipant la flotte. Désarmé et sans bouclier, protégez-le par des défenses orbitales.",
    en: "Production · This yard builds Tel'taks, Al'kesh, frigates and Ha'tak cruisers while refitting ships. Unarmed and unshielded, cover it with orbital defenses."
  },
  goauld_orbital_factory_capital_description: {
    faction: 'sgr_goauld',
    fr: "Construction lourde · Ce chantier assemble et rééquipe les grands vaisseaux-mères des Grands Maîtres. Robuste mais sans armes, installez-le sur un bastion arrière.",
    en: "Heavy construction · This yard builds and refits System Lord motherships. Sturdy yet unarmed, place it in a fortified rear sector."
  },
  goauld_orbital_factory_titan_description: {
    faction: 'sgr_goauld',
    fr: "Construction de titan · Ce chantier massif érige le vaisseau-mère d'Anubis ou de Ba'al. Totalement désarmé, bâtissez-le loin des raids ennemis.",
    en: "Titan construction · This massive yard constructs the Anubis or Ba'al Mothership. Completely unarmed, place it far from enemy raids."
  },
  goauld_orbital_lab_civilian_description: {
    faction: 'sgr_goauld',
    fr: "Recherche civile · Ce laboratoire débloque les technologies d'exploitation, de diplomatie et d'économie goa'uld. Sans armes ni bouclier, évitez les avant-postes isolés.",
    en: "Civilian research · This lab unlocks Goa'uld economic, exploitation and diplomatic tech. Unarmed and unshielded, avoid isolated outposts."
  },
  goauld_orbital_lab_military_description: {
    faction: 'sgr_goauld',
    fr: "Recherche militaire · Ce laboratoire ouvre les doctrines d'armement plasma, de guerriers Kull et de vaisseaux-mères. Désarmé, placez-le en orbite défendue.",
    en: "Military research · This lab unlocks plasma weaponry, Kull doctrines and mothership programs. Unarmed, build it in a defended orbit."
  },
  goauld_orbital_culture_description: {
    faction: 'sgr_goauld',
    fr: "Propagande et interdiction · Cette station diffuse l'autorité des Grands Maîtres et perturbe les sauts de phase hostiles. Désarmée, adossez-la à vos batteries à plasma.",
    en: "Propaganda & interdiction · This station spreads System Lord authority and disrupts enemy phase jumps. Unarmed, back it with plasma batteries."
  },
  goauld_orbital_tradeport_description: {
    faction: 'sgr_goauld',
    fr: "Commerce · Ce comptoir organise les convois de tribut pour financer vos flottes de Ha'tak. Sans armes ni bouclier, réservez-le aux systèmes sûrs.",
    en: "Trade · This tradeport runs tribute convoys to fund your Ha'tak fleets. With no weapons or shields, build it in safe systems."
  },
  goauld_orbital_factory_exotic_description: {
    faction: 'sgr_goauld',
    fr: "Raffinage · Cette raffinerie robuste synthétise les exotiques indispensables aux grands vaisseaux-mères. Désarmée, placez-la sous forte couverture orbitale.",
    en: "Refining · This sturdy refinery synthesizes exotics needed for great motherships. Unarmed, keep it under heavy orbital cover."
  },
  goauld_orbital_repair_station_description: {
    faction: 'sgr_goauld',
    fr: "Réparation · Cette station restaure la coque et le blindage des vaisseaux goa'uld proches. Désarmée, installez-la en retrait derrière vos défenses.",
    en: "Repairs · This station restores the hull and armor of nearby Goa'uld ships. Unarmed, build it behind your defense line."
  },
  goauld_orbital_plasma_defense_description: {
    faction: 'sgr_goauld',
    fr: "Batterie à plasma · Cette plateforme engage les intrus à 10 000 m derrière un blindage épais. Sans défense rapprochée, complétez-la par des hangars de Planeurs.",
    en: "Plasma battery · This platform engages intruders out to 10,000 range behind heavy armor. Lacking point defense, pair it with Glider hangars."
  },
  goauld_orbital_hangar_defense_description: {
    faction: 'sgr_goauld',
    fr: "Couverture aérienne · Ce hangar déploie 2 escadrilles de Planeurs pour intercepter chasseurs et bombardiers. Sans canons propres, placez-le derrière vos batteries à plasma.",
    en: "Fighter cover · This hangar deploys 2 Glider squadrons to intercept fighters and bombers. With no guns of its own, place it behind plasma batteries."
  },

  // =========================================================================
  // WRAITH — 28 specs + 3 extras/empty-skin (NO SHIELDS — organic hull + armor!)
  // =========================================================================
  wraith_corvette_scout_description: {
    faction: 'sgr_wraith',
    fr: "Reconnaissance · Cet éclaireur organique rapide explore les secteurs et repère les terrains de chasse. Dépourvu d'armes et de bouclier, fuyez tout contact.",
    en: "Reconnaissance · This fast organic scout explores sectors and locates feeding grounds. Lacking weapons and shields, flee any contact."
  },
  wraith_frigate_colony_description: {
    faction: 'sgr_wraith',
    fr: "Colonisation · Ce vaisseau revendique de nouveaux mondes pour étendre vos terrains de chasse. Sans bouclier et faiblement défendu, escortez-le en territoire contesté.",
    en: "Colonization · This vessel claims new worlds to expand your feeding grounds. Unshielded and lightly defended, escort it in contested space."
  },
  wraith_corvette_anticorvette_description: {
    faction: 'sgr_wraith',
    fr: "Chasseur d'escorte · Cette corvette rapide traque les éclaireurs et intercepte les missiles grâce à ses 4 canons défensifs. Sans bouclier, engagez en meute pour limiter les pertes.",
    en: "Escort hunter · This agile corvette hunts scouts and intercepts missiles with 4 point-defense guns. Unshielded, attack in packs to limit losses."
  },
  wraith_frigate_light_description: {
    faction: 'sgr_wraith',
    fr: "Meute légère · Le Maraudeur encaisse bien pour son coût grâce à sa coque organique et harcèle en nombre. Sans bouclier, il craint les rayons anti-blindage.",
    en: "Light pack · The Marauder soaks fire well for its cost with organic hull and fights in numbers. Unshielded, it is vulnerable to armor-piercing beams."
  },
  wraith_frigate_siege_description: {
    faction: 'sgr_wraith',
    fr: "Bombardement · Le Profanateur s'approche pour ravager la population et les défenses planétaires. Sans armes anti-vaisseaux ni bouclier, escortez-le impérativement.",
    en: "Bombardment · The Defiler closes in to ravage planetary populations and defenses. With no anti-ship guns or shields, always escort it."
  },
  wraith_frigate_scourge_description: {
    faction: 'sgr_wraith',
    fr: "Assaut rapide · La frégate Scourge combine vitesse, coque organique robuste et feu plasma soutenu contre les escorteurs. Sans bouclier, évitez le feu prolongé des capitaux.",
    en: "Fast attack · The Scourge pairs speed, sturdy organic hull and steady plasma fire against escorts. Unshielded, avoid sustained capital-ship fire."
  },
  wraith_cruiser_support_psionic_description: {
    faction: 'sgr_wraith',
    fr: "Perturbation psychique · Le Brise-Esprit étourdit les équipages, draine leur énergie et protège un allié par bouclier télékinétique. Gardez-le derrière la ligne d'assaut.",
    en: "Psionic disruption · The Mindshredder stuns enemy crews, drains energy and shields an ally telekinetically. Keep it behind the assault line."
  },
  wraith_cruiser_support_marshal_description: {
    faction: 'sgr_wraith',
    fr: "Régénération · Le Maréchal soigne les coques organiques par guérison psychique et rajeunit vos croiseurs en combat. Peu armé, maintenez-le au cœur de la flotte.",
    en: "Regeneration · The Marshal mends organic hulls with psychic healing and rejuvenates fighting cruisers. Lightly armed, keep it inside the fleet."
  },
  wraith_cruiser_harbinger_description: {
    faction: 'sgr_wraith',
    fr: "Infiltration psychique · Le Harbinger combine feu plasma vif et pouvoirs télépathiques de stupeur et d'énervation. Sa coque plus légère que celle du Brise-Esprit exige du soutien.",
    en: "Psionic infiltration · The Harbinger pairs brisk plasma fire with stunning and draining psychic powers. Lighter-hulled than the Mindshredder, back it up."
  },
  wraith_cruiser_heavy_description: {
    faction: 'sgr_wraith',
    fr: "Croiseur de ligne · Le croiseur lourd Wraith encaisse sur sa coque organique, lance 1 escadrille de Darts et accélère son feu par Frénésie. Sans bouclier, associez-le à un Maréchal.",
    en: "Line cruiser · The Wraith Heavy Cruiser tanks hits on organic hull, launches 1 Dart squadron and surges with Combat Frenzy. Unshielded, pair it with a Marshal."
  },
  wraith_cruiser_warmonger_description: {
    faction: 'sgr_wraith',
    fr: "Assaut longue portée · Le Warmonger pilonne à 8 000 m sous une épaisse coque organique dopée par Frénésie de combat. Sans hangar ni défense rapprochée, couvrez-le contre les bombardiers.",
    en: "Long-range assault · The Warmonger shells foes from 8,000 range with a thick organic hull and Combat Frenzy. Lacking hangars or point defense, screen it from bombers."
  },
  wraith_cruiser_e2pz_heavy_description: {
    faction: 'sgr_wraith',
    fr: "Croiseur suralimenté · Dopé par un E2PZ, ce croiseur lourd aligne une coque colossale, 2 escadrilles de Darts et un feu plasma renforcé. Coûteux en ravitaillement, il perce les lignes fortifiées.",
    en: "ZPM-infused cruiser · Powered by a ZPM, this heavy cruiser brings a massive hull, 2 Dart squadrons and boosted plasma fire. Supply-heavy, use it to break strong lines."
  },
  wraith_cruiser_battlecruiser_description: {
    faction: 'sgr_wraith',
    fr: "Croiseur d'assaut · Le vaisseau Horde sème l'hystérie, lance des frappes kamikazes de Darts et balaye les escadrilles avec 28 tourelles défensives. Engagez-le au cœur de la mêlée.",
    en: "Assault battlecruiser · The Hoard Ship triggers hysteria, launches kamikaze Dart strikes and clears fighters with 28 point-defense guns. Commit it to the heart of battle."
  },
  wraith_cruiser_destroyer_description: {
    faction: 'sgr_wraith',
    fr: "Cuirassé organique · La Flèche encaisse un feu intense sur ses 8 123 PV de coque et déclenche salves de plasma et meute de chasse à 8 000 m. Sans défense rapprochée, escortez-la.",
    en: "Organic battleship · The Spire absorbs heavy fire on its 8,123 hull and unleashes plasma salvos and hunting packs at 8,000 range. Lacking point defense, escort it."
  },
  wraith_capital_hiveship_description: {
    faction: 'sgr_wraith',
    fr: "Vaisseau-Ruche · La Ruche revendique et moissonne les planètes, synthétise des exotiques et pilonne à 10 000 m tout en doppant ses Darts. Sans bouclier, réparez sa coque entre deux assauts.",
    en: "Hiveship · The Hive claims and culls planets, synthesizes exotics and fires to 10,000 range while buffing Darts. Unshielded, mend its hull between engagements."
  },
  wraith_capital_hiveship_kamikaze_description: {
    faction: 'sgr_wraith',
    fr: "Porte-Darts kamikazes · Cette Ruche projette 8 escadrilles et des vagues suicides de Darts pour saturer boucliers et défenses. Un peu moins blindée qu'une Ruche standard, gardez-la en appui.",
    en: "Kamikaze Dart carrier · This Hive launches 8 squadrons and suicide Dart swarms to overwhelm shields and defenses. Slightly lighter than a standard Hive, keep it behind the front."
  },
  wraith_cruiser_todd_hive_description: {
    faction: 'sgr_wraith',
    fr: "Ruche amirale unique · La Ruche de Todd surpasse les Ruches ordinaires en coque et en blindage et chasse avec Instinct de prédateur. Unique dans la flotte, engagez-la avec un soutien de réparation.",
    en: "Unique flagship Hive · Todd's Hive outclasses standard Hives in hull and armor and hunts with Predator's Instinct. Unique in your fleet, back it with repair support."
  },
  wraith_titan_superhive_description: {
    faction: 'sgr_wraith',
    fr: "Super-Ruche · Ce colosse de 19 840 PV tire à 12 000 m avec près de 1 000 DPS, 34 tourelles défensives et un assaut psychique dévastateur. Lente et sans bouclier, accompagnez-la de Maréchaux.",
    en: "Superhive · This 19,840-hull behemoth fires to 12,000 range with nearly 1,000 DPS, 34 point-defense guns and devastating psychic assaults. Slow and unshielded, pair it with Marshals."
  },
  wraith_starbase_description: {
    faction: 'sgr_wraith',
    fr: "Ruche forteresse · La base Suzerain noie le secteur sous 12 escadrilles de Darts et un feu lourd derrière sa coque organique massive. Sans bouclier, associez-la à une plateforme de régénération.",
    en: "Fortress Hive · The Overlord Starbase floods sectors with 12 Dart squadrons and heavy fire on a massive organic hull. Unshielded, pair it with a regeneration platform."
  },
  wraith_strikecraft_dart_description: {
    faction: 'sgr_wraith',
    fr: "Essaim organique · Lancé par escadrilles de 4, le Dart harcèle vite les vaisseaux et chasse les bombardiers adverses. Sans bouclier, il mise sur le renouvellement constant de vos Ruches.",
    en: "Organic swarm · Launched in squadrons of 4, the Dart quickly harries ships and hunts enemy bombers. Unshielded, it relies on constant replenishment from your Hives."
  },
  wraith_orbital_lab_civilian_description: {
    faction: 'sgr_wraith',
    fr: "Recherche civile · Cette station ouvre les technologies de moisson, clonage et logistique Wraith. Désarmée et sans bouclier, placez-la en secteur protégé.",
    en: "Civilian research · This station unlocks Wraith culling, cloning and logistics technologies. Unarmed and unshielded, place it in a protected sector."
  },
  wraith_orbital_lab_military_description: {
    faction: 'sgr_wraith',
    fr: "Recherche militaire · Cette station débloque les doctrines d'essaims, améliorations E2PZ et Ruches de combat. Sans défense propre, protégez-la derrière vos batteries.",
    en: "Military research · This station unlocks swarm doctrines, ZPM upgrades and combat Hives. Defenseless on its own, shelter it behind your batteries."
  },
  wraith_orbital_factory_frigate_description: {
    faction: 'sgr_wraith',
    fr: "Incubation légère · Ce chantier fait croître corvettes, frégates et croiseurs Wraith près du front. Sans armes ni bouclier, couvrez-le par des défenses orbitales.",
    en: "Light incubation · This yard grows Wraith corvettes, frigates and cruisers near the front. Unarmed and unshielded, cover it with orbital defenses."
  },
  wraith_orbital_factory_capital_description: {
    faction: 'sgr_wraith',
    fr: "Incubation de Ruches · Ce chantier assemble et rééquipe les Vaisseaux-Ruches. Coque robuste mais désarmée, installez-le sur une planète fortifiée.",
    en: "Hive incubation · This yard grows and refits Hiveships. Tough-hulled yet unarmed, build it in a fortified orbit."
  },
  wraith_orbital_factory_titan_description: {
    faction: 'sgr_wraith',
    fr: "Incubation de titan · Cette fonderie organique engendre la Super-Ruche Wraith. Désarmée et stratégique, bâtissez-la loin du front.",
    en: "Titan incubation · This organic foundry grows the Wraith Superhive. Unarmed and strategic, build it far behind the front."
  },
  wraith_orbital_factory_exotic_description: {
    faction: 'sgr_wraith',
    fr: "Raffinage organique · Cette raffinerie à coque épaisse produit les exotiques nécessaires aux Ruches et technologies majeures. Désarmée, défendez son orbite.",
    en: "Organic refining · This thick-hulled refinery produces exotics for Hives and major tech. Unarmed, keep its orbit defended."
  },
  wraith_orbital_culture_description: {
    faction: 'sgr_wraith',
    fr: "Influence psychique · Cet amplificateur projette votre terreur télépathique sur les mondes voisins. Fragile et désarmé, installez-le en retrait.",
    en: "Psychic influence · This amplifier projects your telepathic dread across neighboring worlds. Fragile and unarmed, place it behind defenses."
  },
  wraith_orbital_repair_description: {
    faction: 'sgr_wraith',
    fr: "Régénération · Cette plateforme répare les coques organiques et rééquipe les vaisseaux de passage. Désarmée, placez-la derrière vos batteries à plasma.",
    en: "Regeneration · This platform heals organic hulls and refits passing ships. Unarmed, position it behind your plasma batteries."
  },
  wraith_orbital_plasma_defense_description: {
    faction: 'sgr_wraith',
    fr: "Défense à plasma · Cette plateforme frappe fort à 10 000 m pour briser les assauts sur vos terrains de chasse. Sans bouclier ni antiaérien, associez-la à un hangar de Darts.",
    en: "Plasma defense · This platform hits hard out to 10,000 range to break attacks on your feeding grounds. Unshielded and lacking flak, pair it with a Dart hangar."
  },
  wraith_orbital_hangar_defense_description: {
    faction: 'sgr_wraith',
    fr: "Défense par Darts · Cette station lance 2 escadrilles de Darts et peut purger l'orbite par vague phasique. Sans canons propres, adossez-la à des plateformes à plasma.",
    en: "Dart defense · This station launches 2 Dart squadrons and can purge orbits with a phase sweep. With no guns of its own, back it with plasma platforms."
  },
  wraith_orbital_cloning_description: {
    faction: 'sgr_wraith',
    fr: "Clonage orbital · Ce complexe accélère la production et les renforts organiques dans le secteur. Fragile et désarmé, bâtissez-le sous solide couverture défensive.",
    en: "Orbital cloning · This complex boosts organic growth and reinforcements in the sector. Fragile and unarmed, build it under strong defensive cover."
  },

  // =========================================================================
  // ASURANS (RÉPLICATEURS) — 43 specs + 1 constructor
  // =========================================================================
  asurans_frigate_scout_description: {
    faction: 'sgr_asurans',
    fr: "Reconnaissance · Cette sonde rapide explore les secteurs et échappe aux poursuivants par déphasage d'évasion collectif. Dépourvue d'armes, elle ne sert qu'au renseignement.",
    en: "Reconnaissance · This fast probe scouts sectors and escapes pursuit via Collective Phase Evasion. Completely unarmed, use it strictly for intelligence."
  },
  asurans_frigate_colony_description: {
    faction: 'sgr_asurans',
    fr: "Ensemencement · Cette frégate colonise à bas coût pour étendre le réseau de fonderies asuran. Désarmée, faites nettoyer l'orbite avant son arrivée.",
    en: "Seeding · This frigate colonizes cheaply to expand your Asuran foundry network. Unarmed, clear the orbit before sending it in."
  },
  asurans_replicator_swarm_description: {
    faction: 'sgr_asurans',
    fr: "Essaim rapide · L'essaim araignée fonce à 1 380 de vitesse pour saturer les escorteurs et se réassemble par blocs en plein combat. Sa faible coque impose d'attaquer en nombre.",
    en: "Fast swarm · The Spider Swarm races at 1,380 speed to overwhelm escorts and reassembles mid-fight. Its light hull calls for attacking in numbers."
  },
  asurans_replicator_corvette_description: {
    faction: 'sgr_asurans',
    fr: "Assaut de blocs · Cette corvette rapide frappe fort à moyenne portée et se régénère par réassemblage rapide. Peu endurante en duel prolongé, harcelez les flancs.",
    en: "Block assault · This fast corvette hits hard at medium range and heals via Rapid Block Reassembly. Avoid prolonged duels and harry enemy flanks."
  },
  asurans_frigate_light_description: {
    faction: 'sgr_asurans',
    fr: "Frégate de série · Produite à la chaîne, cette frégate combine rayons, lasers et drones pour épauler vos croiseurs. Sans capacité active, elle compte sur le nombre.",
    en: "Mass-produced frigate · Built in series, this frigate combines beams, lasers and drones to back up cruisers. Lacking active abilities, it relies on numbers."
  },
  asurans_gate_satellite_description: {
    faction: 'sgr_asurans',
    fr: "Sniper faisceau · Ce satellite tire un rayon intense à 9 200 m et absorbe l'énergie subspatiale pour tenir. Très fragile au corps à corps, maintenez-le loin devant ou derrière votre ligne.",
    en: "Beam sniper · This satellite fires a piercing beam from 9,200 range and absorbs subspace energy to endure. Fragile up close, keep it well behind your line."
  },
  asurans_frigate_destroyer_description: {
    faction: 'sgr_asurans',
    fr: "Appui et brouillage · Le destroyer asuran frappe à 8 600 m avec drones et lasers tout en brouillant les armes ennemies. Plus robuste qu'une frégate légère, il sécurise la seconde ligne.",
    en: "Support & jamming · The Asuran Destroyer strikes from 8,600 range with drones and lasers while jamming enemy guns. Sturdier than a light frigate, it anchors the second line."
  },
  asurans_cruiser_tantillus_description: {
    faction: 'sgr_asurans',
    fr: "Escorteur nanite · Le Tantillus asuran répare la flotte par nuages de nanites et perturbe l'ennemi avec des nanites instables. Peu armé, gardez-le au contact des unités lourdes.",
    en: "Nanite escort · The Asuran Tantillus mends fleets with nanite clouds and disrupts foes with unstable nanites. Lightly armed, keep it close to heavy ships."
  },
  asurans_cruiser_mirus_description: {
    faction: 'sgr_asurans',
    fr: "Soutien bouclier · Le Mirus asuran recharge les boucliers en urgence, fait détoner l'antimatière ennemie et couvre les flancs avec 8 tourelles défensives. Sa coque fine craint la perte de bouclier.",
    en: "Shield support · The Asuran Mirus restores shields in emergencies, detonates enemy antimatter and screens flanks with 8 point-defense guns. Protect it if its shields fail."
  },
  asurans_cruiser_atropos_description: {
    faction: 'sgr_asurans',
    fr: "Croiseur lourd · L'Atropos allie faisceaux à 9 200 m, 2 escadrilles, absorption subspatiale et nuée nanite corrosive. Polyvalent et incisif, il forme l'ossature des flottes de milieu de partie.",
    en: "Heavy cruiser · The Atropos pairs 9,200-range beams with 2 squadrons, subspace absorption and corrosive nanites. Versatile and sharp, it anchors mid-game fleets."
  },
  asurans_replicator_cruiser_description: {
    faction: 'sgr_asurans',
    fr: "Assimilation · Ce croiseur en blocs déploie 3 escadrilles, se réassemble au combat et peut prendre le contrôle d'un navire adverse. Bouclier léger, comptez sur son blindage et sa régénération.",
    en: "Assimilation · This block cruiser launches 3 squadrons, reassembles under fire and can hijack enemy ships. Lightly shielded, it relies on armor and regeneration."
  },
  asurans_replicator_hatak_description: {
    faction: 'sgr_asurans',
    fr: "Coque assimilée · Ce Ha'tak infecté par les Réplicateurs encaisse les coups grâce à son blindage épais, son réassemblage rapide et ses nanites corrosives. Portée moyenne, engagez au contact.",
    en: "Assimilated hull · This Replicator-infested Ha'tak absorbs heavy punishment with thick armor, rapid reassembly and corrosive nanites. Medium range; close the distance."
  },
  asurans_battlecruiser_description: {
    faction: 'sgr_asurans',
    fr: "Croiseur de bataille · Ce croiseur lourd déploie 6 escadrilles, 30 tourelles défensives et coordonne le feu avec Liaison de visée et essaims de drones. Gourmand en ravitaillement, protégez-le.",
    en: "Battlecruiser · This heavy cruiser launches 6 squadrons, 30 point-defense guns and focuses fire with Targeting Link and drone swarms. Supply-heavy, keep it screened."
  },
  asurans_replicator_beliskner_description: {
    faction: 'sgr_asurans',
    fr: "Coque assimilée rapide · Ce Beliskner infecté file à 980 de vitesse et frappe à 9 200 m au faisceau tout en corrodant et absorbant l'énergie ennemie. Idéal pour contourner les lignes lourdes.",
    en: "Fast assimilated hull · This infested Beliskner cruises at 980 speed and fires 9,200-range beams while corroding and draining foes. Ideal for flanking heavy lines."
  },
  asurans_aurora_description: {
    faction: 'sgr_asurans',
    fr: "Aurora de série · Produit industriellement par les Asurans, cet Aurora combine rayons, drones et 3 escadrilles pour un coût en ravitaillement réduit. Moins polyvalent que le modèle lantien, il mise sur le volume.",
    en: "Industrial Aurora · Mass-built by the Asurans, this Aurora pairs beams, drones and 3 squadrons at lower supply cost. Less versatile than the Ancient model, it wins by volume."
  },
  asurans_aurora_oberoth_description: {
    faction: 'sgr_asurans',
    fr: "Aurora amiral unique · Le vaisseau d'Oberoth surclasse l'Aurora de série en coque, blindage et boucliers tout en déployant drones et 3 escadrilles. Un seul exemplaire ; placez-le au cœur de la flotte.",
    en: "Unique flagship Aurora · Oberoth's flagship surpasses production Auroras in hull, armor and shields while fielding drones and 3 squadrons. Unique; place it at the fleet's core."
  },
  asurans_adamas_description: {
    faction: 'sgr_asurans',
    fr: "Artillerie lourde · L'Adamas asuran délivre plus de 420 DPS à 8 600 m avec barrage de drones et analyse de démolition. Très lent et sans hangar, il exige une escorte mobile.",
    en: "Heavy artillery · The Asuran Adamas delivers over 420 DPS from 8,600 range with drone barrages and demolition analysis. Very slow and hangarless, escort it closely."
  },
  asurans_capital_antaeus_description: {
    faction: 'sgr_asurans',
    fr: "Siège nanite · L'Antaeus pilonne à 9 200 m avec faisceaux, drones, 3 escadrilles et capacités complètes d'assimilation et de réassemblage. Coque modeste pour un capital, maintenez la distance.",
    en: "Nanite siege · The Antaeus pounds from 9,200 range with beams, drones, 3 squadrons and full assimilation and reassembly suites. Modest capital hull; fight at range."
  },
  asurans_capital_colony_description: {
    faction: 'sgr_asurans',
    fr: "Expansion armée · Ce vaisseau-mère colonise, balaye les secteurs voisins et repousse les chasseurs grâce à 23 tourelles défensives. Sa puissance de feu directe reste en retrait des cuirassés.",
    en: "Armed expansion · This mothership colonizes, scans nearby sectors and sweeps fighters with 23 point-defense guns. Its direct firepower trails frontline battleships."
  },
  asurans_replicator_battlecruiser_description: {
    faction: 'sgr_asurans',
    fr: "Croiseur de bataille en blocs · Ce capital réplicateur associe faisceaux à 9 200 m, 4 escadrilles, nuée corrosive et réassemblage rapide. Son blindage épais compense un bouclier modéré.",
    en: "Block battlecruiser · This Replicator capital pairs 9,200-range beams with 4 squadrons, corrosive nanites and rapid reassembly. Thick armor makes up for moderate shields."
  },
  asurans_replicator_battleship_description: {
    faction: 'sgr_asurans',
    fr: "Forteresse en blocs · Ce cuirassé colosse encaisse sur 15 500 PV de coque et 11 500 de blindage tout en se réassemblant et assimilant ses cibles. Sans hangar, escortez-le contre les bombardiers.",
    en: "Block fortress · This colossal battleship soaks fire across 15,500 hull and 11,500 armor while reassembling and assimilating foes. Hangarless, screen it from bombers."
  },
  asurans_capital_battleship_description: {
    faction: 'sgr_asurans',
    fr: "Cuirassé de commandement · Ce capital lourd déchaîne près de 500 DPS en rayons et drones avec Cataclysme et Maximisation. Très gourmand en ravitaillement, engagez-le sur le front décisif.",
    en: "Command battleship · This heavy capital unleashes nearly 500 DPS in beams and drones with Cataclysm and Maximization. Supply-intensive, commit it to the decisive front."
  },
  asurans_titan_epheus_description: {
    faction: 'sgr_asurans',
    fr: "Titan nanite · L'Epheus combine 8 escadrilles, rayons et drones à 8 800 m, réassemblage rapide et vague de purge nanite. Moins blindé en bouclier qu'Atlantis, couvrez-le lors de ses percées.",
    en: "Nanite titan · The Epheus combines 8 squadrons, 8,800-range beams and drones, rapid reassembly and a nanite purge wave. Lighter-shielded than Atlantis, screen its pushes."
  },
  asurans_starbase_gaia_description: {
    faction: 'sgr_asurans',
    fr: "Citadelle Gaïa · Cette base stellaire écrase les assaillants sous 651 DPS de faisceaux et drones, 4 escadrilles et un chantier intégré. Réservez cet investissement majeur aux verrous stratégiques.",
    en: "Gaia Citadel · This starbase crushes attackers with 651 DPS of beams and drones, 4 squadrons and an integrated yard. Reserve this major investment for strategic chokepoints."
  },
  asurans_replicator_spider_description: {
    faction: 'sgr_asurans',
    fr: "Drone araignée · Déployé par escadrilles de 4, ce drone rapide harcèle chasseurs et vaisseaux ennemis au plasma. Très fragile individuellement, il mise sur le flux continu de vos hangars.",
    en: "Spider Drone · Deployed in squadrons of 4, this swift drone harries enemy fighters and ships with plasma. Individually fragile, it relies on constant hangar replacement."
  },
  asurans_constructor_description: {
    faction: 'sgr_asurans',
    fr: "Construction · Cette unité bâtit les fonderies et matrices orbitales du collectif asuran. Désarmée, gardez-la à l'abri dans vos secteurs sécurisés.",
    en: "Construction · This unit erects the foundries and orbital matrices of the Asuran collective. Unarmed, keep it safe in secured sectors."
  },
  asurans_orbital_extractor_metal_description: {
    faction: 'sgr_asurans',
    fr: "Extraction · Cet extracteur fournit le neutronium et le métal essentiels à la production de masse asurane. Sans armes ni bouclier, patrouillez les gisements exposés.",
    en: "Mining · This extractor supplies the neutronium and metal vital to Asuran mass production. Unarmed and unshielded, patrol exposed deposits."
  },
  asurans_orbital_extractor_crystal_description: {
    faction: 'sgr_asurans',
    fr: "Extraction · Cet extracteur récolte les cristaux subspatiaux requis pour vos matrices et faisceaux. Fragile et sans bouclier, il tombe vite sous les raids.",
    en: "Mining · This extractor harvests subspace crystals required for matrices and beam arrays. Fragile and unshielded, it falls quickly to raiders."
  },
  asurans_orbital_factory_frigate_description: {
    faction: 'sgr_asurans',
    fr: "Production · Cette fonderie assemble corvettes, essaims, frégates et croiseurs tout en rééquipant la flotte. Désarmée, installez-la sous couverture défensive.",
    en: "Production · This foundry builds corvettes, swarms, frigates and cruisers while refitting ships. Unarmed, keep it under defensive cover."
  },
  asurans_orbital_factory_capital_description: {
    faction: 'sgr_asurans',
    fr: "Construction lourde · Cette fonderie construit et rééquipe les cuirassés et capitaux réplicateurs. Sans armes ni bouclier, placez-la en orbite fortifiée.",
    en: "Heavy construction · This foundry builds and refits battleships and Replicator capitals. Unarmed and unshielded, locate it in a fortified orbit."
  },
  asurans_orbital_factory_titan_description: {
    faction: 'sgr_asurans',
    fr: "Construction de titan · Cette fonderie géante assemble le Titan Epheus. Coûteuse et désarmée, construisez-la loin des lignes de front.",
    en: "Titan construction · This giant foundry assembles the Epheus Titan. Costly and unarmed, construct it far behind the front lines."
  },
  asurans_orbital_lab_civilian_description: {
    faction: 'sgr_asurans',
    fr: "Recherche civile · Cette matrice débloque les programmes d'assimilation, logistique et économie asuran. Désarmée, placez-la sur une planète protégée.",
    en: "Civilian research · This matrix unlocks Asuran assimilation, logistics and economic programs. Unarmed, build it on a protected world."
  },
  asurans_orbital_lab_military_description: {
    faction: 'sgr_asurans',
    fr: "Recherche militaire · Cette matrice donne accès aux faisceaux lourds, navires réplicateurs et programmes de siège. Sans armes, protégez son orbite.",
    en: "Military research · This matrix unlocks heavy beams, Replicator block ships and siege programs. Unarmed, keep its orbit defended."
  },
  asurans_orbital_culture_description: {
    faction: 'sgr_asurans',
    fr: "Influence · Ce relais propage le signal du collectif vers les systèmes voisins. Fragile et désarmé, installez-le derrière vos défenses frontalières.",
    en: "Influence · This relay broadcasts the collective's signal into neighboring systems. Fragile and unarmed, place it behind border defenses."
  },
  asurans_orbital_factory_exotic_description: {
    faction: 'sgr_asurans',
    fr: "Raffinage nanite · Cette raffinerie synthétise les exotiques indispensables aux capitaux et titans. Désarmée, protégez cet investissement en arrière-zone.",
    en: "Nanite refining · This refinery synthesizes exotics needed for capitals and titans. Unarmed, protect this investment in rear sectors."
  },
  asurans_orbital_trade_port_description: {
    faction: 'sgr_asurans',
    fr: "Logistique commerciale · Cette plateforme automatisée génère des revenus commerciaux réguliers pour alimenter vos fonderies. Sans défense propre, privilégiez les mondes sûrs.",
    en: "Trade logistics · This automated hub generates steady trade income to feed your foundries. Defenseless on its own, favor safe worlds."
  },
  asurans_orbital_repair_platform_description: {
    faction: 'sgr_asurans',
    fr: "Réparation nanite · Cette baie restaure les coques alliées et soutient votre influence locale. Désarmée, placez-la derrière vos batteries défensives.",
    en: "Nanite repairs · This bay restores allied hulls and bolsters local culture. Unarmed, position it behind your defensive batteries."
  },
  asurans_orbital_shield_regenerator_description: {
    faction: 'sgr_asurans',
    fr: "Recharge de boucliers · Ce générateur recharge en continu les boucliers des unités et défenses proches. Sans armes, installez-le à l'abri au cœur du périmètre.",
    en: "Shield recharge · This generator continuously replenishes shields of nearby ships and defenses. Unarmed, shelter it at the center of your perimeter."
  },
  asurans_orbital_jump_inhibitor_description: {
    faction: 'sgr_asurans',
    fr: "Interdiction · Ce piège subspatial bloque la retraite par hyperespace des flottes adverses. Désarmé, entourez-le de satellites et batteries lourdes.",
    en: "Interdiction · This subspace trap blocks enemy fleets from retreating into hyperspace. Unarmed, surround it with satellites and heavy batteries."
  },
  asurans_orbital_hangar_defense_description: {
    faction: 'sgr_asurans',
    fr: "Couverture d'araignées · Ce bastion lance 4 escadrilles de drones araignées et intercepte les missiles avec 4 tourelles défensives. Appuyez-le par des faisceaux contre les capitaux.",
    en: "Spider cover · This bastion deploys 4 Spider Drone squadrons and intercepts missiles with 4 point-defense guns. Back it with beams against capitals."
  },
  asurans_orbital_defense_beam_description: {
    faction: 'sgr_asurans',
    fr: "Satellite faisceau · Ce satellite léger frappe à 9 200 m au rayon énergétique derrière 3 600 points de bouclier. Coque minuscule une fois le bouclier percé ; déployez-en en réseau.",
    en: "Beam satellite · This light satellite fires beams out to 9,200 range behind 3,600 shields. Tiny hull once shields break; deploy them in grids."
  },
  asurans_orbital_heavy_defense_description: {
    faction: 'sgr_asurans',
    fr: "Batterie lourde · Cette plateforme encaisse les assauts et riposte à 8 800 m par faisceaux et drones. Sans tourelles antiaériennes, associez-la à un bastion hangar.",
    en: "Heavy battery · This platform absorbs assaults and fires back to 8,800 range with beams and drones. Lacking flak, pair it with a hangar bastion."
  },
  asurans_orbital_heavy_hangar_description: {
    faction: 'sgr_asurans',
    fr: "Hangar fortifié · Ce hangar lourd encaisse bien mieux qu'un bastion léger tout en lançant 4 escadrilles de drones et 4 tourelles défensives. Idéal pour tenir un axe contesté.",
    en: "Fortified hangar · This heavy bay withstands far more fire than a light bastion while launching 4 drone squadrons and 4 point-defense guns. Ideal for contested fronts."
  },
  asurans_replicator_station_description: {
    faction: 'sgr_asurans',
    fr: "Forteresse de blocs · Cette forge orbitale encaisse sur 13 500 PV de coque et 10 500 de bouclier tout en tirant au faisceau à 9 200 m. Coûteuse, elle ancre la défense d'un monde clé.",
    en: "Block fortress · This orbital forge tanks hits across 13,500 hull and 10,500 shields while firing 9,200-range beams. Costly, use it to anchor key worlds."
  },

  // =========================================================================
  // ORI — 33 specs + 1 constructor (NOTE FR: "Ori" invariable, NEVER "Oris"!)
  // =========================================================================
  ori_scout_description: {
    faction: 'sgr_ori',
    fr: "Reconnaissance · Cet éclaireur très rapide traverse les blocus grâce au Transit Inarrêtable d'Origine. Son canon léger suffit à peine à se défendre ; décrochez dès la zone reconnue.",
    en: "Reconnaissance · This swift scout slips through blockades with Unstoppable Origin Transit. Its lone gun offers little protection; pull back once the sector is mapped."
  },
  ori_prior_mission_description: {
    faction: 'sgr_ori',
    fr: "Colonisation armée · Le Missionnaire convertit et colonise les mondes tout en repoussant les éclaireurs au plasma. Sa coque reste légère face aux croiseurs ; escortez-le.",
    en: "Armed colonization · The Missionary settles worlds while fending off scouts with plasma fire. Its hull stays light against cruisers, so escort it."
  },
  ori_prior_ship_description: {
    faction: 'sgr_ori',
    fr: "Prêcheur de flotte · Ce vaisseau colonise, renforce les alliés par Aura d'Origine et prêche le Sermon d'Origine pour soumettre les mondes. Peu blindé pour un capital, gardez-le derrière la ligne.",
    en: "Fleet Prior · This vessel colonizes, empowers allies with Aura of Origin and broadcasts Sermon of Origin to sway worlds. Lightly armored for a capital, keep it behind the line."
  },
  ori_corvette_interceptor_description: {
    faction: 'sgr_ori',
    fr: "Interception · La Sanctificatrice file à haute vitesse pour chasser corvettes et frégates au plasma à 6 800 m. Fragile sous le feu concentré, engagez par vagues.",
    en: "Interception · The Sanctifier races in to hunt corvettes and frigates with plasma from 6,800 range. Fragile under focus fire, attack in waves."
  },
  ori_frigate_knight_description: {
    faction: 'sgr_ori',
    fr: "Escorte rapide · La frégate Chevalier combine vitesse, bouclier honorable et feu plasma efficace contre les unités légères. Évitez de l'opposer seule aux croiseurs lourds.",
    en: "Fast escort · The Knight Frigate pairs speed, solid shields and strong plasma fire against light ships. Avoid pitting it alone against heavy cruisers."
  },
  ori_cruiser_templar_description: {
    faction: 'sgr_ori',
    fr: "Artillerie · Le Templier soutient la croisade par des salves de plasma nourries à 6 800 m. Sa défense rapprochée limitée impose de l'accompagner d'Inquisiteurs ou de chasseurs.",
    en: "Artillery · The Templar supports the crusade with heavy plasma volleys from 6,800 range. Its limited point defense calls for Inquisitors or fighter cover."
  },
  ori_inquisitor_description: {
    faction: 'sgr_ori',
    fr: "Escorte et ferveur · L'Inquisiteur inspire la flotte par Ferveur d'Origine et couvre vos vaisseaux avec 6 tourelles défensives. Gardez-le au contact de vos croiseurs et vaisseaux-mères.",
    en: "Escort & fervor · The Inquisitor inspires the fleet with Fervor of Origin and screens ships with 6 point-defense guns. Keep it close to your cruisers and motherships."
  },
  ori_cruiser_crusader_description: {
    faction: 'sgr_ori',
    fr: "Porte-chasseurs · Le Croisé déploie 4 escadrilles de Darts ou bombardiers Ori tout en maintenant un feu d'appui. Gardez-le derrière vos Champions et vaisseaux-mères.",
    en: "Carrier · The Crusader launches 4 squadrons of Ori Darts or bombers while providing support fire. Keep it behind your Champions and motherships."
  },
  ori_cruiser_champion_description: {
    faction: 'sgr_ori',
    fr: "Croiseur de bataille · Le Champion perce les lignes avec ses rayons d'Origine à 8 200 m, 2 escadrilles et Ferveur d'Origine. Coûteux en ravitaillement, il domine les engagements de croiseurs.",
    en: "Battlecruiser · The Champion breaks lines with 8,200-range Origin beams, 2 squadrons and Fervor of Origin. Supply-heavy, it dominates cruiser engagements."
  },
  ori_capital_expurgation_description: {
    faction: 'sgr_ori',
    fr: "Dreadnought de siège · L'Expurgation écrase cibles lourdes et défenses à 9 500 m grâce à ses rayons surchargés, son bouclier réactif et ses 3 escadrilles. Peu d'antiaérien ; escortez-le.",
    en: "Siege dreadnought · The Expurgation crushes heavy targets and defenses from 9,500 range with overcharged beams, reactive shields and 3 squadrons. Light flak; escort it."
  },
  ori_mothership_description: {
    faction: 'sgr_ori',
    fr: "Vaisseau-Mère · Ce vaisseau emblématique aligne 11 500 points de bouclier réactif, rayons à 9 500 m, Surcharge d'Origine et 4 escadrilles. Sa faible défense rapprochée exige des chasseurs en couverture.",
    en: "Mothership · This iconic warship fields 11,500 reactive shields, 9,500-range beams, Origin Overcharge and 4 squadrons. Its light point defense calls for fighter cover."
  },
  ori_ark_description: {
    faction: 'sgr_ori',
    fr: "Commandement sacré · L'Arche des Prêcheurs combine Aura et Sermon d'Origine, 13 000 points de bouclier réactif et 4 escadrilles. Moins létale en tir direct que la Délivrance, elle sublime toute la flotte.",
    en: "Sacred command · The Ark of the Priors combines Origin Aura and Sermon, 13,000 reactive shields and 4 squadrons. Less lethal directly than the Deliverance, it elevates the whole fleet."
  },
  ori_capital_deliverance_description: {
    faction: 'sgr_ori',
    fr: "Super-vaisseau-mère · Le Délivrance Mk II déchaîne 357 DPS de rayons à 9 500 m derrière 16 800 points de bouclier réactif et 6 escadrilles. Son ravitaillement massif le destine au front principal.",
    en: "Super-mothership · The Deliverance Mk II unleashes 357 beam DPS from 9,500 range behind 16,800 reactive shields and 6 squadrons. Heavy on supply, commit it to the main front."
  },
  ori_adria_titan_description: {
    faction: 'sgr_ori',
    fr: "Titan de la Croisade · Le vaisseau d'Adria commande 10 escadrilles, tire à 10 500 m derrière 21 500 points de bouclier et balaie la zone par sa Vague Psychique. Lent et peu antiaérien, entourez-le d'Inquisiteurs.",
    en: "Crusade titan · Adria's Flagship commands 10 squadrons, fires to 10,500 range behind 21,500 shields and sweeps battles with its Psychic Wave. Slow with light flak, surround it with Inquisitors."
  },
  ori_starbase_description: {
    faction: 'sgr_ori',
    fr: "Citadelle de la Croisade · Cette base stellaire projette 692 DPS de rayons à 9 500 m, 4 escadrilles et un chantier d'escorte derrière 16 500 points de bouclier. Elle verrouille un secteur clé.",
    en: "Crusade Citadel · This starbase projects 692 beam DPS to 9,500 range, 4 squadrons and an escort yard behind 16,500 shields. It locks down key sectors."
  },
  ori_fighter_description: {
    faction: 'sgr_ori',
    fr: "Interception · Déployé par 4, le Dart Ori intercepte vite bombardiers et chasseurs ennemis sous un léger bouclier. Évitez de le laisser s'attarder sous les batteries antiaériennes.",
    en: "Interception · Deployed in flights of 4, the Ori Dart swiftly intercepts enemy bombers and fighters behind light shields. Keep it from lingering under heavy flak."
  },
  ori_bomber_description: {
    faction: 'sgr_ori',
    fr: "Frappe lourde · Déployé par 6, ce bombardier sature les vaisseaux capitaux et défenses adverses au plasma. Plus lent que le Dart Ori, faites escorter ses passes d'attaque.",
    en: "Heavy strike · Deployed in flights of 6, this bomber saturates enemy capitals and defenses with plasma. Slower than the Ori Dart, escort its attack runs."
  },
  ori_constructor_description: {
    faction: 'sgr_ori',
    fr: "Construction · Ce vaisseau érige les sanctuaires, fonderies et défenses de la Croisade Ori. Désarmé, ne l'envoyez qu'en orbite sécurisée.",
    en: "Construction · This vessel erects the sanctums, foundries and defenses of the Ori Crusade. Unarmed, send it only into secured orbits."
  },
  ori_orbital_extractor_crystal_description: {
    faction: 'sgr_ori',
    fr: "Extraction · Ce moissonneur récolte les cristaux nécessaires aux scriptoriums et rayons d'Origine. Désarmé et sans bouclier, patrouillez les gisements exposés.",
    en: "Mining · This harvester gathers crystals needed for scriptoriums and Origin beams. Unarmed and unshielded, patrol exposed deposits."
  },
  ori_orbital_extractor_metal_description: {
    faction: 'sgr_ori',
    fr: "Extraction · Cette carrière orbitale approvisionne vos fonderies de la Croisade en métal. Sans armes ni bouclier, elle cède vite face aux pillards.",
    en: "Mining · This orbital quarry supplies metal to your Crusade foundries. Unarmed and unshielded, it falls quickly to raiders."
  },
  ori_orbital_factory_frigate_description: {
    faction: 'sgr_ori',
    fr: "Production · Ce chantier assemble éclaireurs, frégates et croiseurs Ori et rééquipe vos escadrons. Désarmé, placez-le sous la protection de vos piliers de flamme.",
    en: "Production · This yard builds Ori scouts, frigates and cruisers while refitting squadrons. Unarmed, place it under cover of your Flame Pillars."
  },
  ori_orbital_factory_capital_description: {
    faction: 'sgr_ori',
    fr: "Construction lourde · Cette fonderie érige et rééquipe les Vaisseaux-Mères, Arches et Dreadnoughts Ori. Sans armes ni bouclier, bâtissez-la en orbite fortifiée.",
    en: "Heavy construction · This foundry builds and refits Ori Motherships, Arks and Dreadnoughts. Unarmed and unshielded, locate it in a fortified orbit."
  },
  ori_orbital_factory_titan_description: {
    faction: 'sgr_ori',
    fr: "Construction de titan · Ce sanctuaire assemble le vaisseau amiral d'Adria. Investissement majeur et totalement désarmé, installez-le loin du front.",
    en: "Titan construction · This sanctum assembles Adria's Flagship. A major, completely unarmed investment; build it far behind the front."
  },
  ori_orbital_factory_exotic_description: {
    faction: 'sgr_ori',
    fr: "Raffinage · Ce creuset synthétise les exotiques indispensables aux Vaisseaux-Mères et à la Super-Porte. Désarmé, protégez-le dans un secteur sûr.",
    en: "Refining · This crucible synthesizes exotics required for Motherships and the Supergate. Unarmed, protect it in a safe sector."
  },
  ori_orbital_lab_civilian_description: {
    faction: 'sgr_ori',
    fr: "Recherche civile · Ce scriptorium débloque les dogmes civils, la conversion et l'économie de la Croisade. Désarmé, évitez les colonies non défendues.",
    en: "Civilian research · This scriptorium unlocks Crusade civic dogmas, conversion and economy. Unarmed, avoid undefended colonies."
  },
  ori_orbital_lab_military_description: {
    faction: 'sgr_ori',
    fr: "Recherche militaire · Ce séminaire ouvre l'accès aux rayons d'Origine, aux Vaisseaux-Mères et à la Super-Porte. Sans armes, placez-le en orbite protégée.",
    en: "Military research · This seminary unlocks Origin beams, Motherships and the Supergate. Unarmed, place it in a protected orbit."
  },
  ori_orbital_culture_description: {
    faction: 'sgr_ori',
    fr: "Diffusion d'Origine · Ce monolithe propage la foi d'Origine vers les systèmes voisins. Fragile et désarmé, bâtissez-le derrière vos lignes de défense.",
    en: "Origin spread · This monolith broadcasts the faith of Origin into neighboring systems. Fragile and unarmed, build it behind your defense lines."
  },
  ori_orbital_trade_port_description: {
    faction: 'sgr_ori',
    fr: "Dîmes commerciales · Ce port perçoit les dîmes commerciales pour financer vos flottes de Vaisseaux-Mères. Sans défense propre, privilégiez les mondes sûrs.",
    en: "Trade tithes · This port collects trade tithes to fund your Mothership fleets. Defenseless on its own, favor safe worlds."
  },
  ori_orbital_defense_flame_description: {
    faction: 'sgr_ori',
    fr: "Batterie d'Origine · Ce pilier projette des rayons et du plasma à 9 500 m derrière 3 800 points de bouclier. Peu armé contre les essaims, associez-le à un bastion hangar.",
    en: "Origin battery · This pillar fires beams and plasma out to 9,500 range behind 3,800 shields. Light against swarms, pair it with a hangar bastion."
  },
  ori_orbital_repair_platform_description: {
    faction: 'sgr_ori',
    fr: "Renouveau · Ce sanctuaire répare les coques alliées et renforce votre influence locale. Désarmé, placez-le en retrait derrière vos batteries.",
    en: "Renewal · This sanctum repairs allied hulls and reinforces local culture. Unarmed, position it behind your batteries."
  },
  ori_orbital_hangar_defense_description: {
    faction: 'sgr_ori',
    fr: "Bastion de chasseurs · Ce hangar déploie 4 escadrilles de Darts ou bombardiers Ori et 4 tourelles défensives. Adossez-le à des piliers de flamme contre les capitaux.",
    en: "Fighter bastion · This hangar deploys 4 squadrons of Ori Darts or bombers and 4 point-defense guns. Back it with Flame Pillars against capitals."
  },
  ori_orbital_jump_inhibitor_description: {
    faction: 'sgr_ori',
    fr: "Interdiction · Ce verrou gravitationnel empêche les hérétiques de fuir par hyperespace. Désarmé, entourez-le de piliers et satellites pour anéantir les flottes piégées.",
    en: "Interdiction · This gravity ward stops heretics from fleeing into hyperspace. Unarmed, surround it with pillars and satellites to wipe out trapped fleets."
  },
  ori_orbital_supergate_description: {
    faction: 'sgr_ori',
    fr: "Super-Porte · Cette structure ouvre un pont intergalactique pour projeter vos flottes Ori instantanément entre systèmes reliés. Sans armes malgré son bouclier, fortifiez toujours son orbite.",
    en: "Supergate · This structure opens an intergalactic bridge to project Ori fleets instantly between linked systems. Unarmed despite strong shields, always fortify its orbit."
  },
  ori_defense_satellite_description: {
    faction: 'sgr_ori',
    fr: "Satellite lourd · Ce satellite défend l'orbite à 9 500 m avec ses rayons d'Origine derrière 7 600 points de bouclier et 4 tourelles défensives. Coûteux, idéal sur les axes majeurs.",
    en: "Heavy satellite · This satellite guards orbits out to 9,500 range with Origin beams behind 7,600 shields and 4 point-defense guns. Costly, ideal on major approaches."
  }
};

// 1. Parse Codex's 51 Tau'ri descriptions from TSV
const tsvLines = fs.readFileSync(TSV_TAURI, 'utf8').split(/\r?\n/).filter(Boolean);
const tauriCount = tsvLines.length - 1;
const allEntries = new Map();

for (let i = 1; i < tsvLines.length; i++) {
  const cols = tsvLines[i].split('\t');
  const key = cols[0].trim();
  const fr = cols[5].trim();
  const en = cols[6].trim();
  allEntries.set(key, { faction: 'sgr_tauri', fr, en });
}

// 2. Add our handcrafted descriptions
let handcraftedCount = 0;
for (const [key, val] of Object.entries(DESCRIPTIONS)) {
  allEntries.set(key, val);
  handcraftedCount++;
}

// 3. Quality checks on all descriptions BEFORE writing
const badChecks = [];
for (const [key, { faction, fr, en }] of allEntries.entries()) {
  if (!fr || !en) badChecks.push(`Empty text on ${key}`);
  if (/\bOris\b/i.test(fr)) badChecks.push(`Forbidden plural "Oris" in FR on ${key}: ${fr}`);
  if (/\bWraiths\b/i.test(fr)) badChecks.push(`Forbidden plural "Wraiths" in FR on ${key}: ${fr}`);
  if (/\bZPM\b/.test(fr)) badChecks.push(`Use E2PZ in FR on ${key}: ${fr}`);
  if (/\bNaqahdah\b/i.test(fr) || /\bNaqahdah\b/i.test(en)) badChecks.push(`Bad spelling Naqahdah on ${key}`);
  if (/\b(TEC|Advent|Vasari)\b/.test(fr) || /\b(TEC|Advent|Vasari)\b/.test(en)) badChecks.push(`Vanilla faction term on ${key}`);
  if (!fr.includes(' · ')) badChecks.push(`Missing middle-dot format in FR on ${key}: ${fr}`);
  if (!en.includes(' · ')) badChecks.push(`Missing middle-dot format in EN on ${key}: ${en}`);
}

if (badChecks.length > 0) {
  console.error('QUALITY CHECK FAILED:\n' + badChecks.join('\n'));
  process.exit(1);
}

// 4. Bind description keys on the 8 unit_skins that had gui.description === ""
const emptySkins = [
  'ancients_puddlejumper',
  'ancients_shuttle',
  'ancients_starbase',
  'ancients_orbital_spacegate',
  'asgard_starbase',
  'goauld_interceptor_deathglider',
  'wraith_starbase',
  'wraith_strikecraft_dart'
];

let skinsPatched = 0;
for (const sname of emptySkins) {
  const rel = `entities/${sname}.unit_skin`;
  const mainPath = path.join(MAIN_DIR, rel);
  const srcPath = fs.existsSync(mainPath) ? mainPath : path.join(SGR2_DIR, rel);
  if (!fs.existsSync(srcPath)) {
    console.error(`Missing unit_skin: ${sname}`);
    process.exit(1);
  }
  const sk = JSON.parse(fs.readFileSync(srcPath, 'utf8'));
  const descKey = `${sname}_description`;
  if (!allEntries.has(descKey)) {
    console.error(`Missing descKey in allEntries: ${descKey}`);
    process.exit(1);
  }
  if (!sk.skin_stages || !sk.skin_stages[0] || !sk.skin_stages[0].gui) {
    console.error(`Unexpected skin structure on ${sname}`);
    process.exit(1);
  }
  sk.skin_stages[0].gui.description = descKey;
  fs.writeFileSync(mainPath, JSON.stringify(sk, null, 4) + '\n', 'utf8');
  skinsPatched++;
}

// 5. Update localized_text/fr.localized_text and en.localized_text
const frPath = path.join(MAIN_DIR, 'localized_text/fr.localized_text');
const enPath = path.join(MAIN_DIR, 'localized_text/en.localized_text');
const frJson = JSON.parse(fs.readFileSync(frPath, 'utf8'));
const enJson = JSON.parse(fs.readFileSync(enPath, 'utf8'));

let updatedCount = 0;
let addedCount = 0;
for (const [key, { fr, en }] of allEntries.entries()) {
  const existed = Object.prototype.hasOwnProperty.call(frJson, key);
  frJson[key] = fr;
  enJson[key] = en;
  if (existed) updatedCount++;
  else addedCount++;
}

fs.writeFileSync(frPath, JSON.stringify(frJson, null, 4) + '\n', 'utf8');
fs.writeFileSync(enPath, JSON.stringify(enJson, null, 4) + '\n', 'utf8');

// 6. Export combined TSV archive for user review
const outLines = ['faction\tcle\tfr\ten'];
for (const [key, { faction, fr, en }] of allEntries.entries()) {
  outLines.push(`${faction}\t${key}\t${fr}\t${en}`);
}
fs.writeFileSync(OUT_TSV, outLines.join('\n') + '\n', 'utf8');

// 7. Verify 100% coverage against 7factions_unit_specs.json
const specs = JSON.parse(fs.readFileSync('7factions_unit_specs.json', 'utf8'));
const missingSpecs = specs.filter(s => !allEntries.has(s.descKey)).map(s => `${s.faction}:${s.uid}:${s.descKey}`);

console.log(JSON.stringify({
  tauriFromTsv: tauriCount,
  handcrafted7FactionsAndExtras: handcraftedCount,
  totalApplied: allEntries.size,
  updatedKeys: updatedCount,
  newlyAddedKeys: addedCount,
  emptySkinsPatched: skinsPatched,
  missingFrom7FactionsSpecs: missingSpecs,
  archiveTsv: OUT_TSV
}, null, 2));

if (missingSpecs.length > 0) {
  process.exit(1);
}
