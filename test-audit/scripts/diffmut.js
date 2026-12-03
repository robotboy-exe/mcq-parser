#!/usr/bin/env node
// For surviving mutations: which fixtures' parser output (parsePaste / parseQuestion) changes.
// Usage: node diffmut.js <snapshot-root> <work-dir> <id> [<id> ...]
'use strict';
const fs = require('fs'), path = require('path');
const SNAP = path.resolve(process.argv[2]), WORK = path.resolve(process.argv[3]);
const { M } = require(process.env.MUTATIONS ? require('path').resolve(process.env.MUTATIONS) : './mutations-list.js');
function inputs(root) {
  const list = [];
  for (const f of fs.readdirSync(path.join(root, 'fixtures/expected')).sort()) {
    const spec = JSON.parse(fs.readFileSync(path.join(root, 'fixtures/expected', f), 'utf8'));
    const id = f.replace(/\.json$/, '');
    list.push({ id, spec, text: fs.readFileSync(spec.input_file ? path.join(root, spec.input_file) : path.join(root, 'fixtures/inputs', id + '.txt'), 'utf8') });
  }
  for (const f of fs.readdirSync(path.join(root, 'tests/fixtures')).filter(x => x.endsWith('.txt')))
    list.push({ id: 'tests/fixtures/' + f, spec: { kind: 'questions' }, text: fs.readFileSync(path.join(root, 'tests/fixtures', f), 'utf8') });
  return list;
}
function outputs(root) {
  const core = require(path.join(root, 'src/parser/core.js'));
  const out = {};
  for (const x of inputs(root)) {
    const paste = core.parsePaste(x.text);
    const one = x.spec.kind === 'question' ? core.applyStimulusFlags([core.parseQuestion({ num: x.spec.parse_num == null ? null : x.spec.parse_num, text: x.text })]) : null;
    out[x.id] = JSON.stringify({ items: paste.items, key: paste.key, contexts: paste.contexts, one });
  }
  return out;
}
const base = outputs(SNAP);
for (const id of process.argv.slice(4)) {
  const [, file, rule, find, repl] = M.find(m => m[0] === id);
  const dir = path.join(WORK, id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.cpSync(path.join(SNAP, 'src'), path.join(dir, 'src'), { recursive: true });
  fs.cpSync(path.join(SNAP, 'fixtures'), path.join(dir, 'fixtures'), { recursive: true });
  fs.cpSync(path.join(SNAP, 'tests/fixtures'), path.join(dir, 'tests/fixtures'), { recursive: true });
  const fp = path.join(dir, file);
  fs.writeFileSync(fp, fs.readFileSync(fp, 'utf8').replace(find, repl));
  const mut = outputs(dir);
  const changed = Object.keys(base).filter(k => base[k] !== mut[k]);
  console.log(`${id}\t${rule}\tchanged fixtures: ${changed.length ? changed.join(', ') : 'NONE'}`);
  for (const k of changed.slice(0, 3)) {
    const b = JSON.parse(base[k]), m = JSON.parse(mut[k]);
    const items = (m.one || m.items), bitems = (b.one || b.items);
    for (let i = 0; i < Math.max(items.length, bitems.length); i++) {
      if (JSON.stringify(items[i]) !== JSON.stringify(bitems[i])) {
        const bi = bitems[i] || {}, mi = items[i] || {};
        const diffs = Object.keys({ ...bi, ...mi }).filter(f => JSON.stringify(bi[f]) !== JSON.stringify(mi[f])).map(f => `${f}: ${JSON.stringify(bi[f]).slice(0, 90)} -> ${JSON.stringify(mi[f]).slice(0, 90)}`);
        console.log(`   ${k} Q${bi.num ?? mi.num}: ${diffs.join(' ; ')}`);
      }
    }
    if (JSON.stringify(b.key) !== JSON.stringify(m.key)) console.log(`   ${k} key: ${JSON.stringify(b.key).slice(0, 120)} -> ${JSON.stringify(m.key).slice(0, 120)}`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
}
