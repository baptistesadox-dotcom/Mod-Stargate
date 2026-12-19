// Outils sans écriture hors du répertoire de résultats. L1 a la priorité.
const fs=require('node:fs'),path=require('node:path')
const roots=['C:/Users/bapti/AppData/Local/sins2/mods/SGR2_Lore_Overhaul','C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4286987','C:/Users/bapti/AppData/Local/sins2/mods/modio/5762/mods/4527333','C:/Program Files (x86)/Steam/steamapps/common/Sins2']
let out=path.resolve(__dirname,'..'),log=console.log,K=Object.keys,E=Object.entries,V=Object.values,uniq=a=>[...new Set(a)],sum=a=>a.reduce((x,y)=>x+(+y||0),0),count=a=>{let o=Object.create(null);for(let x of a)o[x]=(o[x]||0)+1;return o}
let read=(f,i=1)=>fs.readFileSync(roots[i-1]+'/'+f,'utf8').replace(/^\uFEFF/,'')
let get=(f,i)=>{for(let j of i?[i]:[1,2,3,4])if(fs.existsSync(roots[j-1]+'/'+f))return JSON.parse(read(f,j))}
let en=(id,t='unit',i)=>get('entities/'+id+'.'+t,i),F=['ancients','asgard','asurans','goauld','goauld_baal','ori','tauri','wraith'].map(x=>'sgr_'+x),P=F.map(x=>en(x,'player')),T=en('trader_loyalist','player',4),A=P[6]
function walk(o,cb,k=''){if(o&&typeof o=='object')for(let [n,v] of E(o)){let p=k?k+'.'+n:n;cb(n,v,p,o);if(v&&typeof v=='object')walk(v,cb,p)}}
function find(o,re){let a=[];walk(o,(k,v,p)=>{if(re.test(k))a.push([p,v])});return a}
function write(file,s){let dest=path.resolve(out,file);if(!dest.startsWith(out+path.sep))throw Error(file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,s)}
function csv(file,rows){let cols=uniq(rows.flatMap(K)),q=x=>'"'+(x==null?'':typeof x==='object'?JSON.stringify(x):String(x)).replaceAll('"','""')+'"';write('donnees/'+file+'.csv','\uFEFF'+[cols,...rows.map(r=>cols.map(c=>r[c]))].map(r=>r.map(q).join(';')).join('\r\n'))}
function shape(o,d=1){return Array.isArray(o)?'['+o.length+']':typeof o==='object'&&o?d?Object.fromEntries(E(o).map(([k,v])=>[k,shape(v,d-1)])):K(o).join(' '):o}
module.exports={fs,path,roots,out,log,K,V,E,uniq,sum,count,read,get,en,F,P,T,A,walk,find,write,csv,shape}
