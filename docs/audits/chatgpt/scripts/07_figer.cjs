const {fs,path,out,write}=require('./core.cjs')
const crypto=require('node:crypto')
const files=['PHASE_1.md',...fs.readdirSync(out+'/donnees').filter(f=>!f.startsWith('log')).map(f=>'donnees/'+f),...fs.readdirSync(out+'/scripts').filter(f=>!/^0[89]|^1/.test(f)).map(f=>'scripts/'+f)]
let data={dateUTC:new Date().toISOString(),sha256:Object.fromEntries(files.map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(out+'/'+f)).digest('hex')]))}
write('phase1_empreintes.json',JSON.stringify(data,null,2))
console.log(data.dateUTC,files.length)
