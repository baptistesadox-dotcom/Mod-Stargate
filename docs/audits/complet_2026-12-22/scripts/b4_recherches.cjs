// Recherches signalees sans effet : qui les lit ?
const {index,read,E,couche,walk,T,fs}=require('./lib.cjs');
const ids=process.argv.slice(2);
const ref={};for(const [k,v] of index('entities')){if(/entity_manifest$|\.player$/.test(k))continue;const s=fs.readFileSync(v[0].p,'utf8');for(const id of ids)if(k!==id+'.research_subject'&&s.includes('"'+id+'"'))(ref[id]??=[]).push(k+' L'+(v[0].l+1))}
for(const id of ids){const r=E(id,'research_subject');console.log('\n'+id,'L'+(couche(id,'research_subject')+1),'|',T(r.name),'|',T(r.description)?.slice(0,200));console.log('   champs :',Object.keys(r).filter(k=>!/version|domain|tier|field|research_time|price|name|description|icon|picture|prereq/.test(k)).join(',')||'aucun','| lue par :',(ref[id]||[]).slice(0,8).join(', ')||'personne')}
