const {E,PJ,COURT,nom,couche,index,read,walk}=require('./lib.cjs');
const sm=index('entities').get('normal_start_mode.start_mode');
const lire=c=>c.map(x=>read(x.p));
const SM=lire(sm);
for(const p of PJ){const j=E(p,'player');let hp=null,sa=null;for(const s of SM){const a=(s.faction_configurations||s.factions||Object.values(s).find(Array.isArray)||[]);const f=Array.isArray(a)?a.find(x=>x.player_definition_id===p):a[p];if(f){hp=f.home_planet;sa=f.starting_assets;break}}
 const lab=['lab_civilian','lab_military'].map(k=>{const u=Object.keys(Object.fromEntries([...index('entities')])).find(n=>n.startsWith(({sgr_tauri:'tauri',sgr_ancients:'ancients',sgr_asgard:'asgard',sgr_goauld:'goauld',sgr_goauld_baal:'goauld',sgr_wraith:'wraith',sgr_asurans:'asurans',sgr_ori:'ori'})[p]+'_orbital_'+k)&&n.endsWith('.unit'));return u&&u.replace('.unit','')});
 console.log('\n'+COURT[p],'| planete mere',JSON.stringify(hp).slice(0,260));
 for(const l of lab){const u=E(l,'unit');console.log('   ',l,'| slots',JSON.stringify(u?.structure?.slots_required??u?.structure),'| recherche',JSON.stringify(u?.structure?.research||u?.research||'').slice(0,150))}}
