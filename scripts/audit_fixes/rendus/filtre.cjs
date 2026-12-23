// Extrait quelques unités d'une liste de travaux : node filtre.cjs <entrée> <sortie> <unités...>
const fs=require('fs');const [,,a,b,...u]=process.argv;const j=JSON.parse(fs.readFileSync(a,'utf8'));j.jobs=j.jobs.filter(x=>u.includes(x.id));fs.writeFileSync(b,JSON.stringify(j));console.log(j.jobs.length);
