// What does a research really do? Reads the effective data (overhaul over its dependencies) and
// returns bilingual sentences. Nothing here is written by hand: every number comes from the files.
'use strict';
const {pair,share,perSecond,seconds,modifiers,weapons,units,planets,bodies,factories,tracks} = require('./lexicon.cjs');

const NB = '\u00a0';
const both = f => [f(0),f(1)];
const lower = s => s && /^[A-ZÀÂÉÈÊÎÔÛÇ]\p{Ll}/u.test(s) ? s[0].toLowerCase()+s.slice(1) : s;
const plain = s => (s||'').replace(/\{[^}]*\}/g,'').replace(/\\n/g,' ').replace(/\s+/g,' ').trim();
const label = s => lower(plain(s).replace(/\s*:\s*$/,''));

function number(x,lang,{percent=false,sign=false,digits}={}) {
  let v = percent ? x*100 : x;
  const places = digits ?? (Math.abs(v)<.1 && v ? 3 : Math.abs(v)<1 && !percent ? 2 : 1);
  v = Number(v.toFixed(places));
  const [whole,part] = Math.abs(v).toString().split('.');
  const body = whole.replace(/\B(?=(\d{3})+$)/g,lang?',':NB)+(part?(lang?'.':',')+part:'');
  return (v<0?'−':sign?'+':'')+body+(percent?(lang?'%':NB+'%'):'');
}
const list = (items,lang) => items.length<2 ? items.join('') : items.slice(0,-1).join(', ')+(lang?' and ':' et ')+items.at(-1);

function planetNames(types) {
  return both(i => {
    const adjectives = types.filter(t => planets[t]).map(t => planets[t][i]);
    const nouns = types.filter(t => bodies[t]).map(t => bodies[t][i]);
    const group = nouns.length ? adjectives.join(', ') : list(adjectives,i);
    const worlds = adjectives.length ? [i ? group+' planets' : 'planètes '+group] : [];
    return nouns.length ? list([...worlds,...nouns],i) : worlds[0];
  });
}

