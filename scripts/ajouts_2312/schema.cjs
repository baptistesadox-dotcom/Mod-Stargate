// Validation des fichiers generes par les schemas officiels (dossier en argument).
'use strict';
const path=require('path'),dir=path.resolve(process.argv[2]),{createRequire}=require('module');
const req=createRequire(path.join(dir,'x.js'));
let Ajv;try{Ajv=req('ajv/dist/2019')}catch{Ajv=req('ajv')}
Ajv=Ajv.default||Ajv;
const c=require('./build.cjs'),{fs}=c;
const kinds={ability:'ability',action_data_source:'action-data-source',buff:'buff',npc_reward:'npc-reward',player:'player',research_subject:'research-subject',unit_item:'unit-item',unit_skin:'unit-skin',unit:'unit',weapon:'weapon'};
const V={};for(const [k,f] of Object.entries(kinds)){const s=JSON.parse(fs.readFileSync(path.join(dir,f+'.json'),'utf8'));delete s.$schema;V[k]=new Ajv({strict:false,allErrors:true,validateFormats:false,logger:false}).compile(s);}
const errs=(ext,d)=>{V[ext](d);return new Set((V[ext].errors||[]).map(e=>e.instancePath.replace(/\/\d+/g,'/#')+' '+e.message+' '+JSON.stringify(e.params)));};
const sh=[...c.pending].filter(([k])=>k.startsWith('entities/'));let bad=0;
for(const [k,t] of sh){const m=k.match(/^entities\/(.+)\.(\w+)$/);if(!V[m[2]])continue;
  const old=/sgr94_/.test(k)?null:c.layers.slice(1).map(l=>path.join(l,k)).find(f=>fs.existsSync(f));
  const was=old?errs(m[2],c.parse(fs.readFileSync(old,'utf8'))):new Set();
  const now=[...errs(m[2],t)].filter(e=>!was.has(e));
  if(now.length){bad++;console.log('\n'+k,now.length);now.slice(0,8).forEach(e=>console.log('   ',e.slice(0,260)));}}
console.log(sh.length,'fichiers lus,',bad,'avec un ecart');
