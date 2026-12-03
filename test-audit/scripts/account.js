#!/usr/bin/env node
// Line accounting: every non-blank input line must land in exactly one output place.
// Usage: node account.js <snapshot-root> <out-json> [fixture-id ...]
// Aligns each output field's word tokens back onto the input token stream, then reports
// per input line: LOST (content tokens in no field), DUP (tokens in 2+ question/option fields
// or in a question/option field and a passage/instruction field), GLUE (an option field that
// spans a blank line or swallows a numbered/label/key line), SPLIT (one physical line split
// across two question/option fields with no label between), and fields whose text is not found.
'use strict';
const fs = require('fs'), path = require('path');
const SNAP = path.resolve(process.argv[2]);
const OUT = process.argv[3];
const only = process.argv.slice(4);
const core = require(path.join(SNAP, 'src/parser/core.js'));

const norm = s => String(s || '').normalize('NFKC').toLowerCase()
  .replace(/[‘’“”]/g, "'").replace(/<\/?(u|frac|sup|sub|sqrt|matrix)>/g, ' ');
const toks = s => norm(s).split(/[^a-z0-9]+/).filter(Boolean);
const isStructTok = t => /^\d+$/.test(t) || /^[a-f]$/.test(t) || /^(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/.test(t);

function inputTokens(lines) {
  const T = [];
  lines.forEach((line, li) => toks(line).forEach(t => T.push({ t, line: li })));
  return T;
}

// Greedy alignment of field tokens F starting at input index i.
function alignAt(T, F, i, claimed) {
  let j = i, k = 0, matched = 0, miss = 0, claimedHits = 0;
  const hit = [];
  while (k < F.length && j < T.length) {
    if (T[j].t === F[k]) { hit.push(j); if (claimed[j]) claimedHits++; matched++; j++; k++; miss = 0; continue; }
    let skip = -1;
    for (let d = 1; d <= 3 && j + d < T.length; d++) if (T[j + d].t === F[k]) { skip = d; break; }
    if (skip > 0) { j += skip; continue; }
    let fskip = -1;
    for (let d = 1; d <= 2 && k + d < F.length; d++) if (T[j].t === F[k + d]) { fskip = d; break; }
    if (fskip > 0) { k += fskip; continue; }
    j++; k++; miss++;
    if (miss > 3) break;
  }
  return { score: matched / F.length, hit, claimedHits };
}

function place(T, F, claimed, cursor) {
  if (!F.length) return null;
  const firsts = new Set(F.slice(0, 3));
  let best = null;
  for (let i = 0; i < T.length; i++) {
    if (!firsts.has(T[i].t)) continue;
    const r = alignAt(T, F, i, claimed);
    const need = F.length <= 3 ? 1 : 0.85;
    if (r.score + 1e-9 < need) continue;
    const start = r.hit[0];
    const fresh = r.hit.length - r.claimedHits;
    // Rank: unclaimed first, then score, then at/after cursor, then nearest to cursor.
    const key = [fresh === r.hit.length ? 1 : 0, Math.round(r.score * 100), start >= cursor ? 1 : 0, -Math.abs(start - cursor)];
    if (!best || cmp(key, best.key) > 0) best = { key, ...r };
  }
  return best;
}
const cmp = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };

function fieldsOf(r) {
  const pre = [], item = [];
  const seen = new Map();
  const addPre = (label, kind, text) => {
    const n = toks(text).join(' ');
    if (!n) return;
    // Same text in a visible field (constantText/context) makes the earlier copy visible too.
    if (seen.has(n)) { if (kind === 'passage') { seen.get(n).kind = 'passage'; seen.get(n).label += ' = ' + label; } return; }
    const f = { label, kind, text }; seen.set(n, f); pre.push(f);
  };
  if (r.sections && r.sections.answers) addPre('answers-section', 'key', r.sections.answers);
  (r.contexts || []).forEach(c => { addPre(`context ${c.id} title`, 'passage', c.title); addPre(`context ${c.id} text`, 'passage', c.text); });
  (r.regions || []).forEach((g, i) => addPre(`region[${i}] ${g.kind}`, 'instruction', g.text));
  r.items.forEach(it => {
    if (it.sectionInstruction) addPre(`Q${it.num} sectionInstruction`, 'instruction', it.sectionInstruction);
    if (it.constantText) addPre(`Q${it.num} constantText`, 'passage', it.constantText);
    (it.stimuli || []).forEach((s, i) => addPre(`Q${it.num} stimulus[${i}]`, 'stimulus', s.text));
  });
  r.items.forEach((it, idx) => {
    const q = `Q${it.num == null ? '[' + idx + ']' : it.num}`;
    item.push({ label: `${q}.question`, kind: 'question', text: it.question, idx });
    for (const L of 'abcdef') if (it[L]) item.push({ label: `${q}.${L}`, kind: 'option', text: it[L], idx });
  });
  return { pre, item };
}

