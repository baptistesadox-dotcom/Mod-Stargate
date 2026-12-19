const {fs,out,write}=require('./core.cjs')
const html=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),read=f=>fs.readFileSync(out+'/'+f,'utf8').replace(/^\uFEFF/,'').trim()
const inline=s=>html(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\x60([^\x60]+)\x60/g,(_,v)=>/^[a-zA-Z0-9_]+\.csv$/.test(v)&&fs.existsSync(out+'/donnees/'+v)?'<a class="source" href="donnees/'+v+'">'+v+'</a>':'<code>'+v+'</code>')
const names=['Synthèse','Technique','IA et journaux','Équilibrage','Image, son et UX','Univers Stargate','Registre','Feuille de route','Protocole','Données']
function md(s,registre=false){
let tag='',str='',card=false
function close(){if(tag)str+=tag=='table'?'</tbody></table></div>':'</'+tag+'>';tag=''}
for(let line of s.split(/\r?\n/)){
line=line.trim()
if(!line){close();continue}
if(line.startsWith('|')){
let cells=line.slice(1,-1).split('|').map(v=>inline(v.trim()))
if(cells.every(v=>/^:?-+:?$/.test(v)))continue
if(tag!='table'){close();tag='table';str+='<div class="table"><table><thead><tr><th>'+cells.join('</th><th>')+'</th></tr></thead><tbody>'}
else str+='<tr><td>'+cells.join('</td><td>')+'</td></tr>'
continue}
if(/^(- |\d+\. )/.test(line)){
let t=line[0]=='-'?'ul':'ol';if(tag!=t){close();tag=t;str+='<'+t+'>'}
str+='<li>'+inline(line.replace(/^(- |\d+\. )/,''))+'</li>';continue}
close()
if(line.startsWith('# '))str+='<h1>'+inline(line.slice(2))+'</h1>'
else if(line.startsWith('## ')){
if(registre){if(card)str+='</article>';else str+='<div class="filter"><input aria-label="Recherche dans le registre" placeholder="Rechercher un constat" id="search"/><select aria-label="Gravité" id="level"><option value="">Toutes gravités</option><option>Élevée</option><option>Moyenne</option><option>Mineure</option></select><span id="nb">27 constats</span></div>';card=true;str+='<article id="'+line.slice(3,6)+'">'}
str+='<h2>'+inline(line.slice(3))+'</h2>'}
else if(line.startsWith('### '))str+='<h3>'+inline(line.slice(4))+'</h3>'
else str+='<p>'+inline(line)+'</p>'
}close();if(card)str+='</article>';return str}
let docs=fs.readdirSync(out).filter(f=>/^0[1-9]_.+\.md$/.test(f)).sort()
let links=names.map((s,i)=>'<a href="#ch'+(i+1)+'"><small>'+String(i+1).padStart(2,'0')+'</small>'+s+'</a>').join('')
let body=docs.map((f,i)=>'<section id="ch'+(i+1)+'"><a class="file" href="'+f+'">Markdown ↗</a>'+md(read(f),i==6)+'</section>').join('')
let tables=fs.readdirSync(out+'/donnees').filter(f=>f.endsWith('.csv')).sort()
let list=tables.map(f=>'<a class="source" href="donnees/'+f+'">'+f.split('.')[0].replaceAll('_',' ')+'</a>').join(' ')
let data='<section id="ch10"><h1>10 · Tables de preuve</h1><p>Les CSV sont délimités par des points-virgules. Les tables de contrôle vides indiquent zéro ligne de résultat. Les alertes brutes sont interprétées dans les rapports.</p><div class="grid">'+list+'</div><h2>Traçabilité</h2><p><a href="PHASE_1.md">Constats figés</a> · <a href="phase1_empreintes.json">Empreintes statiques</a> · <a href="perimetre_logs.json">Bornes des journaux</a> · <a href="scripts/">Scripts Node.js</a></p></section>'
let template=read('scripts/lecture.html')
write('Audit_SGR2.html',template.replace('<!--menu-->',()=>links).replace('<!--content-->',()=>body+data))
console.log(docs.length,tables.length)
