// Assemble les 31 ajouts choisis le 23/12. Sans --write : essai a blanc. --write : ecrit dans le depot (sauvegarde dans %TEMP%).
'use strict';
for (const f of ['tauri','ancients_asgard','goauld','wraith','asurans_ori','alliances']) require('./'+f+'.cjs');
const c=require('./core.cjs');
// Forme écrite sur disque : sans champs vides, pour qu'une relance ne réécrive rien.
for(const [k,v] of c.pending) c.pending.set(k,JSON.parse(JSON.stringify(v)));
if(require.main===module){
  const out=c.changes();
  console.log(out.size,'fichiers');
  if(process.argv.includes('--write')) console.log('sauvegarde',c.write(out,'ajouts'));
}
module.exports=c;
