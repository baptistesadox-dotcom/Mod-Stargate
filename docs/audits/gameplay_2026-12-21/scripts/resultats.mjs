import fs from 'node:fs';
import path from 'node:path';
import {raw,fn,tailles,formats} from './lecture.mjs';
import assert from 'node:assert/strict';
import {ids,frIds,out,fromOut,saveJson,round,price,list,sum,avg,med,uniq,count,group,csv} from './base.mjs';
import {sizes,blocks,profils,ecos} from './grille.mjs';
const worlds=[0,1].map(()=>sizes.map(s=>parseInt(s)));
const pct=(n,d=1)=>round(n*100/d,2);
const clamp=n=>Math.min(100,Math.max(0,n));
const interval=(vals,diff=false,ids=null)=>{
 // Écart type de la moyenne des blocs indépendants (jamais des rotations).
 const m=avg(vals),n=vals.length;
 const sub=ids?Object.values(group(vals.map((v,i)=>[v,ids[i]]),t=>t[1])).map(a=>a.map(t=>t[0])):[vals];
 const half=1.96*Math.sqrt(sum(sub.map(b=>{const mu=avg(b);return b.length>1?sum(b.map(v=>(v-mu)**2))*b.length/(b.length-1):0})))/n;
 const bound=x=>diff?round(x*100):round(clamp(x*100));
 // En cas d'absence totale de succès ou d'échec, donner une borne de score par bloc.
 if(!diff&&n&&(m===0||m===1)){
  const extreme=1.96**2/(n+1.96**2);
  return m===0?[0,bound(extreme)]:[bound(1-extreme),100];
 }
 return [bound(m-half),bound(m+half)];
};
const modeInfo=(m,z)=>({Format:formats[m],Carte:tailles[z],Mondes:worlds[m][z]});
const stat=(a,i)=>a.filter(b=>b[i]!=null);
const scalar=(a,i)=>avg(a.map(v=>v[i]));
const mval=(a,i)=>med(a.map(v=>v[i]));
const share=(a,i)=>pct(a.filter(b=>b[i]>0).length,a.length);
function rank(arr,i){
 const max=Math.max(...arr);
 return arr[i]===max?1/arr.filter(k=>k===max).length:0;
}
const summaries=[],rankings=[],seats=[],pairs=[],effect=[],times=[],usages=[],strats=[],names={},seen={},sets={},balanced=[],totals=[],miniGrid=[];
const requested=process.argv.slice(2);
const allVariants=(requested.length?requested:['actuel',...fs.readdirSync(path.join(out,'essais')).filter(x=>x.endsWith('.jsonl.gz')&&!x.startsWith('actuel.')).map(x=>x.split('.')[0])]).filter(v=>fs.existsSync(fn(v))&&fs.existsSync(fn(v,'.json')));
assert.ok(allVariants[0]==='actuel');
for(const v of allVariants){
 const meta=fromOut('essais/'+v+'.json');const [variant,nd,nf,subset]=meta.cfg.split(':'); assert.equal(variant,v);

 const spec=new Map([...blocks(+nd,+nf,subset)].filter(b=>v!=='commun'||b.z>=3).map(b=>[b.key,b]));
 const detailed=v==='actuel', full=!subset||subset==='tous';
 const vals={}, base='actuel';
 let checked=0;
 for(const {key,rot,w,e,t,p,m,z} of raw(v)){
  const s=spec.get(key);assert.ok(s);checked++;
  const order=p.map(o=>o[0]);
  assert.deepEqual(order,[...s.factions.slice(rot),...s.factions.slice(0,rot)]);
  const seat=order.indexOf(w);assert.ok(seat>=0);
  const rec=vals[key]??={m,z,key,wins:Array(8).fill(0),cohort:s.factions,seats:[],n:0};
  assert.ok(!rec.seats.includes(rot));rec.n++;rec.seats.push(rot);rec.wins[w]++;
  const baseKey=m+'-'+z;
  const rec2=seen[baseKey]??={m,z,games:0,finish:0,alive:[],scoreT:[],seat:Array(m?8:2).fill(0),time:[],leaderP:[],leaderF:[],seatOpen:[],first:[],p:Array.from({length:8},()=>[])};
  rec2.games++;rec2.finish+=e;rec2.seat[seat]++;rec2.alive.push(sum(p.map(x=>x[1])));rec2.time.push(t);
  const tpl=p.map(x=>x[1]?x[2]:-1),tfl=p.map(x=>x[1]?x[12]:-1);
  if(!e){rec2.leaderP.push(+(tpl[seat]===Math.max(...tpl)));rec2.leaderF.push(+(tfl[seat]===Math.max(...tfl)))}
  for(const [index,x] of p.entries()){
   const f=x[0]; const dk=s.docs[s.factions.indexOf(f)];
   const r=[...x.slice(0,16),+(f===w),+(w===f&&e),rank(tpl,index),rank(tfl,index),t,dk,s.biome,x[23],x[24],x[26],+(x[6]>0&&!x[23]),+(x[6]>0&&x[10]==null&&!x[24]),x[27],x[19],x[20],x[25],x[21],x[22]];
   rec2.p[f].push(r);
   if(detailed){
    const row=sets[baseKey+'-'+f]??={f,m,z,ts:{},units:{},techs:{},tot:0,paid:0,dual:0};row.tot++;
    for(const [sec,position] of Object.entries(x[16])){
     const tm=row.ts[sec]??=[];tm.push(position);
    }
    for(const [uid,n] of Object.entries(x[17])){
     const cell=row.units[uid]??=[0,0];cell[0]++;cell[1]+=n;
    }
    for(const uid of x[18])row.techs[uid]=(row.techs[uid]||0)+1;
    row.paid+=sum(Object.values(x[17]));
    if(x[15])row.dual++;
   }
  }
 }
 assert.equal(checked,meta.n);assert.equal(spec.size,Object.keys(vals).length);
 const cohort=Object.values(vals);for(const b of cohort)assert.equal(b.n,b.m?8:2);
 for(const row of Object.values(sets)){
  const {m,z,f,tot,ts,units,techs,paid}=row;
  const opt={Essai:v,...modeInfo(m,z),Faction:frIds[f]};
  for(const [sec,ar] of Object.entries(ts))times.push({...opt,Minute:+sec/60,Présents:ar.length,Départs:tot,Planètes_détenues:mval(ar,0),Ravitaillement_en_service:mval(ar,1),Plafond:mval(ar,2),Crédits:mval(ar,3),Métal:mval(ar,4),Cristal:mval(ar,5),Recherches:mval(ar,6),Militaire:mval(ar,7),Civil:mval(ar,8),Capitaux:mval(ar,9)});
  for(const [id,[n,k]] of Object.entries(units))usages.push({...opt,N:tot,Type:'unité',ID:id,Parties_avec:n,Fréquence_pct:pct(n,tot),Nombre:k,Total_constructions:paid,Part_des_coques_pct:pct(k,paid)});
  for(const [id,n] of Object.entries(techs))usages.push({...opt,N:tot,Type:'recherche',ID:id,Parties_avec:n,Fréquence_pct:pct(n,tot),Nombre:n});
 }
 const metrics=[];
 for(const cell of Object.values(seen)){
  const {m,z,games,finish,alive,seat,p,time}=cell;
  const metaCell={Essai:v,...modeInfo(m,z)};
  const bs=cohort.filter(b=>b.m===m&&b.z===z);
  seats.push({...metaCell,Parties:games,Par_élimination:finish,Par_score:games-finish,Elimination_pct:pct(finish,games),Durée_moy_min:round(avg(time)/60),Survivants_moy:round(avg(alive)),Gagnant_score_premier_territoire_pct:pct(avg(cell.leaderP)),Gagnant_score_premier_flotte_pct:pct(avg(cell.leaderF)),...Object.fromEntries(seat.map((k,i)=>['Siège_'+(i+1)+'_pct',pct(k,games)])),Amplitude_pts:pct(Math.max(...seat)-Math.min(...seat),games)});
  for(const [f,a] of p.entries()){
   if(!a.length)continue;
   const first=bs.filter(b=>b.cohort.includes(f));const prob=first.map(b=>b.wins[f]/b.n);
   const strata=m?null:first.map(b=>b.cohort.find(k=>k!==f));
   const [lo,hi]=interval(prob,false,strata);
   const N=a.length;const wins=sum(a.map(r=>r[16]));const pwin=wins/N;
   assert.equal(N,first.length*(m?8:2));assert.ok(Math.abs(avg(prob)-pwin)<1e-8);
   const fa=frIds[f],cible=m?12.5:50,rate=pct(pwin);
   const metric={...metaCell,Faction:fa,N,Blocs:first.length,Victoires:wins,Taux_pct:rate,Bas_95:lo,Haut_95:hi,Cible_pct:cible,Écart_relatif:round(pwin*100/cible-1,4),Victoires_militaires:sum(a.map(t=>t[17])),Premier_territoire_pct:pct(scalar(a,18)),Premier_flotte_pct:pct(scalar(a,19)),Survie_pct:pct(scalar(a,1)),Mondes_fin:round(scalar(a,2)),Pic_plafond:round(scalar(a,3)),Technologies:round(scalar(a,4)),T4_pct:share(a,11),Titan_pct:share(a,6),Base_pct:share(a,7),Capitaux_payés_pct:share(a,9),Usine_exotique_pct:share(a,10),Première_colonie_pct:share(a,8),Colonie_s:mval(stat(a,8),8),Temps_usine_s:mval(stat(a,10),10),Temps_capital_s:mval(stat(a,9),9),Deux_Titans_en_file_pct:share(a,15),Fenêtres_bombardement:sum(a.map(x=>x[13])),Sans_bombes:sum(a.map(x=>x[14])),Ultime_pct:share(a,23),Mobile_pct:share(a,24),Prises:sum(a.map(x=>x[25])),Titans_sans_ultime:sum(a.map(x=>x[26])),Titans_sans_usine_ni_mobile:sum(a.map(x=>x[27])),Temps_T4_s:mval(stat(a,11),11),Temps_titan_s:mval(a.filter(t=>t[6]>0),6),Temps_élimination_s:mval(a.filter(t=>t[28]>0),28),Tués_moy:round(scalar(a,29)),Perdus_moy:round(scalar(a,30)),File_incluse_moy:round(scalar(a,31)),Militaires_moy:round(scalar(a,32)),Civils_moy:round(scalar(a,33))};
   metrics.push(metric);summaries.push(metric);
   if(detailed)for(let k=0;k<5;k++){const cat=a.filter(r=>r[21]===k);strats.push({...metaCell,Faction:fa,Style:profils[k],N:cat.length,Taux_pct:pct(scalar(cat,16)),Temps_moy_min:round(scalar(cat,20)/60),Survie_pct:share(cat,1),Titan_pct:share(cat,6)});}
   if(!m&&detailed){
    for(let b=0;b<8;b++)if(b!==f){
     const pv=first.filter(c=>c.cohort.includes(b)).map(c=>c.wins[f]/c.n);
     const [lo,hi]=interval(pv);
     pairs.push({...metaCell,Faction:fa,Adversaire:frIds[b],Blocs:pv.length,N:pv.length*2,Taux_pct:pct(avg(pv)),Bas_95:lo,Haut_95:hi,Matchs_partagés_pct:pct(pv.filter(p=>p===.5).length,pv.length)});
    }
   }
   if(v!==base&&names[base]){
     
     const ref=first.map(b=>[names[base][b.key],b]);assert.ok(ref.every(([x])=>x));
     const x=ref.map(([a,b])=>(b.wins[f]-a.wins[f])/a.n);
     if(x.length){
      const [l,h]=interval(x,true,strata);
      effect.push({...metaCell,Faction:fa,Face_à:base,Portée:!m&&!full?'paires ciblées':'ensemble',Paires_de_parties:sum(ref.map(([a])=>a.n)),Blocs:ref.length,Témoin_pct:pct(avg(ref.map(([a])=>a.wins[f]/a.n))),Essai_pct:pct(avg(ref.map(([,b])=>b.wins[f]/b.n))),Écart_points:pct(avg(x)),Bas_95:l,Haut_95:h});
     }
   }
  }
 }
 if(full&&metrics.length===96){
  for(const f of frIds){
   const b=metrics.filter(t=>t.Faction===f);if(b.length!==12)continue;
   const a=b.filter(t=>t.Format===formats[0]),c=b.filter(t=>t.Format===formats[1]);
   rankings.push({Essai:v,Faction:f,Duel_pct:round(avg(a.map(q=>q.Taux_pct))),Libre_pct:round(avg(c.map(q=>q.Taux_pct))),Rapport_équité:round(avg(b.map(q=>q.Écart_relatif+1)),3),Ecart_absolu_relatif_moyen_pct:round(100*avg(b.map(q=>Math.abs(q.Écart_relatif)))),Cellules_hors_cible_95:b.filter(t=>t.Bas_95>t.Cible_pct||t.Haut_95<t.Cible_pct).length});
  }
  for(const fmt of [...formats,'Égalité des formats']){
   const b=metrics.filter(c=>fmt===c.Format||fmt==='Égalité des formats');
   if(b.length)balanced.push({Essai:v,Format:fmt,Cellules:b.length,Écart_absolu_relatif_moyen_pct:round(100*avg(b.map(q=>Math.abs(q.Écart_relatif)))),Maximum_pct:round(100*Math.max(...b.map(q=>Math.abs(q.Écart_relatif))))});
  }
 }
 for(const key of Object.keys(sets))delete sets[key];
 for(const key of Object.keys(seen))delete seen[key];
 if(v==='actuel')names[v]=vals;
 totals.push({Essai:v,Paramètres:meta.cfg,Blocs:meta.blocs,Total:meta.n,Duels:meta.duels,Libres:meta.libres});
 console.log(v,meta.n,metrics.length);
}
for(const [id,ar] of Object.entries({simulations:summaries,classements:rankings,positions:seats,confrontations:pairs,ecarts_apparies:effect,trajectoires:times,choix_simules:usages,styles:strats,dispersion:balanced,volumes:totals}))if(ar.length)csv(id,ar);
saveJson('donnees/bilan_simulations.json',{summaries,rankings,seats,pairs,effect,balanced,totals});
