// Answer-key audit: independent re-read of key lines vs parser key vs parsed question numbers.
// Usage: node keys.js <snapshot-root> <dump-dir>
'use strict';
const fs = require('fs'), path = require('path');
const SNAP = path.resolve(process.argv[2]), DUMP = process.argv[3];
for (const f of fs.readdirSync(DUMP).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(DUMP, f), 'utf8'));
  const r = d.paste;
  const text = fs.readFileSync(path.join(SNAP, d.input), 'utf8');
  const keyLike = text.split(/\r?\n/).map((l, i) => [i + 1, l]).filter(([, l]) => /^\s*(\d{1,3}\s*[.):\-]?\s*[A-Fa-f]\b[\s,;]*){2,}\s*$/.test(l) || /^\s*\d{1,3}\s*[.):\-]?\s*[A-Fa-f]\s*$/.test(l));
  if (!r.key && !keyLike.length && !r.sections.answers) continue;
  const indep = {};
  for (const [, l] of keyLike) for (const m of l.matchAll(/(\d{1,3})\s*[.):\-]?\s*([A-Fa-f])\b/g)) indep[m[1]] = m[2].toUpperCase();
  const key = r.key || {};
  const nums = r.items.map(i => i.num).filter(n => n != null).map(String);
  const out = [];
  const diff = Object.keys({ ...indep, ...key }).filter(k => indep[k] !== key[k]);
  if (diff.length) out.push('KEY-READ-DIFF ' + diff.map(k => `${k}: lines=${indep[k] || '-'} parser=${key[k] || '-'}`).join('; '));
  const missing = nums.filter(n => !(n in key));
  const extra = Object.keys(key).filter(k => !nums.includes(k));
  if (missing.length) out.push('QUESTIONS-WITHOUT-KEY ' + missing.join(','));
  if (extra.length) out.push('KEYS-WITHOUT-QUESTION ' + extra.join(','));
  for (const it of r.items) {
    const a = key[String(it.num)]; if (!a) continue;
    const L = a.toLowerCase();
    if (!it[L]) out.push(`KEY-POINTS-AT-EMPTY Q${it.num} key=${a} option ${a} is empty`);
    if ((a === 'E' || a === 'F')) out.push(`KEY-E/F Q${it.num} key=${a} -> fillForm puts ${a} text into D: "${it[L]}"`);
  }
  if (r.keyConflicts && r.keyConflicts.length) out.push('KEY-CONFLICTS ' + JSON.stringify(r.keyConflicts));
  console.log(`${f.replace('.json', '')}\titems=${r.items.length}\tkey=${Object.keys(key).length}\tkeyLines=${keyLike.map(x => x[0]).join(',')}`);
  out.forEach(x => console.log('   ' + x));
  if (r.sections.answers) console.log('   answers-section: ' + JSON.stringify(r.sections.answers.slice(0, 160)));
}
