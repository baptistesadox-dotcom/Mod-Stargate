// node lueurs.cjs <dossier effects> : lueur plate posee sur chaque grille de reacteur, sans flamme. L'eclat monte et descend lentement.
const fs = require('fs'), path = require('path'), n0 = { x: [0, 0], y: [0, 0], yaw: [0, 0], pitch: [0, 0], roll: [0, 0] };
for (const [nom, w, h, t] of [['aile', 21, 21, 4], ['ventre', 26, 13, 4.6], ['centre', 40, 27, 5.2]]) fs.writeFileSync(path.join(process.argv[2], 'sgr95_scorpion_lueur_' + nom + '.particle_effect'), JSON.stringify({ version: 2,
  nodes: [{ id: 0, name: 'grille', ...n0, z: [.6, .6] }],
  emitters: [{ id: 0, name: 'lueur', type: 'point', emit_rate: { primary_emit_rate: [2 / t, 2 / t].map(x => Math.round(x * 1e4) / 1e4) }, particle: { type: 'billboard', render_layer: 0, max_duration: [t * .75, t], color: 'ff3f7fb8', fade_in_time: [t * .35, t * .35], fade_out_time: [t * .35, t * .35],
    billboard: { render_with_additive_blending: true, shader_type: 'uber_multiply_color', facing_type: 'face_particle_direction', width: [w, w], height: [h, h], texture_0: 't_softglow2', uber_constants: { basic_constants: { emissive_factor: .45, depth_fade_opacity: .9 } } }, mesh: {} }, forward_velocity: [0, 0] }],
  emitter_to_node_attachments: [{ attacher_id: 0, attachee_id: 0 }], max_effect_radius_scalar: 2 }, null, 2) + '\n');
