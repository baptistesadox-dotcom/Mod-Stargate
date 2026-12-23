// Fiches de vaisseaux : ce que dit le texte contre ce que fait la fiche (portee, escadrilles, bouclier, nombre de canons)
const {E,PJ,COURT,T,nom,gui,list}=require('./lib.cjs');
const vus=new Set();for(const p of PJ){const j=E(p,'player');for(const u of [...new Set([...(j.buildable_units||[]),...(j.faction_buildable_units||[]),...(j.structures||[])])]){if(vus.has(u))continue;vus.add(u);const U=E(u,'unit');const d=T(gui(u)?.description);if(!d)continue;const W=(U.weapons?.weapons||[]).filter(w=>!w.required_unit_item).map(w=>E(w.weapon,'weapon')).filter(Boolean);const pmax=Math.max(0,...W.map(w=>w.range||0));const h=U.health?.levels?.[0]||{};const esc=U.carrier?.base_max_squadron_capacity;const pb=[];
 for(const m of d.matchAll(/(\d[\d  ]{2,7}) ?m\b/g)){const v=+m[1].replace(/\D/g,'');const ranges=W.map(w=>w.range);const L=(U.health?.levels||[]).length;if(!ranges.includes(v))pb.push('portee annoncee '+v+' / armes '+[...new Set(ranges)].join('/'))}
 for(const m of d.matchAll(/(\d[\d  ]{2,7}) (points )?de bouclier/g)){const v=+m[1].replace(/\D/g,'');const s=(U.health?.levels||[]).map(l=>l.max_shield_points);if(!s.includes(v))pb.push('bouclier annonce '+v+' / fiche '+s.slice(0,3).join('/'))}
 for(const m of d.matchAll(/(\d+|une|deux|trois|quatre|cinq|six) escadrilles?/gi)){const v={une:1,deux:2,trois:3,quatre:4,cinq:5,six:6}[m[1].toLowerCase()]??+m[1];if(esc===undefined)pb.push('annonce '+v+' escadrilles, pas de hangar');else if(v!==esc)pb.push('annonce '+v+' escadrilles / fiche '+esc)}
 if(/(pas|aucun|sans|ni [^.]{0,20}ni) (de )?bouclier/i.test(d)&&h.max_shield_points>0)pb.push('texte sans bouclier / fiche '+h.max_shield_points);
 if(/sans armes?|non armé|aucune arme/i.test(d)&&W.length)pb.push('texte sans arme / '+W.length+' armes');
 if(/faisceau|rayon/i.test(d)&&!W.some(w=>(w.tags||[]).includes('beam'))&&!/bombard/i.test(d)&&W.length)pb.push('texte parle de faisceau, aucune arme beam');
 if(/missile|torpille/i.test(d)&&!W.some(w=>(w.tags||[]).some(t=>/missile|torpedo/.test(t)))&&W.length&&!/contre les|abat|intercept|anti/i.test(d))pb.push('texte parle de missiles, aucune arme missile');
 if(pb.length)console.log(COURT[p],'|',u,'|',nom(u),'|',pb.join(' ; '),'|',d.slice(0,260).replace(/\n/g,' / '))}}
console.log('fiches lues',vus.size);
