#!/usr/bin/env node
// Mutation test: apply one exact-string mutation to a fresh copy of the snapshot, run the
// behavioural suites, and record which mutations survive (every suite still exits 0).
// Usage: node mutate.js <snapshot-root> <work-dir> <out-json>
'use strict';
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');
const SNAP = path.resolve(process.argv[2]), WORK = path.resolve(process.argv[3]), OUT = process.argv[4];
const { M } = require(process.argv[5] ? require('path').resolve(process.argv[5]) : './mutations-list.js');
const SUITES = [['runner', 'tests/runner.js'], ['unit', 'tests/unit.js'], ['ocr-helper', 'tests/ocr-helper.js'], ['single-source', 'tests/single-source.js']];
const COPY = ['src', 'tests', 'fixtures', 'archive/live-sources', 'ocr_helper.js', 'deployed', 'tools'];
function fresh() {
  fs.rmSync(WORK, { recursive: true, force: true });
  for (const p of COPY) if (fs.existsSync(path.join(SNAP, p))) fs.cpSync(path.join(SNAP, p), path.join(WORK, p), { recursive: true });
}
const results = [];
for (const [id, file, rule, find, repl] of M) {
  fresh();
  const fp = path.join(WORK, file);
  const src = fs.readFileSync(fp, 'utf8');
  const n = src.split(find).length - 1;
  if (n !== 1) { results.push({ id, rule, error: `find string occurs ${n} times` }); console.log(id, 'SKIP', n); continue; }
  fs.writeFileSync(fp, src.replace(find, repl));
  const exits = {}, firstFail = {};
  for (const [name, t] of SUITES) {
    const r = spawnSync(process.execPath, [path.join(WORK, t)], { cwd: path.dirname(WORK), encoding: 'utf8', timeout: 300000 });
    exits[name] = r.status;
    if (r.status !== 0) firstFail[name] = ((r.stdout || '') + (r.stderr || '')).split('\n').filter(l => /FAIL|Error|assert/i.test(l)).slice(0, 3).join(' | ').slice(0, 300);
  }
  const behavioural = ['runner', 'unit', 'ocr-helper'].filter(s => exits[s] !== 0);
  results.push({ id, file, rule, exits, killedBy: behavioural, survived: behavioural.length === 0, firstFail });
  console.log(id, behavioural.length ? 'KILLED by ' + behavioural.join(',') : 'SURVIVED', JSON.stringify(exits), rule);
}
fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
fs.rmSync(WORK, { recursive: true, force: true });
