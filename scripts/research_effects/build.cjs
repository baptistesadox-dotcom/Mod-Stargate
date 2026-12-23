// node scripts/research_effects/build.cjs [--show=pattern] [--write] [--guide]
// Run after ship_abilities/build.cjs. lore.json holds only the narrative part
// so rebuilding a tooltip never treats an old generated effect as lore.
'use strict';
const o=require('./overlay.cjs');
const {assert,entity,revise,translate,phrases,fs,path}=o;
const lore=require('./lore.json');
const describe=require('./describe.cjs');
const {pair}=require('./lexicon.cjs');
const races=['tauri','ancients','asgard','goauld','goauld_baal','wraith','asurans','ori'];
const names=['Tau’ri','Anciens','Asgard','Goa’uld d’Anubis','Goa’uld de Ba’al','Wraith','Asurans','Ori'];
const ctx={...o,races};
const balanced=require('./apply.cjs')(ctx,require('./facts.cjs')(ctx));
ctx.players=Object.fromEntries(races.map(r=>[r,entity('sgr_'+r,'player')]));
const tools=require('./facts.cjs')(ctx);
const blocks=describe(ctx,tools,require('./links.cjs')(ctx));
const args=process.argv.slice(2);
const show=args.find(a=>a.startsWith('--show='))?.slice(7);
const pattern=show&&new RegExp(show);
const descriptions=new Map();
const subject=id=>entity(id,'research_subject');
const tree=r=>ctx.players[r].research.research_subjects;
const all=new Set(races.flatMap(tree));
for(const id of balanced) assert(all.has(id),'Unused research '+id);
for(const r of races) {
  const places=new Map();
  for(const id of tree(r)) {
    const s=subject(id);
    const slot=[s.domain,s.field,...s.field_coord].join('/');
    assert(!places.has(slot),r+' collision '+id+' / '+places.get(slot));
    places.set(slot,id);
    for(const parent of (s.prerequisites||[]).flat(Infinity))
      assert(subject(parent).tier<=s.tier,id+' before '+parent);
  }
}

for(const id of all) {
  const data=blocks(id);
  const rows=['effects','unlock','improve'].filter(k=>data[k].length);
  assert(rows.length,'No effect or unlock for '+id);
  const texts=tools.both(i=>{
    const lines=[];
    for(const k of rows) {
      const label=pair(describe.HEADS[k==='effects'&&data[k].length===1?'effect':k])[i];
      const body=data[k].map(x=>x[i]);
      assert(body.every(t=>t&&t.trim()),id+' missing translation');
      lines.push(body.length===1 ? label+' — '+body[0] : label+'\n• '+body.join('\n• '));
    }
    let story=lore[id]?.[i?'en':'fr'];
    const obj=data.lone.length===1&&data.lone[0];
    if(!story&&obj.ext==='unit') story=obj.description[i];
    const facts=lines.join('\n');
    const text=story&&facts.length+story.length<560?facts+'\n\n'+story:facts;
    assert(!/undefined|NaN|\bnull\b|\w+_\w+|\{[^}]*\}|\ufffd/.test(text),id+' invalid text '+text);
    return text;
  });
  const key=id+'_description';
  if(subject(id).description!==key) revise(id,'research_subject',s=>{ s.description=key; });
  translate(key,...texts);
  descriptions.set(id,texts);
  if(pattern?.test(id)) console.log('\n'+id+' — '+phrases[0][subject(id).name]+'\n'+texts.join('\n'));
}
assert.deepEqual([...ctx.missing],[],'Missing vocabulary or unquantified upgrades');
const files=o.changes();
console.log(descriptions.size+' subjects in '+races.length+' factions, '+balanced.size+' balance changes, '+files.size+' files pending');
if(args.includes('--write')&&files.size) console.log('Backup',o.write(files,'research'));
if(args.includes('--check')) assert.equal(files.size,0,'Run --write to regenerate');
if(args.includes('--guide')) {
  assert(!files.size||args.includes('--write'),'Regenerate the mod first');
  const doc=['# Recherches rééquilibrées','',
    'Ce guide reprend les effets de base des '+balanced.size+' recherches modifiées. Les chiffres viennent des données du mod. Les deux branches Goa’uld partagent les recherches de la section Anubis, sauf les doctrines propres à chaque branche.','',
    'Un taux en points par seconde s’ajoute à la régénération naturelle. Un bonus en pourcentage augmente cette régénération. Lorsqu’une capacité restaure une fraction du maximum chaque seconde, la coque et le blindage se calculent séparément. Le soin s’arrête au maximum de chaque réserve.','',
    'Les flèches indiquent la valeur avant et après amélioration. Les niveaux de départ dépendent des seuils d’expérience de chaque vaisseau.',''];
  for(const [i,r] of races.entries()) {
    doc.push('## '+names[i],'','| Palier | Recherche | Effet en jeu |','|---|---|---|');
    const ids=tree(r).filter(id=>balanced.has(id)&&(r!=='goauld_baal'||!tree('goauld').includes(id)));
    for(const id of ids.sort((a,b)=>subject(a).tier-subject(b).tier)) {
      const s=subject(id), effects=descriptions.get(id)[0].split('\n\n')[0].replaceAll('\n','<br>').replaceAll('|','/');
      doc.push('| '+s.tier+' | '+phrases[0][s.name]+' | '+effects+' |');
    }
    doc.push('');
  }
  fs.writeFileSync(path.join(o.root,'docs/conception/Recherches.md'),doc.join('\n'));
}
