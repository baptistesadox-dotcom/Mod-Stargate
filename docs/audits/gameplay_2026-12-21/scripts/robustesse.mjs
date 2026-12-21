// Les mesures de rang utilisent seulement les joueurs encore actifs. Les égalités sont partagées.
import {raw,formats,tailles} from './lecture.mjs';
import {frIds,rows,out,csv,saveJson,round,avg,med,sum,uniq,count,group,fromOut} from './base.mjs';
import {ecos,blocks} from './grille.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';
const tab=n=>rows(path.join(out,'donnees/'+n+'.csv'));
const grades=[],territory=[],formation=[],meta=[],economies=[],reliability=[],tactics=[],timing=[];
const dep=tab('ia_ouvertures'),obs=tab('ia_observations'),unit=tab('unites').filter(t=>t.Origine==='construction'),recruit=tab('recrutement').filter(t=>t.Essai==='actuel');
const pct=(k,n=1)=>round(100*k/n);
const dec=v=>Number((v||'0').replace(',','.'));
const readings=tab('ia_mediane');
const median=(a,f)=>med(a.map(f).filter(n=>n!=null));
const isActive=x=>x[1]===1;
function share(a,f){
 const values=a.map(x=>!isActive(x)?-1e30:f(x)),top=Math.max(...values);
 return values.map(v=>v===top?1/values.filter(q=>q===top).length:0);
}
const methods=['Résultat','Barème_hors_file','Territoire','Flotte','Technologies','Destructions','Sans_destructions','Mondes_et_flotte','Sans_territoire'];
const evaluate=(p,w)=>{
 const pm=x=>x[2]*500,sp=x=>x[12]*2.5,res=x=>x[4]*25,ko=x=>x[19]*1.5;
 return [p.map(x=>+(x[0]===w)),...[x=>pm(x)+sp(x)+res(x)+ko(x),pm,sp,res,ko,x=>pm(x)+sp(x)+res(x),x=>pm(x)+sp(x),x=>sp(x)+res(x)+ko(x)].map(f=>share(p,f))];
};
const collect=new Map(),best=new Map();
for(const trial of ['actuel']){
 for(const {m,z,p,w,e,t,b} of raw(trial)){
  const modes=e?methods.map(()=>p.map(v=>+(v[0]===w))):evaluate(p,w);
  const winIdx=p.findIndex(v=>v[0]===w);
  const groupID=[trial,m,z].join('/');
  const r=best.get(groupID)??{trial,m,z,n:0,finish:0,methods:methods.map(()=>0)};
  best.set(groupID,r);r.n++;r.finish+=e;
  if(!e)for(let k=0;k<methods.length;k++)r.methods[k]+=+(modes[k][winIdx]>0);
  for(const [j,x] of p.entries()){
   const f=x[0],k=groupID+'/'+f, row=collect.get(k)??{trial,m,z,f,n:0,finish:0,wins:0,rank:methods.map(()=>0),env:ecos.map(()=>[0,0]),seen:[],i:0,ff:[]};
   collect.set(k,row);row.n++;row.finish+=e;row.wins+=e*+(w===f);
   for(let h=0;h<methods.length;h++)row.rank[h]+=modes[h][j];
   row.env[b%4][0]+=+(f===w);row.env[b%4][1]++;
   if(trial==='actuel'){
    const a=x[16][1800];if(a)row.seen.push(a);
    if(x[8]!=null)row.ff.push(x[8]/60);
   }
  }
 }
}
for(const v of best.values()){
 const {trial,m,z,n,finish}=v;
 const scores=Object.fromEntries(methods.slice(1).map((s,i)=>[s,pct(v.methods[i+1],n-finish)]));
 territory.push({Essai:trial,Format:formats[m],Carte:tailles[z],Matchs_au_score:n-finish,...scores});
}
for(const t of collect.values()){
 const {trial,m,z,f,n,finish,wins,rank,env,seen,ff}=t,main={Essai:trial,Faction:frIds[f],Format:formats[m],Carte:tailles[z]};
 assert.ok(env.every(([k,all])=>all===n/4));
 grades.push({...main,N:n,Éliminations:finish,Gains_militaires:wins,Taux_militaire_si_conclu:finish?pct(wins,finish):null,Points_si_non_conclus_nuls:pct(wins+(n-finish)/(m?8:2),n),...Object.fromEntries(methods.map((s,k)=>[s,pct(rank[k],n)]))});
 for(const [b,[a,nb]] of env.entries())economies.push({...main,Économie:ecos[b],N:nb,Taux_pct:pct(a,nb)});
 if(trial==='actuel'){
  timing.push({...main,N:n,Présents_30_min:seen.length,Mondes_30:median(seen,v=>v[0]),Ravitaillement_30:median(seen,v=>v[1]),Plafond_30:median(seen,v=>v[2]),Crédits_30:median(seen,v=>v[3]),Métal_30:median(seen,v=>v[4]),Cristal_30:median(seen,v=>v[5]),Capitaux_30:median(seen,v=>v[9]),Deuxième_monde_si_atteint_min:round(med(ff)),Deuxième_monde_avant_10min_pct:pct(ff.filter(x=>x<=10).length,n)});
 }
}
for(const f of frIds){
 const t=dep.filter(x=>x.Faction===f&&dec(x.Jusqu_à_min)>=30);
 const at30=obs.filter(x=>x.Faction===f&&x.Minute==='30'),tracked=timing.filter(x=>x.Faction===f);
 const nr=x=>at30.filter(x).length,n=t.length;assert.equal(n,at30.length);
 const h=readings.find(x=>x.Faction===f&&x.Minute==='30');
 const nr2=t.filter(x=>x.Planète_2_min!==''&&dec(x.Planète_2_min)<=10).length;
 const medOfMeds=key=>round(avg(tracked.map(t=>t[key])));
 reliability.push({Faction:f,Archives_à_30:n,Archives_2_mondes_en_10min:nr2,Archives_2_mondes_en_30min:t.filter(x=>x.Planète_2_min&&dec(x.Planète_2_min)<=30).length,Archives_2e_monde_médiane_min:median(t,x=>x.Planète_2_min?dec(x.Planète_2_min):null),Archives_2e_capital_en_30min:t.filter(x=>x.Capital_2_min&&dec(x.Capital_2_min)<=30).length,Archives_pénurie_métal_30:nr(x=>dec(x.Métal)<200&&dec(x.Cristal)>1500),Archives_mondes_30:h.Planètes,Archives_ravitaillement_30:h.Ravitaillement,Archives_capitaux_30:h.Capitaux,Archives_métal_30:h.Métal,Archives_cristal_30:h.Cristal,Modèle_2_mondes_en_10min_pct:medOfMeds('Deuxième_monde_avant_10min_pct'),Modèle_2e_monde_min:medOfMeds('Deuxième_monde_si_atteint_min'),Modèle_mondes_30:medOfMeds('Mondes_30'),Modèle_ravitaillement_30:medOfMeds('Ravitaillement_30'),Modèle_capitaux_30:medOfMeds('Capitaux_30'),Modèle_métal_30:medOfMeds('Métal_30'),Modèle_cristal_30:medOfMeds('Cristal_30')});
 const picks=unit.filter(x=>x.Faction===f),ar=recruit.filter(t=>t.Faction===f);
 const options=[];
 for(const a of picks){
   const b=ar.filter(z=>z.ID===a.ID).sort((x,y)=>formats.indexOf(x.Format)-formats.indexOf(y.Format));assert.equal(b.length,12);assert.ok(b[5].Format!==b[6].Format);
   const ratio=x=>+x.Total_flottes_construites?+x.Ravitaillement/+x.Total_flottes_construites:0;
   const obj={Faction:f,ID:a.ID,Nom:a.Nom_FR,Classe:a.Type,Présence_moy_pct:pct(avg(b.map(x=>+x.Présence/+x.N))),Part_ravitaillement_moy_pct:pct(avg(b.map(ratio))),Part_duel_pct:pct(avg(b.slice(0,6).map(ratio))),Part_libre_pct:pct(avg(b.slice(6).map(ratio))),Nombre:sum(b.map(x=>+x.Unités)),Présence_initiale:JSON.parse(tab('departs').find(x=>x.Faction===f&&x.Mode==='normal').Composition)[a.ID]||0,Capacités:a.Capacités,Source:a.Source};
   options.push(obj);formation.push(obj);
 }
 options.sort((a,b)=>b.Part_ravitaillement_moy_pct-a.Part_ravitaillement_moy_pct);
 tactics.push({Faction:f,Unités:picks.length,Jamais_commandées:options.filter(x=>!x.Nombre).length,Plus_fabriquée:options[0].ID,Part_1_pct:options[0].Part_ravitaillement_moy_pct,Deuxième:options[1].ID,Part_2_pct:options[1].Part_ravitaillement_moy_pct,Part_des_deux_pct:round(sum(options.slice(0,2).map(x=>x.Part_ravitaillement_moy_pct)))});
 for(const mode of formats){
  const cells=grades.filter(t=>t.Faction===f&&t.Format===mode&&t.Essai==='actuel'), ref=mode===formats[0]?50:12.5;
  const usable=methods.slice(0,5).concat(methods.slice(6));
  const means=Object.fromEntries(usable.map(k=>[k,round(avg(cells.map(t=>t[k])))]));
  const world=Object.fromEntries(ecos.map(q=>[q,round(avg(economies.filter(t=>t.Faction===f&&t.Essai==='actuel'&&t.Format===mode&&t.Économie===q).map(t=>t.Taux_pct)))]));
  meta.push({Faction:f,Format:mode,Cible_pct:ref,...means,Non_conclus_partagés:round(avg(cells.map(t=>t.Points_si_non_conclus_nuls))),...world});
 }
}
for(const [n,q] of Object.entries({scores:grades,accord_scores:territory,biomes:economies,robustesse:meta,observations_30_min:reliability,ouvertures_30_min:timing,choix_par_unite:formation,concentration:tactics}))csv(n,q);
console.log(reliability.map(t=>[t.Faction,t.Archives_à_30,t.Archives_2_mondes_en_10min,t.Modèle_2_mondes_en_10min_pct,t.Archives_pénurie_métal_30,t.Modèle_mondes_30,t.Archives_mondes_30]));
console.log(tactics.map(t=>[t.Faction,t.Part_des_deux_pct]));