function account(id, text, kind, parseNum) {
  const pasteCount = core.parsePaste(text).items.length;
  const r = kind === 'question'
    ? { items: core.applyStimulusFlags([core.parseQuestion({ num: parseNum == null ? null : parseNum, text })]), regions: [], contexts: [], sections: {}, header: {} }
    : core.parsePaste(text);
  const headerToks = new Set(toks((core.parsePaste(text).header || {}).header));
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  const T = inputTokens(lines);
  const claimed = new Array(T.length).fill(null).map(() => []);
  const { pre, item } = fieldsOf(r);
  const notFound = [];
  const spans = [];
  const doPlace = (f, cursor) => {
    const F = toks(f.text);
    if (!F.length) return cursor;
    const p = place(T, F, claimed.map(c => c.length > 0), cursor);
    if (!p) { notFound.push({ field: f.label, text: f.text }); return cursor; }
    p.hit.forEach(j => claimed[j].push(f));
    spans.push({ f, hit: p.hit, score: p.score });
    return p.hit[p.hit.length - 1] + 1;
  };
  pre.forEach(f => doPlace(f, 0));
  let cursor = 0;
  item.forEach(f => { cursor = doPlace(f, cursor); });

  const lineInfo = lines.map((raw, li) => ({ li: li + 1, raw, toks: [] }));
  T.forEach((tk, j) => lineInfo[tk.line].toks.push({ t: tk.t, fields: claimed[j] }));

  const findings = [];
  for (const L of lineInfo) {
    if (!L.raw.trim()) continue;
    const content = L.toks.filter(x => !x.fields.length && !isStructTok(x.t));
    const firstItemLine = Math.min(...spans.filter(s => s.f.kind === 'question' || s.f.kind === 'option').map(s => T[s.hit[0]].line + 1));
    if (content.length && L.li < firstItemLine && content.every(x => headerToks.has(x.t))) {
      findings.push({ type: 'HEADER-ONLY', line: L.li, text: L.raw.trim() });
    } else if (content.length) {
      const all = L.toks.filter(x => !isStructTok(x.t)).length;
      findings.push({ type: content.length === all ? 'LOST-LINE' : 'LOST-PART', line: L.li, text: L.raw.trim(), lostTokens: content.map(x => x.t).join(' ') });
    }
    const vis = L.toks.filter(x => x.fields.some(f => ['question', 'option', 'passage', 'key'].includes(f.kind)));
    const inv = L.toks.filter(x => x.fields.length && !isStructTok(x.t));
    if (!vis.length && inv.length) findings.push({ type: 'INVISIBLE', line: L.li, text: L.raw.trim(), only: [...new Set(inv.flatMap(x => x.fields.map(f => f.label)))].slice(0, 3) });
    const dupTok = L.toks.filter(x => {
      const qo = new Set(x.fields.filter(f => f.kind === 'question' || f.kind === 'option').map(f => f.label));
      const other = x.fields.some(f => f.kind !== 'question' && f.kind !== 'option' && f.kind !== 'key');
      return qo.size > 1 || (qo.size >= 1 && other);
    });
    if (dupTok.length) {
      const where = [...new Set(dupTok.flatMap(x => x.fields.map(f => f.label)))];
      findings.push({ type: 'DUP', line: L.li, text: L.raw.trim(), tokens: dupTok.map(x => x.t).join(' '), fields: where });
    }
    // SPLIT: consecutive tokens owned by different question/option fields with no structural token between.
    let prev = null, between = [];
    for (const x of L.toks) {
      const own = x.fields.find(f => f.kind === 'question' || f.kind === 'option');
      if (!own) { between.push(x.t); continue; }
      if (prev && own.label !== prev.label && !between.some(isStructTok) && own.idx === prev.idx) {
        findings.push({ type: 'SPLIT', line: L.li, text: L.raw.trim(), from: prev.label, to: own.label });
      } else if (prev && own.label !== prev.label && own.idx !== prev.idx && !between.some(isStructTok)) {
        findings.push({ type: 'SPLIT-ACROSS-QUESTIONS', line: L.li, text: L.raw.trim(), from: prev.label, to: own.label });
      }
      prev = own; between = [];
    }
  }
  // GLUE: per question/option field, which lines it spans.
  const QNUM = /^\s*\(?\d{1,3}\s*[.):]/, LABEL = /^\s*\(?\s*[A-Fa-f]\s*[.)]/, KEYISH = /^\s*(\*\*)?\s*(answers?|ans\b|key\b|explanation|reason|solution)/i;
  for (const s of spans) {
    if (s.f.kind !== 'question' && s.f.kind !== 'option') continue;
    const ls = [...new Set(s.hit.map(j => T[j].line))].sort((a, b) => a - b);
    if (ls.length < 2 && !(ls.length === 1 && KEYISH.test(lines[ls[0]]))) continue;
    const reasons = [];
    for (let i = 1; i < ls.length; i++) {
      const gapBlank = lines.slice(ls[i - 1] + 1, ls[i]).some(x => !x.trim());
      const ln = lines[ls[i]];
      if (s.f.kind === 'option' && gapBlank) reasons.push(`crosses blank line into L${ls[i] + 1}`);
      if (s.f.kind === 'option' && QNUM.test(ln)) reasons.push(`swallows numbered line L${ls[i] + 1}`);
      if (s.f.kind === 'option' && LABEL.test(ln)) reasons.push(`swallows option-label line L${ls[i] + 1}`);
      if (s.f.kind === 'question' && gapBlank) reasons.push(`stem crosses blank line into L${ls[i] + 1} (review)`);
    }
    ls.forEach(l => { if (KEYISH.test(lines[l])) reasons.push(`contains key/explanation-like line L${l + 1}`); });
    if (reasons.length) findings.push({ type: s.f.kind === 'option' ? 'GLUE' : 'STEM-SPAN', field: s.f.label, lines: ls.map(l => l + 1), value: s.f.text, reasons, inputLines: ls.map(l => `L${l + 1}: ${lines[l].trim()}`) });
  }
  notFound.forEach(n => findings.push({ type: 'FIELD-NOT-IN-INPUT', field: n.field, value: n.text }));
  return { id, kind, pasteItems: pasteCount, items: r.items.length, nonBlankLines: lines.filter(l => l.trim()).length, findings };
}

const results = [];
if (only[0] === '--files') {
  for (const file of only.slice(1)) results.push(account(path.basename(file), fs.readFileSync(file, 'utf8'), 'questions'));
} else for (const f of fs.readdirSync(path.join(SNAP, 'fixtures/expected')).sort()) {
  const id = f.replace(/\.json$/, '');
  if (only.length && !only.includes(id)) continue;
  const spec = JSON.parse(fs.readFileSync(path.join(SNAP, 'fixtures/expected', f), 'utf8'));
  const inp = spec.input_file ? path.join(SNAP, spec.input_file) : path.join(SNAP, 'fixtures/inputs', id + '.txt');
  results.push(account(id, fs.readFileSync(inp, 'utf8'), spec.kind, spec.parse_num));
}
fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
for (const r of results) {
  const c = {};
  r.findings.forEach(x => { c[x.type] = (c[x.type] || 0) + 1; });
  console.log(`${r.id}\t${r.kind}\tpaste=${r.pasteItems}\titems=${r.items}\tlines=${r.nonBlankLines}\t${JSON.stringify(c)}`);
}
