// Words used to describe what a research does. Every entry is 'French|English'.
'use strict';
const pair = text => { const i = text.indexOf('|'); return [text.slice(0,i),text.slice(i+1)]; };
const table = o => Object.fromEntries(Object.entries(o).map(([k,v]) => [k,pair(v)]));

// How a value is written: percent (scalars and shares), per second, or a plain signed number.
const share = new Set(['hull_point_restore_scalar_after_damage_taken','armor_point_restore_scalar_after_damage_taken',
  'shield_point_restore_scalar_after_damage_taken','surveying_bonus_exotic_chance','max_allied_population_factor',
  'culture_resistance_rate','bypass_shields_chance']);
const perSecond = new Set(['hull_point_restore_rate','armor_point_restore_rate','shield_point_restore_rate','antimatter_restore_rate',
  'credit_income_rate','metal_income_rate','crystal_income_rate','commerce_track_credit_income_rate','mining_track_metal_income_rate',
  'mining_track_crystal_income_rate','orbital_extraction_metal_income_rate','orbital_extraction_crystal_income_rate','unity_mana_restore_rate',
  'trade_credits_income_rate','trade_metal_income_rate','trade_crystal_income_rate']);
const seconds = new Set(['shield_burst_restore_cooldown_duration','hull_point_restore_cooldown_duration_after_damage_taken',
  'armor_point_restore_cooldown_duration_after_damage_taken','ability_cooldown_duration']);

