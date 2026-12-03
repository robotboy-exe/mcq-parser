// Render coverage.json + account.json into markdown tables. Usage: node tables.js <audit-dir>
'use strict';
const path = require('path'), A = path.resolve(process.argv[2]);
const cov = require(path.join(A, 'coverage.json')), acc = require(path.join(A, 'account.json'));
const byId = Object.fromEntries(acc.map(r => [r.id, r]));
const real = new Set(['bank', 'anomaly', 'user_sample', 'doc']);
const lines = ['| Fixture | Kind | Origin | Qs parsed | Qs with no assertion | Fields exact / contains-only / unchecked | Key block (answers): asserted? | Passages / ConstText items / Instr items / Image items (asserted?) | Accounting (non-noise) | Untested question numbers |', '|---|---|---|---|---|---|---|---|---|---|'];
let T = { q: 0, u: 0, f: 0, e: 0, p: 0, n: 0 };
for (const r of cov) {
  const a = byId[r.id];
  const c = {};
  (a ? a.findings : []).forEach(f => { if (!['HEADER-ONLY', 'SPLIT', 'FIELD-NOT-IN-INPUT', 'SPLIT-ACROSS-QUESTIONS'].includes(f.type)) c[f.type] = (c[f.type] || 0) + 1; });
  T.q += r.items; T.u += r.questionsUntested; T.f += r.fieldsTotal; T.e += r.fieldsExact; T.p += r.fieldsPartialOnly; T.n += r.fieldsUnchecked;
  lines.push(`| ${r.id} | ${r.kind} | ${r.origin} | ${r.items} | ${r.questionsUntested} | ${r.fieldsExact} / ${r.fieldsPartialOnly} / ${r.fieldsUnchecked} | ${r.keyBlock ? r.keyBlock + ': ' + (r.keyAsserted ? 'yes' : '**no**') : '-'} | ${r.contexts}${r.contextsAsserted ? '(y)' : r.contexts ? '(**n**)' : ''} / ${r.constantTextItems} / ${r.sectionInstructionItems}${r.sectionInstructionItems ? (r.sectionInstructionAsserted ? '(y)' : '(**n**)') : ''} / ${r.needsImageItems}${r.needsImageItems ? (r.needsImageAsserted ? '(y)' : '(**n**)') : ''} | ${Object.entries(c).map(([k, v]) => k + ':' + v).join(' ') || 'clean'} | ${r.untested.join(',') || '-'}${r.partialOnly.length ? ' ; partly unchecked: ' + r.partialOnly.join(' ') : ''} |`);
}
lines.push(`| **TOTAL** | | | **${T.q}** | **${T.u}** | **${T.e} / ${T.p} / ${T.n}** of ${T.f} | | | | |`);
const realRows = cov.filter(r => real.has(r.origin));
const R = realRows.reduce((s, r) => ({ q: s.q + r.items, u: s.u + r.questionsUntested, f: s.f + r.fieldsTotal, n: s.n + r.fieldsUnchecked }), { q: 0, u: 0, f: 0, n: 0 });
lines.push('', `Non-synthetic fixtures only (bank, anomaly, user_sample, doc; ${realRows.length} fixtures): ${R.q} parsed questions, ${R.u} with no assertion; ${R.n} of ${R.f} fields unchecked.`);
console.log(lines.join('\n'));
