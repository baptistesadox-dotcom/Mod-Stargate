const {E,PJ,COURT,index,read,list}=require('./lib.cjs');
const PRE={sgr_tauri:'tauri',sgr_ancients:'ancients',sgr_asgard:'asgard',sgr_goauld:'goauld',sgr_goauld_baal:'goauld',sgr_wraith:'wraith',sgr_asurans:'asurans',sgr_ori:'ori'};
const cum=(j,type)=>{const pt=(j.planet_types||[]).find(x=>[].concat(x.planet_type||x.planet_types||[]).includes(type));if(!pt)return null;const t=pt.tracks||{};const res={};for(const k in t){let c=0,m=0;const lv=[];for(const n of t[k]){if(n.max_civilian_structure_slots!==undefined)c=n.max_civilian_structure_slots;if(n.max_military_structure_slots!==undefined)m=n.max_military_structure_slots;lv.push([c,m])}if(lv.some(x=>x[0]||x[1]))res[k]=lv.map(x=>x.join('/')).join(' ')}return res};
for(const p of PJ){const j=E(p,'player');const T=(j.planet_types||[]).map(x=>[].concat(x.planet_type||x.planet_types||[]).join('+'));
 const lab=E(PRE[p]+'_orbital_lab_civilian','unit');const lm=E(PRE[p]+'_orbital_lab_military','unit');
 console.log('\n'+COURT[p],'| types:',T.join(', ').slice(0,200));
 for(const t of T.filter(x=>/home|capital|terran|city|ferrous/i.test(x)))console.log('   ',t,JSON.stringify(cum(j,t.split('+')[0])));
 console.log('    labo civil',JSON.stringify(lab.structure).slice(0,300),'| points',JSON.stringify(Object.fromEntries(Object.entries(lab).filter(([k])=>/research|point|domain/i.test(k)))).slice(0,300))}
