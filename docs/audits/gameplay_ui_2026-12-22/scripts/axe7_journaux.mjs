// Axe 7 : ce que l'IA fait réellement, d'après la télémétrie des journaux de parties (lecture seule).
import * as b from './base.mjs';
import readline from 'node:readline';
const dir=b.path.join(process.env.LOCALAPPDATA,'sins2/logs');
const files=b.fs.readdirSync(dir).filter(f=>/2026-12-2[012]/.test(f));
const snap=[],stalls=[],hulls=[],items=[];
for(const f of files){let game=0,last=-1;const diff={};const rl=readline.createInterface({input:b.fs.createReadStream(b.path.join(dir,f),'utf8')});
  for await(const l of rl){
    if(l.includes('Player status: ')){let o;try{o=JSON.parse(l.slice(l.indexOf('Player status: ')+15))}catch{continue}if(o.game_time_seconds<last-1)game++;last=o.game_time_seconds;snap.push({f,game,...o})}
    else if(l.includes('AI STALL player=')){const m=/player="([^"]+)" kind=(\w+) duration=(\d+) details=(.*)$/.exec(l);if(m){let d={};try{d=JSON.parse(m[4])}catch{const n=[...m[4].matchAll(/"item":"([^"]*)"[^{}]*"result":\{[^{}]*\}[^{}]*"native_status":"?([^",}]*)/g)].map(x=>x[1]+' : '+x[2]);d={why:{raw:n}}}
      const w=d.why||{};stalls.push({f,game,joueur:m[1],genre:m[2],durée:+m[3],blocages:w.raw||b.list(w.blocked_tasks).map(t=>(t.candidate?.item||t.task)+' : '+(t.candidate?.native_status||t.candidate?.result?.reason))})}}
    else if(l.includes('fleet_members')){const m=/player=(\d+).*hulls=(.*)$/.exec(l);if(m)hulls.push({f,game,p:+m[1],h:m[2]})}
    else if(l.includes('event=installed')){const m=/player=<player\((\w+)\).*item=(\S+)/.exec(l);if(m)items.push({f,game,p:m[1],i:m[2]})}}}
const games=Object.values(Object.groupBy(snap,s=>s.f+'#'+s.game)).filter(g=>Math.max(...g.map(x=>x.game_time_seconds))>1200&&Math.min(...g.map(x=>x.game_time_seconds))<600) // les sauvegardes rechargées sont écartées;
const rows=[];
for(const g of games)for(const p of Object.values(Object.groupBy(g,x=>x.player_index))){const T=Math.max(...p.map(x=>x.game_time_seconds));for(const at of [900,1800,3600,5400,7200,T]){if(at>T)continue;const s=p.reduce((a,c)=>Math.abs(c.game_time_seconds-at)<Math.abs(a.game_time_seconds-at)?c:a);if(at===T&&rows.at(-1)?.t===Math.round(s.game_time_seconds/60)&&rows.at(-1)?.Joueur===s.name)continue;
  rows.push({Journal:g[0].f.slice(17,45),Partie:g[0].game,Joueur:s.name,Faction:s.faction_definition_id,IA:s.is_ai,Éliminé:s.has_lost,t:Math.round(s.game_time_seconds/60),Crédits:Math.round(s.credits),Métal:Math.round(s.metal),Cristal:Math.round(s.crystal),Planètes:s.planets,Rav:s.used_fleet_supply+'/'+s.max_fleet_supply,Corv:s.corvettes,Frég:s.frigates,Crois:s.cruisers,Cap:s.capital_ships,Titans:s.titans,Bases:s.starbases,TechCiv:s.civilian_techs,TechMil:s.military_techs,PalCiv:s.civilian_research_tier,PalMil:s.military_research_tier,RevCr:b.round(s.credits_income,1),RevM:b.round(s.metal_income,1),RevC:b.round(s.crystal_income,1)})}}
b.csv('ia_telemetrie',rows);b.csv('ia_blocages',stalls);
for(const r of rows)console.log([r.Journal,r.Partie,r.t+'min',r.Faction.replace('sgr_',''),r.IA?'IA':'HUMAIN',r.Éliminé?'ELIM':'',r.Crédits+'/'+r.Métal+'/'+r.Cristal,'pl'+r.Planètes,r.Rav,`c${r.Corv} f${r.Frég} cr${r.Crois} K${r.Cap} T${r.Titans} sb${r.Bases}`,`tech ${r.TechCiv}/${r.TechMil} pal ${r.PalCiv}/${r.PalMil}`,`rev ${r.RevCr}/${r.RevM}/${r.RevC}`].filter(Boolean).join(' | '));
console.log('--- blocages (partie la plus longue)');const big=stalls.filter(s=>s.f===files.toSorted((a,c)=>b.fs.statSync(b.path.join(dir,c)).size-b.fs.statSync(b.path.join(dir,a)).size)[0]);
for(const[k,v]of Object.entries(Object.groupBy(big,s=>s.joueur+' '+s.genre)))console.log(k,v.length,'max',Math.max(...v.map(x=>x.durée))+'s',Object.entries(Object.groupBy(v.flatMap(x=>x.blocages),x=>x)).map(([a,c])=>[a,c.length]).sort((a,c)=>c[1]-a[1]).slice(0,5).map(x=>x.join('×')).join(' ; '));
b.save('ia_coques_vues',b.uniq(hulls.flatMap(h=>h.h.split(',').map(x=>x.split(':')[0]))));b.save('ia_objets_installes',Object.fromEntries(Object.entries(Object.groupBy(items,i=>i.p)).map(([k,v])=>[k,Object.fromEntries(Object.entries(Object.groupBy(v,x=>x.i)).map(([a,c])=>[a,c.length]))])));
