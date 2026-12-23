const el=id=>document.getElementById(id);
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let rows=[],type='Modèles 3D',page=0,choices={},visible=[];
const size=24;
const types=['Modèles 3D','Bruitages','Voix','Musiques','Textures','Particules','Animations','Autres','Tout'];
const selectOptions=(label,items)=>'<option value="">'+label+'</option>'+[...new Set(items)].sort().map(v=>'<option>'+esc(v)+'</option>').join('');
const buttons=(labels,active)=>labels.map(([value,label])=>'<button class="btn '+(active===value?'btn-primary':'')+'" data-key="'+esc(value)+'">'+esc(label)+'</button>').join('');
function count(){
 el('chosen').textContent='Ma sélection ('+Object.values(choices).filter(v=>v.checked).length+')';
}
function tabs(){
 el('sections').innerHTML=buttons(types.map(t=>[t,t+'  '+rows.filter(x=>t==='Tout'||x.type===t).length]),type);
 const a=rows.filter(x=>type==='Tout'||x.type===type);
 el('breakdown').textContent=Object.entries(Object.groupBy(a,x=>x.status)).map(([k,v])=>k+' · '+v.length).join('     /     ');
 el('family').innerHTML=selectOptions('Tous les groupes',a.map(x=>x.group));
 el('faction').innerHTML=selectOptions('Toutes les factions',a.map(x=>x.faction));
 filter();
}
function filter(){
 page=0;
 const words=el('query').value.toLowerCase().split(/[\s_]+/);
 const status=el('status').value;
 visible=rows.filter(x=>(type==='Tout'||type===x.type)&&(!el('family').value||el('family').value===x.group)&&(!el('faction').value||el('faction').value===x.faction)&&(!status||(status==='choix'?choices[x.id]?.checked:status===x.status))&&words.every(w=>x.search.includes(w)));
 draw();
}
function draw(){
 const pages=Math.max(1,Math.ceil(visible.length/size));
 el('matches').textContent=visible.length+' résultats  ·  '+(page+1)+' / '+pages;
 el('prev').disabled=!page;el('next').disabled=page+1>=pages;
 el('cards').innerHTML=visible.slice(page*size,(page+1)*size).map(x=>{
 const v=choices[x.id]||{};
 const img=(src,label)=>'<figure><figcaption>'+label+'</figcaption><img loading="lazy" src="'+esc(src)+'" alt="Aperçu indisponible"></figure>';
 const listen=(key,label)=>x[key]?'<button class="btn btn-sm" data-play="'+key+'">▶ '+label+'</button>':'';
 return '<article data-id="'+x.id+'" class="'+(v.checked?'picked':'')+'">'+
 '<div class="libline"><span class="badge '+(x.status==='Intégré'?'b-ok':'b-neu')+'">'+x.status+'</span><small>'+esc(x.faction)+' · '+esc(x.group)+'</small></div>'+
 '<h3>'+esc(x.title)+'</h3><small>'+esc(x.src)+'</small>'+
 (x.img?'<div class="pictures">'+(x.current?img(x.current,'SGR2 • icône'):'')+img(x.img,x.particle?'Texture de l’effet':'EAW • source')+'</div>':'')+
 (x.url?'<div class="libline">'+listen('url','EAW')+listen('ogg','SGR2')+listen('enter','Entrée')+listen('compare','Référence')+'</div>':'')+
 '<p><b>'+(x.status==='Intégré'||x.status==='Adapté'?'Dans le mod':'Proposition')+'</b> '+esc(x.note)+(x.target&&x.status==='À étudier'?'<b>Cible proposée • '+esc(x.target)+'</b>':'')+'</p>'+
 '<div class="libline"><label><input type="checkbox" '+(v.checked?'checked':'')+'> Retenir</label><select data-field="mode">'+['Ajouter','Remplacer','Garder','Écarter'].map(m=>'<option '+((v.mode||x.defaultMode)===m?'selected':'')+'>'+m+'</option>').join('')+'</select></div>'+
 '<input data-field="note" placeholder="Ton commentaire, cible ou playlist…" value="'+esc(v.note)+'"></article>';
 }).join('')||'<p>Aucun résultat avec ces filtres.</p>';
 count();
}
el('cards').addEventListener('error',e=>{
 if(e.target.tagName==='IMG')e.target.replaceWith(document.createTextNode('Aperçu indisponible ou en préparation'));
},true);
el('cards').onclick=e=>{
 const item=e.target.closest('article');if(!item)return;
 const x=rows.find(r=>r.id===item.dataset.id);
 if(e.target.dataset.play)playUrl(x[e.target.dataset.play],x.title,e.target.textContent);
 if(e.target.tagName==='IMG'){
 el('zoomTitle').textContent=x.title;el('zoomSub').textContent=x.src;
 el('zoomBody').innerHTML='<div class="modal-grid single"><img src="'+esc(e.target.src)+'"></div>';
 el('zoomModal').classList.add('open');
 }
};
el('cards').oninput=e=>{
 const item=e.target.closest('article'),id=item.dataset.id;
 const v=choices[id]??={};
 if(e.target.type==='checkbox')v.checked=e.target.checked;
 else v[e.target.dataset.field]=e.target.value;
 item.classList.toggle('picked',!!v.checked);
 count();localStorage.setItem('eawReview2',JSON.stringify(choices));
};
el('sections').onclick=e=>{if(e.target.dataset.key){type=e.target.dataset.key;if(el('status').value==='choix')el('status').value='';tabs()}};
for(const id of ['family','faction','status','query'])el(id).oninput=filter;
el('prev').onclick=()=>{page--;draw();scrollTo(0,0)};
el('next').onclick=()=>{page++;draw();scrollTo(0,0)};
el('chosen').onclick=()=>{el('status').value='choix';el('query').value='';type='Tout';tabs()};
el('resetLib').onclick=()=>{el('status').value=el('query').value='';tabs()};
function review(){
 return {choices,selection:rows.filter(x=>choices[x.id]?.checked).map(x=>({source:x.src,mode:choices[x.id].mode||x.defaultMode,target:x.target,comment:choices[x.id].note,proposal:x.note}))};
}
el('saveLib').onclick=async()=>{
 try{
 const res=await fetch('/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(review())});
 if(!res.ok)throw Error();
 toast('Choix enregistrés dans selection_catalogue.json');
 }catch{toast('Sauvegarde serveur impossible. Utilise Export JSON.')}
};
el('exportLib').onclick=()=>{
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([JSON.stringify(review(),null,2)],{type:'application/json'}));
 link.download='selection_catalogue.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
async function library(){
 rows=await (await fetch('/renders/inventory.json')).json();
 for(const x of rows){
 x.search=[x.src,x.title,x.target,x.note,x.faction,x.group].join(' ').toLowerCase().replaceAll('_',' ' )+' '+x.src.toLowerCase();
 x.defaultMode=['Intégré','Adapté'].includes(x.status)?'Garder':'Ajouter';
 }
 choices=JSON.parse(localStorage.getItem('eawReview2')||'null')||(await (await fetch('/api/review')).json())?.choices||{};
 tabs();
}
library().catch(err=>el('matches').textContent='Catalogue indisponible • '+err.message);
