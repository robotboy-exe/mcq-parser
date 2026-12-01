#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const text = require('../src/owner-tool/render.js');

const vectors = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'fixtures', 'render-markup.json'), 'utf8')
);
if (vectors.schema_version !== 1 || !Array.isArray(vectors.cases)) {
  throw new Error('render-markup fixture must be schema_version 1 with cases');
}

let passed = 0;

function test(name, fn) {
  fn();
  passed += 1;
  console.log('[PASS] ' + name);
}

for (const vector of vectors.cases) {
  test('format: ' + vector.name, () => {
    assert.strictEqual(text.format(vector.input), vector.format);
  });
  test('strip: ' + vector.name, () => {
    assert.strictEqual(text.strip(vector.input), vector.strip);
  });
}

test('segments keeps the underline-only view for callers', () => {
  assert.deepStrictEqual(text.segments('<u>one <u>two</u>'), [{ text: 'one <u>two', underline: true }]);
  assert.deepStrictEqual(text.segments('<frac>3/7</frac>'), [{ text: '3/7', underline: false }]);
});

test('render builds real elements without parsing stored text as HTML', () => {
  function node(tagName) {
    return {
      tagName: String(tagName).toUpperCase(),
      ownerDocument: document,
      className: '',
      textContent: '',
      children: [],
      attributes: {},
      appendChild(child) {
        child.parentNode = this;
        this.children.push(child);
        return child;
      },
      setAttribute(name, value) {
        this.attributes[name] = String(value);
      }
    };
  }

  const document = {
    createElement: (tagName) => node(tagName),
    createTextNode: (value) => ({ text: String(value), children: [] })
  };

  const host = node('div');
  text.render(host, 'x<sup>2</sup> <frac>3/7</frac> <sqrt>y</sqrt> <matrix>a|b|c|d</matrix> <script>');

  assert.strictEqual(host.children[0].text, 'x');
  assert.strictEqual(host.children[1].tagName, 'SUP');
  assert.strictEqual(host.children[1].children[0].text, '2');

  const fraction = host.children[3];
  assert.strictEqual(fraction.className, 'cbt-frac');
  assert.deepStrictEqual(fraction.children.map((child) => child.className), ['cbt-frac-num', 'cbt-frac-den']);
  assert.strictEqual(fraction.children[1].children[0].text, '7');

  const root = host.children[5];
  assert.strictEqual(root.className, 'cbt-sqrt');
  assert.strictEqual(root.children[0].textContent, '√');
  assert.strictEqual(root.children[0].attributes['aria-hidden'], 'true');

  const matrix = host.children[7];
  assert.strictEqual(matrix.className, 'cbt-matrix');
  assert.strictEqual(matrix.children[1].className, 'cbt-matrix-grid');
  assert.strictEqual(matrix.children[1].children.length, 4);
  assert.deepStrictEqual(matrix.children[1].children.map((cell) => cell.children[0].text), ['a', 'b', 'c', 'd']);

  const trailing = host.children[host.children.length - 1];
  assert.strictEqual(trailing.text, ' <script>');
  assert.strictEqual(
    host.children.some((child) => child.tagName === 'SCRIPT'),
    false,
    'stored tags must stay text'
  );
});

test('renderer source keeps its escape-first boundary', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'owner-tool', 'render.js'), 'utf8');
  assert.strictEqual(/innerHTML|outerHTML|insertAdjacentHTML/.test(source), false);
  assert.strictEqual(source.includes('cbt-frac-num'), true);
  assert.strictEqual(source.includes('cbt-sqrt-body'), true);
  assert.strictEqual(source.includes('cbt-matrix-grid'), true);
});

