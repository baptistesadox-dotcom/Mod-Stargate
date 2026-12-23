const fs=require('fs');const G='C:/Program Files (x86)/Steam/steamapps/common/Sins2/';const b=fs.readFileSync(G+(process.argv[2]||'sins2.exe'));
const out=new Map();let s=-1;for(let i=0;i<b.length;i++){const c=b[i];if((c>=32&&c<127)||c===10||c===9){if(s<0)s=i}else{if(s>=0&&c===0&&i-s>=6){const t=b.toString('latin1',s,i);if(!out.has(t))out.set(t,s)}s=-1}}
fs.writeFileSync(__dirname+'/../d/strings.json',JSON.stringify([...out]));
const re=/\b(must|invalid|not found|should|cannot|can't|can not|required|only one|at least|duplicate|exceed|not compatible|incompatible|missing|mismatch|do not match|does not match|doesn't|don't|is not|are not|has no|have no|no valid|unknown|expected|illegal|overlap|unused|deprecated|ignored|must not|empty|out of range|not supported|not allowed|undefined|failed to find|could not)\b/i;
const l=[...out.keys()].filter(t=>re.test(t)&&t.length>14&&/ /.test(t)&&!/assert|HTTP|SSL|TLS|certificate|protobuf|curl|socket|openssl|\.proto|lua|sqlite|zip|png|jpeg|D3D|DXGI|shader/i.test(t));
fs.writeFileSync(__dirname+'/../d/regles.txt',l.join('\n---\n'));console.log(out.size,'chaines',l.length,'candidates');
