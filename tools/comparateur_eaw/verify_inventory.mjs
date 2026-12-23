import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const data=JSON.parse(fs.readFileSync('renders/inventory.json'));
const html=fs.readFileSync('index.html','utf8');
const controls=new Map([...html.matchAll(/id="([\w-]+)"/g)].map(([,id])=>[id,{value:'',addEventListener(){}}]));
const context=vm.createContext({
 document:{getElementById:id=>controls.get(id),addEventListener(){}},
 Audio:class{addEventListener(){}},
 localStorage:{getItem:()=>null,setItem(){}},
 fetch:async url=>({json:async()=>url==='/api/review'?null:data}),
 scrollTo(){},console
});
const run=code=>vm.runInContext(code,context);
run(html.split('<script>')[1].split("if(location.protocol===")[0]);
await run(fs.readFileSync('library.js','utf8').split('library().catch')[0]+'library()');
assert.equal(run('rows.length'),data.length);
assert.equal(run('visible.length'),data.filter(x=>x.type==='Modèles 3D').length);
run("el('query').value='tauri_titan_sol'; el('status').value='Intégré';filter()");
assert.equal(run('visible.length'),1);
assert.ok(run("el('cards').innerHTML.includes('Tauri_Space_Hero_SOL.ALO')"));
run("el('query').value='';el('status').value='';type='Bruitages';tabs();el('next').onclick()");
assert.equal(run('page'),1);
run("choices[visible[0].id]={checked:true,note:'essai'};el('chosen').onclick()");
assert.equal(run('review().selection[0].comment'),'essai');
assert.equal(run('visible.length'),1);
const base='D:/SteamLibrary/steamapps/workshop/content/32470/1145741406/Data/';
for(const x of data){
 assert.ok(x.note&&x.src);
 if(x.url)assert.ok(fs.existsSync(base+'Audio/'+decodeURIComponent(x.url.slice('/api/eaw-audio/'.length))),x.url);
 if(x.ogg)assert.ok(fs.existsSync('../../mod/SGR2_Lore_Overhaul/sounds/'+x.target+'.ogg'));
}
for(const type of ['Modèles 3D','Textures']){
 const a=data.filter(x=>x.type===type);
 console.log(type,a.filter(x=>fs.existsSync('.'+x.img)).length,'/',a.length);
}
console.log('OK',data.length);
