// Per-fixture coverage: which parsed questions/fields an expected spec actually asserts.
// Usage: node coverage.js <snapshot-root> <out-json>
'use strict';
const fs = require('fs'), path = require('path');
const SNAP = path.resolve(process.argv[2]), OUT = process.argv[3];
const core = require(path.join(SNAP, 'src/parser/core.js'));
const rows = [];
for (const f of fs.readdirSync(path.join(SNAP, 'fixtures/expected')).sort()) {
  const id = f.replace(/\.json$/, '');
  const spec = JSON.parse(fs.readFileSync(path.join(SNAP, 'fixtures/expected', f), 'utf8'));
  const inp = spec.input_file ? path.join(SNAP, spec.input_file) : path.join(SNAP, 'fixtures/inputs', id + '.txt');
  const text = fs.readFileSync(inp, 'utf8');
  const e = spec.expected || {};
  let items, r = null;
  if (spec.kind === 'question') items = core.applyStimulusFlags([core.parseQuestion({ num: spec.parse_num == null ? null : spec.parse_num, text })]);
  else if (spec.kind === 'questions') { r = core.parsePaste(text); items = r.items; }
  else items = [];
  const eqs = spec.kind === 'question' ? [Object.assign({ index: 0 }, e)] : (e.questions || []);
  const find = (q, pos) => q.num !== undefined ? items.findIndex(it => it.num === q.num || String(it.num) === String(q.num))
    : q.index !== undefined ? q.index : pos;
  const per = items.map(() => ({ exact: new Set(), partial: new Set() }));
  eqs.forEach((q, pos) => {
    const i = find(q, pos); if (i < 0 || !per[i]) return;
    for (const L of 'abcdef') if (q[L] !== undefined) per[i].exact.add(L);
    if (q.question !== undefined) per[i].exact.add('question');
    if (q.question_contains) per[i].partial.add('question');
    if (q.flags !== undefined && q.flags !== null) per[i].exact.add('flags');
    if (q.needs_image !== undefined) per[i].exact.add('needs_image');
  });
  (e.questions_with_e || []).forEach(n => { const i = items.findIndex(it => it.num === n); if (i >= 0) per[i].partial.add('e'); });
  const keyChecked = e.key !== undefined && spec.kind === 'questions';
  const fieldsPresent = it => ['question', ...'abcdef'.split('').filter(L => it[L])];
  let totalFields = 0, exactFields = 0, partialFields = 0;
  const untested = [], partialOnly = [];
  items.forEach((it, i) => {
    const fp = fieldsPresent(it);
    const ex = fp.filter(x => per[i].exact.has(x));
    const pa = fp.filter(x => !per[i].exact.has(x) && per[i].partial.has(x));
    const none = fp.filter(x => !per[i].exact.has(x) && !per[i].partial.has(x));
    totalFields += fp.length; exactFields += ex.length; partialFields += pa.length;
    const lab = it.num == null ? `[${i}]` : it.num;
    if (!ex.length && !pa.length) untested.push(lab); else if (none.length) partialOnly.push(`${lab}:${none.join('')}`);
  });
  const keyLen = r && r.key ? Object.keys(r.key).length : 0;
  rows.push({
    id, kind: spec.kind, origin: spec.input_origin, items: items.length,
    questionsAsserted: items.length - untested.length, questionsUntested: untested.length,
    fieldsTotal: totalFields, fieldsExact: exactFields, fieldsPartialOnly: partialFields, fieldsUnchecked: totalFields - exactFields - partialFields,
    nums: e.nums !== undefined, queue_count: e.queue_count !== undefined, keyBlock: keyLen, keyAsserted: keyChecked,
    contexts: (r && r.contexts.length) || 0, contextsAsserted: Array.isArray(e.contexts) ? e.contexts.length : 0,
    constantTextItems: items.filter(it => it.constantText).length,
    sectionInstructionItems: items.filter(it => it.sectionInstruction).length,
    sectionInstructionAsserted: eqs.filter(q => q.section_instruction !== undefined || q.section_instruction_contains).length,
    needsImageItems: items.filter(it => it.needsImage).length, needsImageAsserted: e.needs_image !== undefined || eqs.some(q => q.needs_image !== undefined),
    regions: r ? r.regions.length : 0, regionsAsserted: Array.isArray(e.regions),
    blanketFlags: [...(e.required_flags || []).map(x => '+' + x), ...(e.forbidden_flags || []).map(x => '-' + x)],
    untested, partialOnly
  });
}
fs.writeFileSync(OUT, JSON.stringify(rows, null, 1));
const T = rows.reduce((a, r) => (['items', 'questionsUntested', 'fieldsTotal', 'fieldsExact', 'fieldsPartialOnly', 'fieldsUnchecked'].forEach(k => a[k] = (a[k] || 0) + r[k]), a), {});
console.log('TOTAL', JSON.stringify(T));
for (const r of rows) console.log([r.id, r.kind, r.items, r.questionsUntested, `${r.fieldsExact}/${r.fieldsPartialOnly}/${r.fieldsUnchecked}`, r.keyBlock ? `key${r.keyBlock}:${r.keyAsserted ? 'Y' : 'N'}` : '-', r.untested.join(',')].join('\t'));
