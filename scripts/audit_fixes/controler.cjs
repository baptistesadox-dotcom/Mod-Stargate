// Contrôle après une série : vérificateur du mod, liens, puis scripts d'audit demandés, sans toucher aux données de l'audit.
'use strict';
const {spawnSync}=require('node:child_process'),path=require('node:path'),os=require('node:os'),fs=require('node:fs');const root=path.resolve(__dirname,'../..'),A=path.join(root,'docs/audits/gameplay_ui_2026-12-22');
const out=path.join(os.tmpdir(),'sgr_post_audit');fs.cpSync(path.join(A,'donnees'),path.join(out,'donnees'),{recursive:true});fs.mkdirSync(path.join(out,'planches'),{recursive:true});
const v=spawnSync('node',[path.join(root,'scripts/legacy_tools/Verifier_SGR2.js'),path.join(root,'mod/SGR2_Lore_Overhaul'),path.join(out,'verif.md')],{encoding:'utf8'});console.log(v.stdout.trim().split('\n').at(-1));
// Règle du moteur, vue au démarrage du jeu et non couverte par le vérificateur : level_count = nombre de rangs = nombre de valeurs.
{const o=require('../research_effects/overlay.cjs');let n=0;const lire=(i,e)=>{try{return o.entity(i,e)}catch{return null}};
 for(const [f,p] of o.known){if(!p.startsWith(o.base))continue;
  if(f.endsWith('.ability')){const a=lire(f.slice(0,-8),'ability'),d=a?.action_data_source&&lire(a.action_data_source,'action_data_source');if(d&&a.level_source==='internal_level'&&a.min_required_unit_levels&&(d.level_count??1)!==a.min_required_unit_levels.length){n++;console.log('RANGS',f)}}
  if(f.endsWith('.action_data_source')){const d=lire(f.slice(0,-19),'action_data_source'),c=d?.level_count??1;for(const v of d?.action_values||[])for(const l of [v.action_value?.values,v.action_value?.ratio?.ratio_values])if(l&&l.length!==c){n++;console.log('VALEURS',f,v.action_value_id,l.length,'au lieu de',c)}}}
 console.log('rangs de capacité :',n,'écart(s)')}
for(const s of ['axe1_unites','axe2_liens','axe4_recherches','axe2_cumuls','axe3_objets',...process.argv.slice(2)]){const r=spawnSync('node',[path.join(A,'scripts',s+'.mjs')],{encoding:'utf8',env:{...process.env,AUDIT_OUT:out},maxBuffer:1<<28});fs.writeFileSync(path.join(out,s+'.txt'),r.stdout+r.stderr);if(r.status)console.log('ÉCHEC',s,r.stderr.slice(0,300));if(s==='axe2_liens')console.log(r.stdout.split('\n').filter(l=>/^##/.test(l)).join(' ; '))}
console.log('sorties :',out);
