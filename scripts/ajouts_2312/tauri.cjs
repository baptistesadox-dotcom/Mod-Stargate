'use strict';
const { get,copy,unit,revise,create,full,ship,shipItem,skill,tag,add,translate,localized,hint,spell,filter,byId,units,friends,majors,self,target,first,test,has,not,buffed,when,single,op,or,area,nearby,apply,buff,event,pulse,expire }=require('./core.cjs');

// 01 et 06. Les types supplémentaires sont déclarés dans M.E.M.
// Le joueur choisit comment employer ses emplacements de hangar existants.
function wing(id,template,kind,pre,carriers,labels,slot,mutate) {
  ship('tauri',id,template,labels,u=>{
    u.strikecraft.kind=kind;
    u.strikecraft.required_research_prerequisites=[[pre]];
    if(!u.weapons.weapons.some(w=>w.weapon===u.ai.attack_target_type_groups_matching_weapon)) u.ai.attack_target_type_groups_matching_weapon=u.weapons.weapons[0].weapon;
    mutate?.(u);
  },{group:'buildable_strikecraft'});
  for(const hull of carriers) revise(hull,'unit',u=>{add(u.carrier.strikecraft_kinds,kind);});
  hint(pre,id);
  // Nom de la catégorie dans le choix d'escadrille du hangar.
  translate('mem_strikecaft_kind_custom'+kind.at(-1)+'_name',...slot);
}
wing(full('x301'),'goauld_interceptor_deathglider','mem_custom_strikecraft1','tauri_research_x301_controls',['tauri_x303_prometheus'],
  ['X-301 expérimental','Experimental X-301','Patrouille du Prométhée. Le SGC a neutralisé le rappel du planeur goa’uld. Cette escadrille intercepte les appareils ennemis.','Prometheus patrol. The SGC disabled the Goa’uld glider’s recall system. This experimental squadron intercepts enemy craft.'],['Prototype X-301','X-301 prototype']);
const skip=full('f302_jump');
const research=copy(get('tauri_research_pilot_lock','research_subject'));
delete research.unit_modifiers;
Object.assign(research,{field_coord:[3,2],prerequisites:[['tauri_research_pilot_lock']],name_uppercase:skip+'_name_uppercase',
  ...localized(skip,['Calcul de saut sous bouclier','Under-shield jump calculations','Les pilotes calculent un bref passage en hyperespace pour frapper directement une coque protégée.','Pilots plot a brief hyperspace jump to strike a shielded hull directly.'])});
const art=get('tauri_f302','unit_skin').skin_stages[0].gui;
Object.assign(research,{hud_icon:art.hud_icon,tooltip_picture:art.tooltip_picture});
create(skip,'research_subject',research);
revise('sgr_tauri','player',p=>{add(p.research.research_subjects,skip,'tauri_research_pilot_lock');});
wing(full('f302_strike'),'tauri_f302','mem_custom_strikecraft2',skip,['tauri_carrier','tauri_bc304'],
  ['F-302 de frappe hyperspatiale','F-302 hyperstrike wing','Escadrille du Cerberus et du BC-304. La passe de microsaut vise directement la coque des grands vaisseaux.','Cerberus and BC-304 squadron. Its microjump attack run targets the hull of large ships directly.'],['Frappe hyperspatiale','Hyperstrike'],u=>{
    // Le moteur représente la passe par l’attaque en piqué et le type de dégâts.
    const gun=full('f302_hull'),w=copy(get('tauri_f302_gun','weapon'));
    const roles=get('tauri_f302_bomber','unit').ai.attack_target_type_groups;
    w.damage_affect_type='hull_only';
    w.attack_target_type_groups=copy(roles);
    create(gun,'weapon',w);
    for(const slot of u.weapons.weapons) slot.weapon=gun;
    u.ai=copy(unit('tauri_f302_bomber').ai);
    u.ai.attack_target_type_groups_matching_weapon=gun;
  });

