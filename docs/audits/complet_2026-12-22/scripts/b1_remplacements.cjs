// Fichiers L1 qui remplacent un fichier du jeu de base (L4) : differences avec la version actuelle
const {index,read,L,list,fs,path}=require('./lib.cjs');
const I=index('entities');const R=[];
for(const [k,v] of I){if(v[0].l!==0)continue;const b=v.find(x=>x.l===3);if(!b||/\.entity_manifest$|start_mode$/.test(k))continue;R.push([k,v,b])}
console.log('entites L1 remplacant le jeu de base :',R.length);
const flat=(o,p,out)=>{if(o&&typeof o==='object'){if(Array.isArray(o))o.forEach((x,i)=>flat(x,p+'['+i+']',out));else for(const k in o)flat(o[k],p+'.'+k,out);if(!Object.keys(o).length)out[p]=Array.isArray(o)?'[]':'{}'}else out[p]=o;return out};
const parExt={};
for(const [k,v,b] of R){const a=read(v[0].p),c=read(b.p);const A=flat(a,'',{}),C=flat(c,'',{});const plus=Object.keys(A).filter(x=>!(x in C)),moins=Object.keys(C).filter(x=>!(x in A)),chg=Object.keys(A).filter(x=>x in C&&A[x]!==C[x]);const ext=k.split('.').pop();(parExt[ext]??=[]).push(k);const inter=v.filter(x=>x.l===1||x.l===2).map(x=>'L'+(x.l+1)).join('+');console.log('\n'+k,'| couches intermediaires',inter||'-','| ajoutes',plus.length,'absents',moins.length,'changes',chg.length);if(moins.length)console.log('   absents :',moins.slice(0,6).map(x=>x+'='+String(C[x]).slice(0,40)).join(' ; '));if(plus.length)console.log('   ajoutes :',plus.slice(0,4).map(x=>x+'='+String(A[x]).slice(0,40)).join(' ; '));if(chg.length)console.log('   changes :',chg.slice(0,6).map(x=>x+' '+String(C[x]).slice(0,34)+'->'+String(A[x]).slice(0,34)).join(' ; '))}
console.log('\n',Object.entries(parExt).map(([k,v])=>k+' '+v.length).join(', '));
