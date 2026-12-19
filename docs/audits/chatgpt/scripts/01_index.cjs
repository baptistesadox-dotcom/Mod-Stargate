const {fs,path,roots,out,log,K,V,E,uniq,sum,count,read,get,en,F,P,T,A,walk,find,write,csv,shape}=require('./core.cjs')
const crypto=require('node:crypto')
let data={},files=[],errors=[],dup=[],manifest=[],effective={},records=[],types=new Set(),sizes=[0,0,0,0]
let exclude=/^(?:scenario|bmp|dll|exe|dat|vdf|bat|txt|lua|ini|fxco|ttf|webm|png|ogg|dds|mesh)$/
for(let layer of [1,2,3,4]){
let root=roots[layer-1]
for(let raw of fs.readdirSync(root,{recursive:true})){
let f=raw.replaceAll('\\','/'),base=path.basename(f),t=path.extname(f).slice(1)||base.slice(1),id=base.replace(/\.[^.]+$/,'')
if(!base.includes('.')||!fs.statSync(root+'/'+f).isFile())continue
let size=fs.statSync(root+'/'+f).size;sizes[layer-1]+=size
let key=f.toLowerCase(),sel=effective[key]??=layer,rec={layer,f,id,t,size,sel},obj
if(!exclude.test(t)){
let s=read(f,layer)
try{
obj=JSON.parse(s);rec.sha256=crypto.createHash('sha256').update(s).digest('hex')
let depth=[],m,re=/"(?:\\.|[^"\\])*"\s*:?|[{}]/g
while(m=re.exec(s)){let x=m[0];if(x=='{')depth.push(new Set());else if(x=='}')depth.pop();else if(x.endsWith(':')){let k=JSON.parse(x.slice(0,-1));if(depth.at(-1)?.has(k))dup.push({layer,f,k,line:s.slice(0,m.index).split('\n').length});depth.at(-1)?.add(k)}}
if(t=='entity_manifest'){types.add(id);for(let name of obj.ids||[])manifest.push({t:id,id:name,layer})}
if(t!='localized_text'||['fr','en'].includes(id))records.push([layer,f,obj])
}catch(e){errors.push({layer,f,error:e.message.slice(0,200)})}
}
files.push(rec)
}}
let defs=new Map(files.filter(a=>types.has(a.t)&&a.sel==a.layer).map(a=>[a.t+'/'+a.id,a]))
let ids=new Set(manifest.map(a=>a.t+'/'+a.id))
let missing=manifest.filter(a=>!defs.has(a.t+'/'+a.id)),unlisted=[...defs.values()].filter(a=>!ids.has(a.t+'/'+a.id))
let over=files.filter(a=>a.sel<a.layer).map(a=>({f:a.f,source:a.layer,retenue:a.sel}));let stats=uniq(files.map(a=>a.t)).sort().map(t=>({type:t,...count(files.filter(a=>a.t==t).map(a=>'L'+a.layer)),resolus:files.filter(a=>a.t==t&&a.sel==a.layer).length}))
for(let [n,a] of E({fichiers:files,formats:stats,masquages:over,manifeste:manifest,sans_fichier:missing,hors_manifeste:unlisted,erreurs_json:errors,cles_en_double:dup}))csv(n,a)
let bilan={n:count(files.map(a=>a.layer)),sizes,json:count(files.filter(a=>a.sha256).map(a=>a.layer)),err:errors.length,dup:dup.length,over:count(over.map(a=>a.retenue+'>'+a.source)),manifest:manifest.length,distinct:ids.size,missing:missing.length,unlisted:count(unlisted.map(a=>a.layer)),dupIds:E(count(manifest.map(a=>a.t+'/'+a.id))).filter(([k,v])=>v>1).length}
write('donnees/index.json',JSON.stringify(bilan));write('cache.json',JSON.stringify({records,files}));log(bilan,errors.slice(0,4),dup.slice(0,4),missing.slice(0,6),unlisted.map(a=>a.f).slice(0,10))

