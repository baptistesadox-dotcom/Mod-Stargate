import fs from 'node:fs';
import path from 'node:path';

const LOG_DIR = 'C:\\Users\\bapti\\AppData\\Local\\sins2\\logs';
const TARGETS = [
  'sins2_log_333_[2026-12-17][16-04-38]_29488.txt',
  'sins2_log_30096.txt',
  'sins2_log_16780.txt',
  'sins2_log_2216.txt',
  'sins2_log_333_[2026-12-17][14-40-10]_24632.txt',
];

for (const name of TARGETS) {
  const p = path.join(LOG_DIR, name);
  if (!fs.existsSync(p)) continue;
  const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
  const bySubsystem = new Map();
  const realWarnsErrs = new Map();
  const activeMods = [];
  let gameEndLine = null;

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/Applying mod|Mod\.\d+|Enabling mod|Active mod|Set resource providers/i.test(l) && activeMods.length < 15) {
      activeMods.push(`L${i + 1}: ${l.slice(0, 220)}`);
    }
    const m = l.match(/^\[[^\]]+\]\[\s*\d+\]\[\s*([^\]]+)\]\s*(.*)$/);
    if (m) {
      const sub = m[1].trim();
      const msg = m[2];
      bySubsystem.set(sub, (bySubsystem.get(sub) || 0) + 1);
      // Capture actual WARNING / ERROR / ASSERT / FAIL / INVALID / MISSING / CRASH (excluding noisy AI debug trace lines that just contain words like "failed_attempts" unless genuine error)
      if (/^(WARNING|ERROR|ASSERT|FATAL|CRITICAL|Exception|Crash)/i.test(msg) || /invalid|missing|not found|corrupt|parse|failed|could not|unable to|overflow|assert|exception|warning:/i.test(msg)) {
        if (sub.startsWith('player_ai_') && !/warning|error|assert|invalid|missing|corrupt/i.test(msg)) continue;
        const norm = `[${sub}] ` + msg.replace(/\d+\.\d+/g, 'N').replace(/tick=\d+/g, 'tick=T').replace(/\[\d+\]/g, '[N]').slice(0, 180);
        realWarnsErrs.set(norm, (realWarnsErrs.get(norm) || 0) + 1);
      }
    } else if (/warning|error|key not found|json parsing|exception|assert|crash/i.test(l)) {
      const norm = `[RAW] ` + l.trim().slice(0, 180);
      realWarnsErrs.set(norm, (realWarnsErrs.get(norm) || 0) + 1);
    }
  }
  gameEndLine = lines.slice(-5).filter(Boolean).join(' | ');

  console.log(`\n==================== ${name} (${lines.length} lines) ====================`);
  console.log('Top subsystems:', [...bySubsystem.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k}:${v}`).join(', '));
  if (activeMods.length) console.log('Mod setup:\n  ' + activeMods.slice(0, 8).join('\n  '));
  console.log(`Unique warnings/errors (${realWarnsErrs.size}):`);
  for (const [msg, cnt] of [...realWarnsErrs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 35)) {
    console.log(`  (${cnt}x) ${msg}`);
  }
  console.log('Tail:', gameEndLine.slice(0, 260));
}