// 02. La transformation est un équipement exclusif du BC-304 standard.
// Cela conserve son expérience, son nom de joueur et son décompte de ravitaillement.
// Refait le 26/12/2026 (« la conversion ne fonctionne pas ») : pièce visible sur la coque (scripts/retours_2612), deux escadrilles de plus,
// et réarmement automatique de tous les porte-chasseurs proches, lui compris. Avant, il ne visait qu'un autre vaisseau ayant déjà subi des pertes.
const kor=full('korolev'), pertes=has('has_missing_strikecraft',{amount_missing_threshold:1});
spell(kor,'tauri_bc304',
  ['Conversion BC-304 · Korolev','BC-304 refit · Korolev','Transforme un BC-304 de série en Korolev, poste de réarmement de la flotte : nom et couleurs russes sur la coque, 2 escadrilles de plus, chasseurs reconstruits 25 % plus vite. Toutes les 40 s, remplace jusqu’à 4 appareils perdus sur chaque porte-chasseurs allié proche, lui compris.','Refits a standard BC-304 as the Korolev, a fleet rearming post: Russian name and colors on the hull, 2 more squadrons, strikecraft rebuilt 25% faster. Every 40 s, replaces up to 4 lost craft on each nearby friendly carrier, itself included.'],
  {item:true,values:{cd:40,range:7200,craft:4},filters:{carrier:filter([...units,'starbase','structure'],friends,{constraints:[has('is_carrier'),pertes]})},
   ads:{effect_alias_bindings:[{alias_name:kor+'_plein',alias_binding:{particle_effect:'self_repairing_armor_activate_medium'}}]},
   cast:or(nearby('carrier'),test(self,pertes)),
   actions:area('range','carrier',[op('build_instant_strikecraft',{build_strikecraft_count:'craft'}),op('play_point_effect',{effect_definition:{binding:'action_data_source',mesh_point:'center',effect:kor+'_plein'}})],{include_radius_origin_unit:true})});
shipItem('tauri',kor,'tauri_bc304','utility',[tag('serial304',['tauri_bc304'],'tauri_bc304_name')],'tauri_research_era2_bc304_program',kor,
  {unit_modifiers:[{modifier_type:'max_squadron_capacity',value_behavior:'additive',values:[2]},{modifier_type:'strikecraft_build_time',value_behavior:'scalar',values:[-0.25]}]});
hint('tauri_research_era2_bc304_program',kor);

// 03. Même catégorie et même coque que le modèle de série. Conserver les
// quatre emplacements de compétences et leur progression.
const sun=full('sun_tzu'),mark=sun+'_focus';
const markAbility=copy(get('sgr90_designation','ability')),markData=copy(get(markAbility.action_data_source,'action_data_source'));
Object.assign(markAbility.gui,localized(mark,['Tir coordonné du Sun Tzu','Sun Tzu coordinated fire','Désignez un grand vaisseau. Les tirs de la flotte sur cette cible profitent de la solution de tir du Sun Tzu.','Designate a large ship. The fleet benefits from the Sun Tzu’s firing solution against that target.']));
markAbility.action_data_source=mark;
markData.target_filters.find(f=>f.target_filter_id==='target').target_filter.unit_types=majors;
const markBuff=copy(get('sgr90_designation_0','buff'));
markBuff.gui.name=mark+'_name';
markBuff.gui.description &&=mark+'_description';
for(const a of markAbility.active_actions.actions.actions)for(const p of a.operators||[])if(p.buff==='sgr90_designation_0')p.buff=mark;
create(mark,'ability',markAbility);create(mark,'action_data_source',markData);create(mark,'buff',markBuff);
ship('tauri',sun,'tauri_bc304',['BC-304 Sun Tzu','BC-304 Sun Tzu','BC-304 chinois de série. Désignez le vaisseau capital ou le Titan ennemi sur lequel concentrer les tirs de l’escorte.','Chinese production BC-304. Designate an enemy capital ship or titan for concentrated escort fire.'],u=>{
  u.abilities[0].abilities[0]=mark;
});
hint('tauri_research_era2_bc304_program',sun);

// 05. Interrompre uniquement le Sermon, y compris les effets déjà émis par ce Prêcheur.
const jam=full('anti_prior'),sermon='ori_ability_prior_sermon';
const bearers=get('sgr_ori','player').buildable_units.filter(id=>unit(id).abilities?.some(g=>g.abilities.includes(sermon)));
spell(jam,'tauri_research_anti_prior_disruptor.research_subject',
  ['Disrupteur anti-prêcheur','Anti-Prior disruptor','Visez un Prêcheur pour interrompre son Sermon d’Origine et empêcher sa reprise pendant le brouillage.','Target a Prior to interrupt their Sermon of Origin and block further sermons during interference.'],
  {values:{cd:52,range:7200,duration:14},filters:{prior:byId(bearers)},pre:'tauri_research_anti_prior_disruptor',
  aim:'prior',cast:true,actions:single(target,apply(jam))});
buff(jam,{active_duration:'duration'},jam,true);
skill('tauri_cruiser_ares',jam);hint('tauri_research_anti_prior_disruptor',jam);
revise(sermon,'ability',a=>{a.active_actions.actions.constraint=not(test(self,buffed(jam)));});
revise('ori_buff_prior_sermon','buff',b=>{b.time_actions=[pulse('fixed_one',expire,test(first,buffed(jam)))];});
