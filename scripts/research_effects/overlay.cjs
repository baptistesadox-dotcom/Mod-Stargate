// Layered access to the mod. The overhaul is the only layer ever written; its dependencies and the
// base game are read-only.
'use strict';
const fs=require('node:fs'), path=require('node:path'), os=require('node:os'), assert=require('node:assert/strict');
const {isDeepStrictEqual}=require('node:util');
const root=path.resolve(__dirname,'../..');
const base=path.join(root,'mod/SGR2_Lore_Overhaul');
const mods=path.join(process.env.LOCALAPPDATA||'.','sins2/mods');
const installed=path.join(mods,'SGR2_Lore_Overhaul');
const layers=[base,...['4286987','4527333'].map(d=>path.join(mods,'modio/5762/mods',d)),
  process.env.SINS2_DIR||'C:/Program Files (x86)/Steam/steamapps/common/Sins2'];
const read=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8'):null;
const parse=s=>JSON.parse(s.replace(/^\uFEFF/,''));
const pending=new Map(), manifests=new Map(), cache=new Map(), known=new Map();
for(const dir of layers.slice().reverse()) for(const f of fs.readdirSync(path.join(dir,'entities'))) known.set(f,path.join(dir,'entities',f));
const name=(id,ext)=>'entities/'+id+'.'+ext;
const exists=(id,ext)=>pending.has(name(id,ext))||known.has(id+'.'+ext);
// Shared, read-only view.
function entity(id,ext) {
  const key=name(id,ext);
  if(pending.has(key)) return pending.get(key);
  if(!cache.has(key)) {
    const file=known.get(id+'.'+ext);
    assert(file,'Missing '+key);
    cache.set(key,parse(read(file)));
  }
  return cache.get(key);
}
// Edit a copy; the result goes to the overhaul and, if new there, to its manifest.
function revise(id,ext,change) {
  const copy=structuredClone(entity(id,ext)), result=change(copy)||copy;
  pending.set(name(id,ext),result);
  if(!manifests.has(ext)) manifests.set(ext,structuredClone(entity(ext,'entity_manifest')));
  const ids=manifests.get(ext).ids;
  if(!ids.includes(id)) { ids.push(id); pending.set(name(ext,'entity_manifest'),manifests.get(ext)); }
}
// A definition that no layer has yet.
function create(id,ext,value) {
  if(!exists(id,ext)) known.set(id+'.'+ext,null);
  cache.set(name(id,ext),value);
  revise(id,ext,()=>value);
}
const languages=['fr','en'], locale=lang=>'localized_text/'+lang+'.localized_text';
const own=languages.map(lang=>parse(read(path.join(base,locale(lang)))));
const phrases=languages.map((lang,i)=>Object.assign({},...layers.slice(1).reverse().map(dir=>parse(read(path.join(dir,locale(lang)))||'{}')),own[i]));
function translate(key,fr,en) {
  assert(key&&fr&&en,'Missing text for '+key);
  [fr,en].forEach((s,i)=>{ own[i][key]=s; phrases[i][key]=s; });
}
// Same indentation, line endings and byte order mark as the file already on disk.
function changes() {
  languages.forEach((lang,i)=>pending.set(locale(lang),own[i]));
  const out=new Map();
  for(const [key,value] of pending) {
    const before=read(path.join(base,key));
    const spaces=before?.match(/\n( +)"/)?.[1]?.length||2, newline=before?.includes('\r\n')?'\r\n':'\n';
    const after=(before?.startsWith('\uFEFF')?'\uFEFF':'')+JSON.stringify(value,null,spaces).replace(/\n/g,newline)+(before&&!before.endsWith('\n')?'':newline);
    if(before!==null&&isDeepStrictEqual(parse(before),value)) continue;
    out.set(key,after);
  }
  return out;
}
function write(files,label) {
  if(!files.size) return null;
  const backup=fs.mkdtempSync(path.join(os.tmpdir(),'SGR92-'+label+'-')), index={dest:base,existing:[],new:[]};
  for(const key of files.keys()) {
    const file=path.join(base,key), save=path.join(backup,key);
    if(fs.existsSync(file)) { fs.mkdirSync(path.dirname(save),{recursive:true}); fs.copyFileSync(file,save); index.existing.push(key); }
    else index.new.push(key);
  }
  fs.writeFileSync(path.join(backup,'index.json'),JSON.stringify(index,null,2));
  for(const [key,after] of files) {
    fs.mkdirSync(path.dirname(path.join(base,key)),{recursive:true});
    fs.writeFileSync(path.join(base,key),after);
  }
  return backup;
}
module.exports={fs,path,assert,root,base,installed,layers,read,parse,entity,exists,revise,create,pending,own,phrases,translate,changes,write,known};