const modifiers = {
  unit: table({
    max_hull_points:'points de coque|hull points',
    max_armor_points:'points de blindage|armor points',
    max_shield_points:'points de bouclier|shield points',
    armor_strength:'force du blindage|armor strength',
    hull_point_restore_rate:'régénération de la coque|hull regeneration',
    armor_point_restore_rate:'régénération du blindage|armor regeneration',
    shield_point_restore_rate:'régénération des boucliers|shield regeneration',
    hull_point_restore_scalar_after_damage_taken:'part de la régénération de coque conservée en combat|share of hull regeneration kept in combat',
    armor_point_restore_scalar_after_damage_taken:'part de la régénération de blindage conservée en combat|share of armor regeneration kept in combat',
    shield_point_restore_scalar_after_damage_taken:'part de la régénération de bouclier conservée en combat|share of shield regeneration kept in combat',
    hull_point_restore_cooldown_duration_after_damage_taken:'délai avant la reprise de la régénération de coque|delay before hull regeneration resumes',
    armor_point_restore_cooldown_duration_after_damage_taken:'délai avant la reprise de la régénération de blindage|delay before armor regeneration resumes',
    hull_crippled_percentage:'points de coque à l’état critique|crippled hull points',
    hyperspace_charge_time:'préparation du saut|jump charge time',
    hyperspace_speed:'vitesse en hyperespace|hyperspace speed',
    max_angular_speed:'vitesse de rotation|turn speed',
    max_linear_speed:'vitesse|speed',
    max_linear_acceleration:'accélération|acceleration',
    max_antimatter:'réserve d’antimatière|antimatter reserve',
    antimatter_restore_rate:'régénération d’antimatière|antimatter regeneration',
    ability_cooldown_duration:'temps de recharge des capacités|ability cooldown',
    ability_antimatter_cost:'coût des capacités en antimatière|ability antimatter cost',
    spell_power:'puissance des capacités|ability power',
    strikecraft_build_time:'temps de fabrication des chasseurs et bombardiers|strikecraft build time',
    max_squadron_capacity:'escadrilles embarquées|squadrons carried',
    shield_burst_restore_cooldown_duration:'délai entre deux sursauts de bouclier|shield burst cooldown',
    shield_burst_restore_points:'boucliers rendus par le sursaut|shields restored by the burst',
    experience_gained_from_unit_death:'expérience gagnée en détruisant des vaisseaux|experience gained from kills',
    experience_gained_from_planet_bombing:'expérience gagnée en bombardant des planètes|experience gained from planet bombing',
    trade_import_points:'points d’exportation à répartir|export points to allocate',
    trade_export_credits_points:'exportations de marchandises|goods exports',
    trade_export_metal_points:'exportations de métal|metal exports',
    trade_export_crystal_points:'exportations de cristal|crystal exports',
    credit_income_rate:'revenu en crédits|credit income',
    metal_income_rate:'revenu en métal|metal income',
    crystal_income_rate:'revenu en cristal|crystal income',
    culture_rate:'production de culture|culture output',
    civilian_research_points:'points de recherche civile|civilian research points',
    military_research_points:'points de recherche militaire|military research points',
    unity_points:'unité|unity'
  }),
  planet: table({
    any_development_track_build_price:'coût du développement planétaire|planet development cost',
    any_development_track_build_time:'durée du développement planétaire|planet development time',
    bombing_damage_taken:'dégâts de bombardement subis|bombing damage taken',
    bombing_population_damage_taken:'pertes de population sous les bombardements|population lost to bombing',
    health_points_restore_rate:'régénération de la santé des planètes|planet health regeneration',
    structure_builder_count:'bâtisseurs de structures|structure builders',
    civilian_research_points:'points de recherche civile|civilian research points',
    military_research_points:'points de recherche militaire|military research points',
    commerce_track_credit_income_rate:'revenu commercial de la planète|planetary commerce income',
    commerce_track_credit_income_rate_per_population:'revenu commercial par habitant|commerce income per population',
    culture_rate:'production de culture|culture output',
    culture_resistance_rate:'résistance à la culture ennemie|resistance to enemy culture',
    enemy_population_assimilation_rate:'assimilation des populations ennemies|enemy population assimilation',
    neutral_population_assimilation_rate:'assimilation des populations neutres|neutral population assimilation',
    factory_exotic_build_time:'temps de production des matériaux exotiques|exotic build time',
    factory_unit_build_price:'prix des vaisseaux|ship price',
    factory_unit_build_time:'temps de construction des vaisseaux|ship build time',
    ignore_shroud_limit:'niveaux de développement regagnés sur les planètes ensevelies|development levels regained on shrouded planets',
    max_allied_population_factor:'allégeance maximale|maximum allegiance',
    max_civilian_structure_slots:'emplacements orbitaux civils|civilian orbital slots',
    max_military_structure_slots:'emplacements orbitaux militaires|military orbital slots',
    max_planet_component_slots:'emplacements de composant planétaire|planet component slots',
    max_garrison_supply:'ravitaillement de la garnison|garrison supply',
    max_health_points:'santé de la planète|planet health',
    max_influence_points:'influence maximale|maximum influence',
    max_population_points:'population maximale|maximum population',
    mining_track_metal_income_rate:'métal des mines planétaires|metal from planetary mines',
    mining_track_crystal_income_rate:'cristal des mines planétaires|crystal from planetary mines',
    mining_track_metal_income_rate_per_population:'métal extrait par habitant|metal mined per population',
    mining_track_crystal_income_rate_per_population:'cristal extrait par habitant|crystal mined per population',
    orbital_extraction_metal_income_rate:'métal des extracteurs orbitaux|metal from orbital extractors',
    orbital_extraction_crystal_income_rate:'cristal des extracteurs orbitaux|crystal from orbital extractors',
    planet_corruption_debuff_strength:'malus de corruption sur la planète|planetary corruption penalties',
    population_growth_rate:'croissance de la population|population growth',
    surveying_track_build_price:'coût des prospections|survey cost',
    surveying_track_build_time:'durée des prospections|survey time',
    structure_build_price:'prix des structures orbitales|orbital structure price',
    structure_build_time:'temps de construction des structures orbitales|orbital structure build time',
    civilian_research_rate_per_population:'vitesse de recherche civile par centaine d’habitants|civilian research rate per 100 population',
    military_research_rate_per_population:'vitesse de recherche militaire par centaine d’habitants|military research rate per 100 population'
  }),
  empire: table({
    civilian_research_rate:'vitesse de recherche civile|civilian research rate',
    military_research_rate:'vitesse de recherche militaire|military research rate',
    military_research_rate_per_population:'vitesse de recherche militaire par habitant|military research rate per population',
    influence_points_recharge_rate:'récupération d’influence|influence recovery',
    max_influence_points:'influence maximale|maximum influence',
    max_supply:'ravitaillement maximal|maximum supply',
    surveying_bonus_exotic_chance:'chance de trouver un matériau exotique en prospectant|chance to find an exotic when surveying',
    trade_credits_income_rate:'crédits du commerce|trade credits',
    trade_metal_income_rate:'métal du commerce|trade metal',
    trade_crystal_income_rate:'cristal du commerce|trade crystal',
    unity_mana_restore_rate:'régénération de la focalisation|focus regeneration',
    unity_max_mana_points:'réserve de focalisation|focus reserve'
  }),
  unit_factory: table({ build_time:'temps de construction des vaisseaux|ship build time' }),
  exotic_factory: table({ build_time:'temps de production des matériaux exotiques|exotic build time' }),
  npc: table({
    sell_crystal_credits_received:'crédits reçus en vendant du cristal|credits received when selling crystal',
    sell_metal_credits_received:'crédits reçus en vendant du métal|credits received when selling metal'
  }),
  weapon: table({
    damage:'dégâts|damage',
    cooldown_duration:'temps de rechargement|reload time',
    range:'portée|range',
    tracking_speed:'vitesse de suivi|tracking speed',
    bypass_shields_chance:'chance de traverser les boucliers|chance to bypass shields'
  }),
  bombing: table({
    damage:'dégâts de bombardement planétaire|planetary bombing damage',
    cooldown_duration:'rechargement du bombardement planétaire|planetary bombing reload time',
    range:'portée du bombardement planétaire|planetary bombing range'
  })
};