module.exports = function facts(ctx) {
  const {entity,exists,phrases,players} = ctx;
  const text = key => both(i => key ? phrases[i][key] : undefined);
  const missing = ctx.missing = new Set();

  // Value of one modifier, or its change from one level to the next.
  function amount(kind,m,values) {
    const type=m.modifier_type, scalar=m.value_behavior==='scalar';
    return both(i => {
      const show = v => {
        // Below −100 % the engine simply stops at zero.
        if (scalar || share.has(type)) return number(scalar?Math.max(v,-1):v,i,{percent:true,sign:true});
        const unit = perSecond.has(type) ? '/s' : seconds.has(type) ? (i?' s':NB+'s') : '';
        return number(v,i,{sign:true})+unit;
      };
      return values.length>1 && values[0] && values[0]!==values[1] ? show(values[0])+' → '+show(values[1]) : show(values.at(-1));
    });
  }
  function naming(kind,m) {
    const bombing = kind==='weapon' && m.weapon_type==='planet_bombing';
    const words = (modifiers[bombing?'bombing':kind]||{})[m.modifier_type];
    if (!words) { missing.add(kind+'.'+m.modifier_type); return both(() => m.modifier_type); }
    if (kind!=='weapon' || bombing) return words;
    const tags = m.tags||[];
    for (const t of tags) if (!weapons[t]) missing.add('weapon tag '+t);
    if (tags.length===1 && weapons[tags[0]]) return [words[0]+' '+weapons[tags[0]][0], weapons[tags[0]][1]+' '+words[1]];
    return [words[0]+' des armes','weapon '+words[1]];
  }
  // Who benefits: unit classes, weapon families, planet types or shipyards.
  function audience(kind,m) {
    if (m.planet_types) return planetNames(m.planet_types);
    if (m.build_kinds) return both(i => list(m.build_kinds.map(k => (factories[k]||units[k]||[k,k])[i]),i));
    const tags = m.tags||[];
    if (!tags.length) return null;
    if (kind==='weapon') return tags.length===1 ? null : both(i => list(tags.map(t => weapons[t] ? (i?weapons[t][1]:weapons[t][0].replace(/^(des|de la|du) /,'')) : t),i));
    for (const t of tags) if (!units[t]) missing.add('unit tag '+t);
    return both(i => list([...new Set(tags.flatMap(t => t==='strikecraft'&&!i?['chasseurs','bombardiers']:(units[t]||[t,t])[i]))],i));
  }
  const spell = values => {
    const [a,b] = [values.at(-1)*.5,values.at(-1)*.25];
    // Tick counts are fixed and some inherited abilities use their own ratios.
    return [' (selon la capacité, par exemple +'+number(a,0)+NB+'% de soins ou +'+number(b,0)+NB+'% de durée)',
      ' (varies by ability, e.g. +'+number(a,1)+'% healing or +'+number(b,1)+'% duration)'];
  };

  // entries: [{kind,m,values}] → "points de coque +6 %, vitesse +10 % (corvettes)"
  function sentence(entries) {
    const rows = [];
    for (const {kind,m,values} of entries) {
      if (!values.length || values.every(v => v===0)) continue;
      const name=naming(kind,m), who=audience(kind,m), value=amount(kind,m,values);
      const row = {name,who,value,extra:m.modifier_type==='spell_power'?spell(values):['','']};
      // Same name, several audiences: "+2/s (capitaux), +1/s (croiseurs)".
      const twin = rows.findLast(r => r.name[0]===name[0] && r.who && who);
      if (twin && rows.at(-1).family===(twin.family||twin)) { row.family=twin.family||twin; row.follow=true; }
      row.family ??= row;
      rows.push(row);
    }
    return both(i => rows.map((r,n) => {
      const next = rows[n+1];
      const shared = next && r.who && next.who && next.who[i]===r.who[i] && !next.follow && !r.follow;
      return (r.follow?'':r.name[i]+' ')+r.value[i]+r.extra[i]+(r.who && !shared ? ' ('+r.who[i]+')' : '');
    }).join(', '));
  }
  const direct = (d,kinds=['unit','weapon','planet','empire','unit_factory','exotic_factory']) =>
    kinds.flatMap(kind => (d[kind+'_modifiers']||[]).map(m => ({kind,m,values:[m.value]})));

  // Objects ------------------------------------------------------------------------------------
  const skin = u => entity(u.skin_groups?.[0]?.skins?.[0],'unit_skin').skin_stages[0].gui;
  function object(ext,id) {
    const d = entity(id,ext);
    const gui = ext==='unit' ? skin(d) : ext==='ability' ? d.gui : d;
    const name = text(gui.name).map(plain), description = text(gui.description).map(s => s&&plain(s));
    const role = ext==='unit' && description[0]?.includes(' · ') && description[1]?.includes(' · ')
      ? description.map(s => s.slice(0,s.indexOf(' · '))) : null;
    return {id,ext,d,name,role,description:role ? description.map(s => s.slice(s.indexOf(' · ')+3)) : description};
  }

  // One tooltip line of an ability at one level (or between two levels).
  function abilityLines(id,from,to,{changes=false}={}) {
    const a = entity(id,'ability');
    if (!a.action_data_source) return [];
    const d = entity(a.action_data_source,'action_data_source');
    const values = Object.fromEntries((d.action_values||[]).map(v => [v.action_value_id,v.action_value.values]));
    const at = (key,n) => values[key]?.[Math.min(n,values[key].length-1)];
    const out = [];
    const group = (header,lines) => {
      const rows = [];
      for (const l of lines) {
        if (l.rendering_type==='single_line') { if (!changes) rows.push(text(l.label_text).map(label)); continue; }
        if (l.rendering_type==='single_value') {
          const total=/^sgr90_total_/.test(l.label_text);
          if (total && !changes) continue;
          const compute = n => (l.value_modifiers||[]).reduce((x,o) => {
            const by = typeof o.operand_value==='string' ? at(o.operand_value,n) : o.operand_value;
            return o.operator_type==='multiply' ? x*by : o.operator_type==='add' ? x+by : x;
          },at(l.value_id,n));
          const [a,b] = [compute(from),compute(to)];
          if (b===undefined || (changes && a===b) || (!b && !a)) continue;
          const percent = l.value_float_format?.startsWith('percentage');
          rows.push(both(i => {
            const suffix = {per_second:'/s',per_minute:i?'/min':'/min',seconds:i?' s':NB+'s'}[l.value_suffix]||'';
            const tail = l.value_suffix_text ? ' '+plain(phrases[i][l.value_suffix_text]) : '';
            const show = v => number(v,i,{percent})+suffix;
            const raw=plain(phrases[i][l.label_text]).replace(/\s*:$/,'');
            const title=total?(i?'total over time':'total sur la durée')
              :i?raw:l.label_text==='tooltip.ability.hull_and_armor_restore_rate'?'régénération de la coque et du blindage':lower(raw);
            return title+' '+(a===b||!a?show(b):show(a)+' → '+show(b))+tail;
          }));
          continue;
        }
        const kind = /^buff_(\w+)_modifier$/.exec(l.rendering_type)?.[1];
        if (!kind) continue;
        const ref = l[kind+'_modifier_id'];
        const item = (d['buff_'+kind+'_modifiers']||[]).find(v => v['buff_'+kind+'_modifier_id']===ref)?.['buff_'+kind+'_modifier'];
        if (!item) continue;
        const [a,b] = [at(item.value_id,from),at(item.value_id,to)];
        if (b===undefined || (changes && a===b)) continue;
        rows.push(sentence([{kind,m:item,values:a===b?[b]:[a,b]}]));
      }
      if (rows.length) out.push(both(i => (header?label(phrases[i][header])+(i?': ':NB+': '):'')+rows.map(r => r[i]).filter(Boolean).join(', ')));
    };
    for (const g of a.gui?.tooltip_line_groups||[]) group(g.header_text,g.lines||[]);
    if (changes) {
      const v = key => typeof a.active_actions?.[key]==='string' ? a.active_actions[key] : null;
      for (const [key,words] of [['antimatter_cost','coût en antimatière|antimatter cost'],['cooldown_time','temps de recharge|cooldown']]) {
        const ref=v(key);
        if (!ref || at(ref,from)===at(ref,to)) continue;
        const unit = key==='cooldown_time' ? ['\u00a0s',' s'] : ['',''];
        out.push(both(i => pair(words)[i]+' '+number(at(ref,from),i)+unit[i]+' → '+number(at(ref,to),i)+unit[i]));
      }
    }
    return out;
  }

  // A component at one level, or the change between two levels.
  function itemFacts(id,from,to) {
    const d = entity(id,'unit_item'), changes = from!==to, entries = [];
    const at = (m,n) => Array.isArray(m.values) ? m.values[Math.min(n,m.values.length-1)] : m.value;
    const add = (kind,mods) => { for (const m of mods||[]) {
      const [a,b] = [at(m,from),at(m,to)];
      if (changes && a===b) continue;
      entries.push({kind,m,values:changes?[a,b]:[b]});
    } };
    for (const kind of ['unit','weapon','planet','unit_factory']) add(kind,d[kind+'_modifiers']);
    for (const kind of ['empire','npc']) add(kind,d.player_modifiers?.[kind+'_modifiers']);
    const parts = [];
    if (entries.length) parts.push(sentence(entries));
    const stack = d.consumable_stack_count;
    if (stack && (!changes || stack[from]!==stack[to])) {
      const n = stack[Math.min(to,stack.length-1)];
      parts.push(both(() => (changes?stack[from]+' → ':'')+n+' charge'+(n>1?'s':'')));
    }
    const trade = d.trade_capacity;
    if (trade && !changes) {
      const goods = {credits:'marchandises|goods',metal:'métal|metal',crystal:'cristal|crystal'};
      const given = Object.entries(trade.export_points||{});
      if (given.length) parts.push(both(i => (i?'exports: ':'exportations'+NB+': ')+given.map(([k,v]) => pair(goods[k])[i]+' +'+v).join(', ')));
      if (trade.import_points) parts.push(both(i => (i?'export points to allocate +':'points d’exportation à répartir +')+trade.import_points));
    }
    if (d.ability && exists(d.ability,'ability')) parts.push(...abilityLines(d.ability,from,to,{changes}));
    return parts.filter(p => p[0]);
  }
  const few = new Set(['mem_hero1','mem_hero2','mem_limited_capital','super_capital_ship']);
  function carriers(d,race) {
    const all = [...new Set(d.required_unit_tags||[])];
    if (!all.length) return null;
    const ships = tag => players[race].buildable_units.filter(id => (entity(id,'unit').tags||[]).includes(tag));
    const named = [...new Set(race ? all.filter(t => few.has(t)).flatMap(ships) : [])];
    const tags = race ? all.filter(t => !few.has(t)) : all;
    // Named ships already covered by a wider class are not repeated.
    const extra = named.filter(id => !tags.some(t => (entity(id,'unit').tags||[]).includes(t))).map(id => object('unit',id).name);
    for (const t of tags) if (!units[t]) missing.add('unit tag '+t);
    return both(i => list([...new Set([...tags.map(t => (units[t]||[t,t])[i]),...extra.map(n => n[i])])],i));
  }
  return {both,number,list,plain,label,text,planetNames,sentence,direct,object,abilityLines,itemFacts,carriers,tracks,NB};
};
