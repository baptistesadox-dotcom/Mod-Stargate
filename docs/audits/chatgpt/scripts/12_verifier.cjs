// Vérification des livrables sans accès en écriture au jeu. À exécuter au terme de la phase 2.
const {fs,path,out,K,E,V,log,write}=require('./core.cjs')
const hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const raw=f=>fs.readFileSync(path.join(out,f)),read=f=>raw(f).toString().replace(/^\uFEFF/,''),json=f=>JSON.parse(read(f))
let checks=[]
function test(label,ok){if(!ok)throw Error(label);checks.push(label)}
let doc=read('Audit_SGR2.html'),b=json('phase1_empreintes.json'),ids=[...doc.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1])
test('Empreintes des '+K(b.sha256).length+' fichiers de la phase 1',E(b.sha256).every(([f,v])=>hash(raw(f))==v))
test('Neuf rapports, dix sections avec les données',fs.readdirSync(out).filter(f=>/^0[1-9]_.+\.md$/.test(f)).length==9&&doc.match(/<section /g).length==10)
test('Registre de 27 constats et identifiants uniques',doc.match(/<article /g).length==27&&new Set(ids).size==ids.length)
let href=[...doc.matchAll(/\shref="([^"]+)"/g)].map(x=>x[1])
test('Tous les liens internes de lecture et les renvois aux fichiers',href.every(x=>x.startsWith('#')?ids.includes(x.slice(1)):fs.existsSync(path.join(out,x))))
test('Intégrité de la structure tabulaire et des accents',doc.match(/<table>/g).length==doc.match(/<\/table>/g).length&&!/§|\uFFFD|<!--content-->|<!--menu-->/.test(doc))
let script=doc.match(/<script>([\s\S]+?)<\/script>/)[1],cards=[...doc.matchAll(/<article id="([^"]+)">([\s\S]*?)<\/article>/g)].map(([all,id,txt])=>({id,innerText:txt,textContent:txt,dataset:{},querySelector:()=>({textContent:txt.match(/<b>(.*?)<\/b>/)[1]})}))
let q={'#search':{value:''},'#level':{value:''},'#nb':{}}
new Function('document','window',script)({querySelectorAll:s=>s=='article'?cards:[],querySelector:s=>q[s]},{addEventListener(){}})
q['#level'].value='Élevée';q['#search'].value='1042';q['#search'].oninput()
test('Filtre combiné gravité et identifiant de requête',cards.filter(c=>!c.hidden).map(c=>c.id).join()==='A01')
q['#level'].value='';q['#search'].value='';q['#level'].onchange()
test('Retour aux 27 résultats',cards.every(c=>!c.hidden))
let {list,q:summary}=json('stats_logs.json'),{snap,stall,purchases,inv}=json('traces.json'),a=json('mesures.json').a
test('169 journaux, 17 piles retenues, 5 801 instantanés en simulation et 1 301 alertes',inv.length==169&&inv.filter(x=>x.selected).length==17&&snap.length==5801&&stall.length==1301)
test('89 trajectoires, 43 avec base et deux avec Titan',list.length==89&&list.filter(x=>x.Bmax).length==43&&list.filter(x=>x.Tmax).length==2)
test('4 417 relevés après exclusions',summary.reduce((n,x)=>n+x.n,0)==4417)
test('98 refus sur la requête 1042 et une série ori de 132 relevés',purchases.filter(x=>x.pid==28636&&x.idx==9&&x.msg.includes('request=1042 ')&&x.statut?.startsWith('insufficient')).length==98&&list.find(y=>y.key=='25716-1/3').serieStocks==132)
test('Neuf Titans et huit entrées de bases par doctrine',a.filter(x=>x.type=='titan').length==9&&a.filter(x=>x.type=='starbase').length==8)
test('Données de la Cité et du Dédale',a.find(x=>x.id=='ancients_titan_atlantis').dps==777.6&&a.find(x=>x.id=='tauri_bc304_daedalus').s==76)
write('Verification.txt',checks.map(x=>'OK   '+x).join('\r\n')+'\r\n')
log(checks.length+' vérifications réussies, '+href.length+' liens.')

