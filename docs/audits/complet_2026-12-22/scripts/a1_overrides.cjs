const o=require('./lib.cjs');const {index,read,fs,path}=o;
for(const d of ['entities','uniforms','gui','localized_text']){for(const [k,v] of index(d)){if(v[0].l!==0)continue;const hist=v.map(x=>'L'+(x.l+1)).join('>');if(v.some(x=>x.l===3))console.log(d+'/'+v[0].f,hist,v.map(x=>fs.statSync(x.p).size+'o '+fs.statSync(x.p).mtime.toISOString().slice(0,10)).join(' | '))}}
