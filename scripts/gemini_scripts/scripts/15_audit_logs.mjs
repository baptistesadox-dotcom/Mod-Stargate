import fs from 'node:fs';
import path from 'node:path';

const LOG_DIR = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\logs';
const OUT_DIR = 'C:\\Users\\bapti\\.gemini\\antigravity\\brain\\9d87b12c-3e64-4bf9-a24a-7059b9da021e\\scratch';

if (!fs.existsSync(LOG_DIR)) {
  console.log('LOG_DIR does not exist:', LOG_DIR);
  process.exit(0);
}

const files = fs.readdirSync(LOG_DIR)
  .map(name => {
    const full = path.join(LOG_DIR, name);
    const st = fs.statSync(full);
    return { name, full, size: st.size, mtime: st.mtime };
  })
  .filter(f => !fs.statSync(f.full).isDirectory())
  .sort((a, b) => b.mtime - a.mtime);

console.log(`=== LOG FILES IN ${LOG_DIR} (${files.length}) ===`);
for (const f of files.slice(0, 20)) {
  console.log(`  ${f.mtime.toISOString()} | ${(f.size / 1024).toFixed(1).padStart(8)} KB | ${f.name}`);
}

// Analyze the 5 most recent non-empty log files
const recent = files.filter(f => f.size > 0).slice(0, 5);
const logSummary = [];

for (const f of recent) {
  const txt = fs.readFileSync(f.full, 'utf8');
  const lines = txt.split(/\r?\n/);
  const errors = [];
  const warnings = [];
  const modLines = [];
  const schemaLines = [];
  const crashLines = [];
  const uniqueMsgs = new Map();

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/SGR2|Lore|4286987|4527333|mod_meta_data|Loaded mod/i.test(l) && modLines.length < 25) {
      modLines.push(`L${i + 1}: ${l.slice(0, 220)}`);
    }
    if (/error|assert|exception|crash|failed|missing|invalid|unknown|not found|warning|warn/i.test(l)) {
      // Normalize numbers/timestamps for deduplication
      const norm = l.replace(/^\s*\[?[\d:\-.,\sT]+Z?\]?\s*/g, '').replace(/0x[0-9a-f]+/gi, '0xHEX').slice(0, 180);
      uniqueMsgs.set(norm, (uniqueMsgs.get(norm) || 0) + 1);
      if (/error|failed|assert|exception|crash/i.test(l)) errors.push(`L${i + 1}: ${l.slice(0, 240)}`);
      else warnings.push(`L${i + 1}: ${l.slice(0, 240)}`);
      if (/unknown|schema|key|json|parse|property|bypass|diplomatic|min_unit_level|send_raid|color_group|portrait|logo/i.test(l)) {
        schemaLines.push(`L${i + 1}: ${l.slice(0, 240)}`);
      }
      if (/crash|exception|fatal|assert/i.test(l)) crashLines.push(`L${i + 1}: ${l.slice(0, 240)}`);
    }
  }

  const topUnique = [...uniqueMsgs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40);
  logSummary.push({
    file: f.name,
    mtime: f.mtime.toISOString(),
    sizeKB: +(f.size / 1024).toFixed(1),
    totalLines: lines.length,
    errorCount: errors.length,
    warningCount: warnings.length,
    modLines,
    schemaLines: [...new Set(schemaLines)].slice(0, 40),
    crashLines: crashLines.slice(0, 20),
    topUnique,
  });

  console.log(`\n=== LOG: ${f.name} (${lines.length} lines, errs=${errors.length}, warns=${warnings.length}) ===`);
  if (modLines.length) {
    console.log('  Mod load lines:');
    for (const m of modLines.slice(0, 12)) console.log('   ', m);
  }
  if (schemaLines.length) {
    console.log(`  Schema/JSON/missing highlights (${schemaLines.length}):`);
    for (const s of [...new Set(schemaLines)].slice(0, 25)) console.log('   ', s);
  }
  console.log('  Top unique error/warning messages:');
  for (const [msg, cnt] of topUnique.slice(0, 25)) {
    console.log(`    (${cnt}x) ${msg}`);
  }
}

fs.writeFileSync(path.join(OUT_DIR, '15_logs_analysis.json'), JSON.stringify(logSummary, null, 2));
