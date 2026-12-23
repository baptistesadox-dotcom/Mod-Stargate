const fs=require('fs'),path=require('path'),rl=require('readline');
const D=process.env.LOCALAPPDATA+'/sins2/logs';const F=fs.readdirSync(D).filter(f=>/2026-12-2[012]|sins2_log_\d+\.txt/.test(f)&&fs.statSync(path.join(D,f)).mtimeMs>Date.parse('2026-12-20'));
const norm=s=>s.replace(/0x[0-9a-f]+/gi,'0x#').replace(/\[\d+\]/g,'[#]').replace(/-?\d+(\.\d+)?/g,'#').replace(/#(,\s*#)+/g,'#').slice(0,260);
(async()=>{const C={},ex={},par={};for(const f of F){const r=rl.createInterface({input:fs.createReadStream(path.join(D,f)),crlfDelay:Infinity});for await(const l of r){const m=l.match(/^\[([\d:.]+)\]\[\s*\d+\]\[\s*([^\]]+)\]\s?(.*)$/);const cat=m?m[2]:'(suite)',msg=m?m[3]:l;const k=cat+' | '+norm(msg);C[k]=(C[k]||0)+1;ex[k]??=msg.slice(0,300);(par[k]??=new Set()).add(f)}}
fs.writeFileSync(path.join(__dirname,'../d/logs_messages.json'),JSON.stringify(Object.entries(C).map(([k,n])=>({k,n,f:par[k].size,ex:ex[k]})).sort((a,b)=>b.n-a.n),null,1));
console.log(F.length,'journaux',Object.keys(C).length,'messages distincts');
const cats={};for(const [k,n] of Object.entries(C)){const c=k.split(' | ')[0];(cats[c]??=[0,0]);cats[c][0]+=n;cats[c][1]++}console.log(Object.entries(cats).sort((a,b)=>b[1][0]-a[1][0]).slice(0,60).map(([k,v])=>k+' '+v[0]+'/'+v[1]).join(' ; '))})()