test('LF03 BLOCK-2: cbt.php option and result paths render all six markers and preserve shape CSS over .option span', () => {
  const SIX_MARKER_OPTION = '<u>basis</u> <frac>12345/7</frac> <sqrt>2x+1</sqrt> <matrix>1|2|3|4</matrix> x<sup>2</sup> y<sub>i</sub>';

  function makeNode(tagName) {
    return {
      tagName: String(tagName).toUpperCase(),
      ownerDocument: dom,
      parentNode: null,
      className: '',
      textContent: '',
      children: [],
      attributes: {},
      appendChild(child) {
        child.parentNode = this;
        this.children.push(child);
        return child;
      },
      setAttribute(name, value) {
        this.attributes[name] = String(value);
      }
    };
  }

  const dom = {
    createElement: (tagName) => makeNode(tagName),
    createTextNode: (value) => ({ text: String(value), children: [], parentNode: null })
  };

  function walk(node, predicate, out = []) {
    if (!node) return out;
    if (predicate(node)) out.push(node);
    for (const child of node.children || []) walk(child, predicate, out);
    return out;
  }

  function hasClass(node, name) {
    return Boolean(node && node.className && node.className.split(/\s+/).includes(name));
  }

  function assertSixMarkersRendered(container) {
    assert.strictEqual(walk(container, (n) => n.tagName === 'U').length, 1);
    assert.strictEqual(walk(container, (n) => n.tagName === 'SUP').length, 1);
    assert.strictEqual(walk(container, (n) => n.tagName === 'SUB').length, 1);
    const fracs = walk(container, (n) => hasClass(n, 'cbt-frac'));
    assert.strictEqual(fracs.length, 1);
    assert.deepStrictEqual(fracs[0].children.map((c) => c.className), ['cbt-frac-num', 'cbt-frac-den']);
    const sqrts = walk(container, (n) => hasClass(n, 'cbt-sqrt'));
    assert.strictEqual(sqrts.length, 1);
    assert.deepStrictEqual(sqrts[0].children.map((c) => c.className), ['cbt-sqrt-sign', 'cbt-sqrt-body']);
    const matrices = walk(container, (n) => hasClass(n, 'cbt-matrix'));
    assert.strictEqual(matrices.length, 1);
    assert.strictEqual(matrices[0].children[1].children.length, 4);
  }

  // Build real DOM contexts mirroring deployed/cbt.php (.option > span > .option-text and #resultDetails td).
  const optionLabel = makeNode('label');
  optionLabel.className = 'option';
  const optionDirectSpan = optionLabel.appendChild(makeNode('span'));
  const optionPrefix = optionDirectSpan.appendChild(makeNode('strong'));
  optionPrefix.appendChild(dom.createTextNode('A.'));
  const optionTextSpan = optionDirectSpan.appendChild(makeNode('span'));
  optionTextSpan.className = 'option-text';
  text.render(optionTextSpan, SIX_MARKER_OPTION);
  assertSixMarkersRendered(optionTextSpan);

  const resultDetails = makeNode('tbody');
  resultDetails.id = 'resultDetails';
  const resultRow = resultDetails.appendChild(makeNode('tr'));
  const resultCell = resultRow.appendChild(makeNode('td'));
  text.render(resultCell, 'A. ' + SIX_MARKER_OPTION);
  assert.strictEqual(resultCell.children[0].text, 'A. ');
  assertSixMarkersRendered(resultCell);

  // Verify production wiring in deployed/cbt.php and shared CSS parity across all three surfaces.
  const cbtPhp = fs.readFileSync(path.join(__dirname, '..', 'deployed', 'cbt.php'), 'utf8');
  const detailsPhp = fs.readFileSync(path.join(__dirname, '..', 'deployed', 'answer_details.php'), 'utf8');
  const previewCss = fs.readFileSync(path.join(__dirname, '..', 'src', 'question-preview.css'), 'utf8');
  assert.ok(/<label class="option[\s\S]*<span><strong>[\s\S]*<span class="option-text"/.test(cbtPhp));
  assert.ok(cbtPhp.includes("renderQuestionText(element, q.options[index])"));
  assert.ok(cbtPhp.includes('<tbody id="resultDetails"></tbody>'));
  assert.ok(cbtPhp.includes('renderQuestionText(cell, value)'));

  function extractStyle(source) {
    const m = source.match(/<style>([\s\S]*?)<\/style>/i);
    return m ? m[1] : source;
  }

  function stripAtBlocks(css) {
    let out = '';
    let i = 0;
    const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
    while (i < clean.length) {
      if (clean[i] === '@') {
        const brace = clean.indexOf('{', i);
        if (brace === -1) break;
        let depth = 1;
        let j = brace + 1;
        while (j < clean.length && depth > 0) {
          if (clean[j] === '{') depth += 1;
          else if (clean[j] === '}') depth -= 1;
          j += 1;
        }
        i = j;
        continue;
      }
      out += clean[i];
      i += 1;
    }
    return out;
  }

  function parseRules(cssText) {
    const rules = [];
    const top = stripAtBlocks(cssText);
    const pattern = /([^{}]+)\{([^{}]*)\}/g;
    let m;
    while ((m = pattern.exec(top))) {
      const decls = {};
      for (const item of m[2].split(';')) {
        const trimmed = item.trim();
        if (!trimmed) continue;
        const colon = trimmed.indexOf(':');
        if (colon === -1) continue;
        decls[trimmed.slice(0, colon).trim().toLowerCase()] = trimmed.slice(colon + 1).trim().toLowerCase().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',');
      }
      for (const sel of m[1].split(',')) {
        const selector = sel.trim().replace(/\s*>\s*/g, ' > ').replace(/\s+/g, ' ');
        if (selector) rules.push({ selector, decls, order: rules.length });
      }
    }
    return rules;
  }

  function matchesSimple(el, part) {
    if (!el || !el.tagName) return false;
    if (part.startsWith('.')) return hasClass(el, part.slice(1));
    if (part.startsWith('#')) return el.id === part.slice(1);
    return el.tagName.toLowerCase() === part.toLowerCase();
  }

  function specificity(selector) {
    const tokens = selector.split(/\s+/).filter((t) => t !== '>');
    let id = 0;
    let cls = 0;
    let tag = 0;
    for (const token of tokens) {
      if (token.startsWith('#')) id += 1;
      else if (token.startsWith('.')) cls += 1;
      else tag += 1;
    }
    return id * 10000 + cls * 100 + tag;
  }

  function matchesSelector(el, selector) {
    const parts = selector.split(/\s+/);
    if (!parts.length || !matchesSimple(el, parts[parts.length - 1])) return false;
    let cur = el;
    let idx = parts.length - 2;
    while (idx >= 0) {
      if (parts[idx] === '>') {
        idx -= 1;
        cur = cur.parentNode;
        if (!matchesSimple(cur, parts[idx])) return false;
        idx -= 1;
      } else {
        cur = cur.parentNode;
        while (cur && !matchesSimple(cur, parts[idx])) cur = cur.parentNode;
        if (!cur) return false;
        idx -= 1;
      }
    }
    return true;
  }

  function computedLineHeight(rules, el) {
    for (let cur = el; cur; cur = cur.parentNode) {
      const hits = rules
        .filter((r) => Object.hasOwn(r.decls, 'line-height') && matchesSelector(cur, r.selector))
        .sort((a, b) => (specificity(b.selector) - specificity(a.selector)) || (b.order - a.order));
      if (hits.length) return hits[0].decls['line-height'];
    }
    return null;
  }

  function assertOptionAndResultShapes(cssText) {
    const rules = parseRules(cssText);
    assert.strictEqual(computedLineHeight(rules, optionDirectSpan), '1.45', '.option > span must keep 1.45');
    for (const [containerName, container] of [['option', optionTextSpan], ['resultDetails', resultCell]]) {
      const frac = walk(container, (n) => hasClass(n, 'cbt-frac'))[0];
      const fracDen = walk(container, (n) => hasClass(n, 'cbt-frac-den'))[0];
      const sqrtSign = walk(container, (n) => hasClass(n, 'cbt-sqrt-sign'))[0];
      const sqrtBody = walk(container, (n) => hasClass(n, 'cbt-sqrt-body'))[0];
      const bracket = walk(container, (n) => hasClass(n, 'cbt-matrix-bracket'))[0];
      assert.strictEqual(computedLineHeight(rules, frac), '1.05', containerName + ' .cbt-frac line-height');
      assert.strictEqual(computedLineHeight(rules, fracDen), '1.05', containerName + ' .cbt-frac-den line-height');
      assert.strictEqual(computedLineHeight(rules, sqrtSign), '1.05', containerName + ' .cbt-sqrt-sign line-height');
      assert.strictEqual(computedLineHeight(rules, sqrtBody), '1.2', containerName + ' .cbt-sqrt-body line-height');
      assert.strictEqual(computedLineHeight(rules, bracket), '.9', containerName + ' .cbt-matrix-bracket line-height');
    }
  }

  const cbtCss = extractStyle(cbtPhp);
  assertOptionAndResultShapes(cbtCss);

  // Failing control: restoring the old broad `.option span` selector overrides math shape line-heights to 1.45.
  const oldBroadCss = cbtCss.replace('.option > span { line-height: 1.45; }', '.option span { line-height: 1.45; }');
  assert.notStrictEqual(oldBroadCss, cbtCss);
  assert.throws(() => assertOptionAndResultShapes(oldBroadCss), /line-height/);

  // Parity check across all three rendering surfaces for the shared math shape selectors.
  const SHARED_SHAPE_SELECTORS = [
    '.cbt-frac', '.cbt-frac-num', '.cbt-frac-den', '.cbt-frac-single',
    '.cbt-sqrt', '.cbt-sqrt-sign', '.cbt-sqrt-body',
    '.cbt-matrix', '.cbt-matrix-bracket', '.cbt-matrix-grid', '.cbt-matrix-cell', '.cbt-matrix-single'
  ];
  function selectorMap(cssText) {
    const map = {};
    for (const rule of parseRules(cssText)) {
      if (SHARED_SHAPE_SELECTORS.includes(rule.selector)) {
        map[rule.selector] = Object.assign(map[rule.selector] || {}, rule.decls);
      }
    }
    return map;
  }
  const cbtShapes = selectorMap(cbtCss);
  const detailsShapes = selectorMap(extractStyle(detailsPhp));
  const previewShapes = selectorMap(previewCss);
  for (const sel of SHARED_SHAPE_SELECTORS) {
    assert.ok(cbtShapes[sel], 'cbt.php missing ' + sel);
    assert.deepStrictEqual(cbtShapes[sel], previewShapes[sel], 'cbt.php vs question-preview.css mismatch for ' + sel);
    assert.deepStrictEqual(detailsShapes[sel], previewShapes[sel], 'answer_details.php vs question-preview.css mismatch for ' + sel);
  }
});

console.log('PASS: ' + passed + ' render-markup checks');
