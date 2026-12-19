const {fs,path,roots,out,log,K,V,E,uniq,sum,count,read,get,en,F,P,T,A,walk,find,write,csv,shape,files,records,J,L,B,I,D,M,H,R,ai,U,S,W,G,ex,r}=require('./db.cjs')
let z=require('node:zlib'),crypto=require('node:crypto'),m=[],archives=[],issues=[],resolved=[]
function zip(b,f){
let off=b.lastIndexOf(Buffer.from([80,75,5,6])),n=b.readUInt16LE(off+10),c=b.readUInt32LE(off+16)
for(let j=0;j<n;j++){
let size=b.readUInt32LE(c+20),len=b.readUInt16LE(c+28),name=b.toString('utf8',c+46,c+46+len),adr=b.readUInt32LE(c+42),start=adr+30+b.readUInt16LE(adr+26)+b.readUInt16LE(adr+28)
let raw=b.subarray(start,start+size),buf=b.readUInt16LE(c+10)==8?z.inflateRawSync(raw):raw
if(z.crc32(buf)!=b.readUInt32LE(c+16))throw Error('CRC '+name)
let obj=name.endsWith('.json')?JSON.parse(buf.toString().replace(/^\uFEFF/,'')):null
archives.push({f,name,n:buf.length,keys:obj&&K(obj),detail:name=='scenario_info.json'?obj:null})
c+=46+len+b.readUInt16LE(c+30)+b.readUInt16LE(c+32)
}}
for(let {f,t,layer:l,sel,size,id} of files){
if(sel!=l||!['mesh','dds','ogg','png','scenario'].includes(t)||l>1&&!(l==2&&t=='mesh')&&!(t=='scenario'&&l==4&&archives.length<18))continue
let b=fs.readFileSync(roots[l-1]+'/'+f),a={f,l,id,t,size,hash:crypto.createHash('sha256').update(b).digest('hex')}
try{
if(t=='scenario')zip(b,f)
if(t=='png'){
if(b.toString('hex',0,8)!='89504e470d0a1a0a')throw Error('PNG')
a.x=b.readUInt32BE(16);a.y=b.readUInt32BE(20)
let i=8,last;while(i+12<=size){let n=b.readUInt32BE(i);last=b.toString('ascii',i+4,i+8);if(z.crc32(b.subarray(i+4,i+n+8))!=b.readUInt32BE(i+n+8))throw Error('CRC');i+=12+n}if(last!='IEND')throw Error('IEND')
}
if(t=='dds'){if(b.toString('ascii',0,4)!='DDS '||b.readUInt32LE(4)!=124)throw Error('DDS')
a.x=b.readUInt32LE(16);a.y=b.readUInt32LE(12);a.mips=b.readUInt32LE(28);a.format=b.toString('ascii',84,88).replace(/\0/g,'');if(a.format=='DX10')a.format+='-'+b.readUInt32LE(128);if(!a.x||!a.y||size<=128)throw Error('dimensions')}
if(t=='ogg'){
let p=0,granule=0,off=b.indexOf('vorbis')
if(off<0)throw Error('codec')
a.canaux=b[off+10];a.frequence=b.readUInt32LE(off+11)
while(p<size){if(b.toString('ascii',p,p+4)!='OggS')throw Error('OggS')
let n=b[p+26];granule=Number(b.readBigInt64LE(p+6));p+=27+n+sum([...b.subarray(p+27,p+27+n)])}
a.duree=r(granule/a.frequence);if(p!=size||a.duree<=0)throw Error('duree')}
if(t=='mesh'){
a.version=b.readUInt32LE(0)
let names=uniq(b.toString('latin1').match(/[a-zA-Z0-9_][a-zA-Z0-9_.-]{4,}/g)||[])
a.materiaux=names.filter(s=>ex('mesh_material',s))
if(!a.materiaux.length)a.pistes=names.filter(s=>s.includes('_')).slice(-6)
}
}catch(e){issues.push({f,l,erreur:e.message})}
m.push(a)
}
for(let [id,u] of E(U))for(let sk of (u.skin_groups||[]).flatMap(x=>x.skins||[]))for(let [n,g] of (G[sk]?.skin_stages||[]).entries())for(let x of uniq((u.weapons?.weapons||[]).map(x=>x.weapon)))for(let [k,v] of E(W[x]?.turret||{}))if(k.endsWith('_mesh')){
let target=g.child_mesh_alias_bindings?.map?.find(z=>z.mesh_alias_name==v)?.mesh_definition?.mesh
resolved.push({id,l:ex('unit',id),sk,n,x,k,v,target,source:ex('mesh',target||v)})}
csv('medias',m);csv('archives',archives);csv('medias_alertes',issues);csv('tourelles',resolved)
log('volumes',count(m.map(a=>a.l+a.t)),count(m.filter(a=>a.t=='mesh'&&!a.materiaux.length).map(x=>x.l)),issues.length,issues.slice(0,5),archives.map(x=>x.name).slice(0,8),'tourelles',count(resolved.filter(a=>!a.source).map(x=>x.l)))
for(let t of ['mesh','dds','png','ogg']){let y=m.filter(a=>a.l==1&&a.t==t);log(t,uniq(y.map(x=>x.hash)).length,y.sort((a,b)=>b.size-a.size).slice(0,3).map(x=>[x.id,x.size]),t=='ogg'?[sum(y.map(a=>a.duree)),count(y.map(a=>a.canaux))]:t=='dds'?count(y.map(a=>a.format)):null)}
log('ex',m.filter(a=>a.l==1&&a.t=='mesh'&&!a.materiaux.length).slice(0,3))