// Weapon families: with an article ("dégâts des faisceaux") and in a list ("faisceaux").
const weapons = table({
  gauss:'des canons Gauss|Gauss cannon', autocannon:'des autocanons|autocannon', point_defense:'de la défense ponctuelle|point defense',
  missile:'des missiles|missile', beam:'des faisceaux|beam', mem_drone:'des drones|drone', laser:'des lasers|laser',
  plasma:'des armes à plasma|plasma', pulse:'des armes à impulsions|pulse', mem_ion:'des armes ioniques|ion',
  mem_weapon_custom:'des armes spécialisées|specialized weapon', mem_plasma_bomb:'des bombes à plasma|plasma bomb',
  sgr_plasma_bomb:'des bombes à plasma|plasma bomb', energy:'des armes à énergie|energy', physical:'des armes physiques|physical',
  rail_gun:'des railguns|railgun', sgr_gravity_wave:'des ondes gravitationnelles|gravity wave'
});
const units = table({
  strikecraft:'chasseurs et bombardiers|strikecraft', corvette:'corvettes|corvettes', frigate:'frégates|frigates', cruiser:'croiseurs|cruisers',
  mem_superheavy_cruiser:'croiseurs super-lourds|super-heavy cruisers', capital_ship:'capitaux|capital ships',
  mem_supercapital:'super-capitaux|supercapitals', super_capital_ship:'vaisseaux amiraux|command ships', titan:'Titans|titans',
  structure:'structures orbitales|orbital structures', starbase:'bases stellaires|starbases', mem_advanced_station:'stations avancées|advanced stations',
  mem_limited_capital:'capitaux à limite|limited capital ships', mem_utility:'vaisseaux utilitaires|utility ships',
  mem_hero1:'vaisseaux héros|hero ships', mem_hero2:'vaisseaux héros|hero ships', superweapon:'super-armes|superweapons', planet:'planètes|planets',
  sgr891_asuran_2:'Essaim et Corvette-Blocs|Swarm and Block Corvette',
  sgr891_asuran_3:'Ha’tak et Beliskner infectés|infected Ha’tak and Beliskner',
  sgr891_asuran_4:'Antaeus, Epheus et Cuirassé-Blocs|Antaeus, Epheus and Block Battleship'
});
// Planet types: adjectives go after "planètes"; the others stand alone.
const planets = table({
  desert:'désertiques|desert', ice:'de glace|ice', volcanic:'volcaniques|volcanic', oceanic:'océaniques|oceanic', swamp:'primordiales|primordial',
  ferrous:'ferriques|ferrous', crystalline:'cristallines|crystalline', irradiated:'irradiées|irradiated', magnetic:'géomagnétiques|geomagnetic',
  barren:'arides|barren', terran:'de type terrestre|terran', city:'urbaines|city'
});
const bodies = table({
  gas_giant:'géantes gazeuses|gas giants', moon:'lunes arides|barren moons', ice_moon:'lunes de glace|ice moons', volcanic_moon:'lunes volcaniques|volcanic moons',
  asteroid:'astéroïdes|asteroids', ice_asteroid:'astéroïdes de glace|frozen asteroids', hive_asteroid:'astéroïdes-ruches|hive asteroids',
  pirate_base:'repaires pirates|pirate hideouts', shattered:'planètes brisées|shattered planets', ship_graveyard:'cimetières de vaisseaux|ship graveyards'
});
const factories = table({ corvette:'corvettes|corvettes', frigate:'frégates|frigates', cruiser:'croiseurs|cruisers' });
const tracks = table({ mining:'exploitation minière|mining', research:'recherche|research', commerce:'commerce|commerce' });
module.exports = {pair,share,perSecond,seconds,modifiers,weapons,units,planets,bodies,factories,tracks};
