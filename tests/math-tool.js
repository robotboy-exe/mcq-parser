#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const tool = require('../src/math-tool.js');

let passed = 0;

function test(name, fn) {
  fn();
  passed += 1;
  console.log('[PASS] ' + name);
}

function makeElement(tagName, document) {
  const listeners = {};
  const element = {
    tagName: String(tagName).toUpperCase(),
    ownerDocument: document,
    parentNode: null,
    children: [],
    id: '',
    className: '',
    hidden: false,
    disabled: false,
    value: '',
    textContent: '',
    title: '',
    type: '',
    style: {},
    attributes: {},
    selectionStart: 0,
    selectionEnd: 0,
    selectionDirection: 'none',
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    },
    insertBefore(child, reference) {
      child.parentNode = this;
      const index = this.children.indexOf(reference);
      if (index === -1) this.children.push(child);
      else this.children.splice(index, 0, child);
      return child;
    },
    setAttribute(name, value) {
      this.attributes[name] = String(value);
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
    },
    addEventListener(type, listener) {
      (listeners[type] || (listeners[type] = [])).push(listener);
    },
    dispatchEvent(event) {
      (listeners[event.type] || []).forEach((listener) => listener(Object.assign({
        type: event.type,
        currentTarget: this,
        preventDefault() {}
      }, event)));
      return true;
    },
    dispatch(event) {
      this.dispatchEvent(typeof event === 'string' ? { type: event } : event);
    },
    focus() {
      this.ownerDocument.activeElement = this;
    },
    setSelectionRange(start, end, direction) {
      this.selectionStart = start;
      this.selectionEnd = end;
      this.selectionDirection = typeof direction === 'string' && direction ? direction : 'none';
    },
    setRangeText(text, start, end) {
      this.value = this.value.slice(0, start) + text + this.value.slice(end);
      const caret = start + text.length;
      this.selectionStart = caret;
      this.selectionEnd = caret;
      this.selectionDirection = 'none';
    }
  };
  Object.defineProperty(element, 'nextSibling', {
    get() {
      if (!this.parentNode) return null;
      const index = this.parentNode.children.indexOf(this);
      return this.parentNode.children[index + 1] || null;
    }
  });
  document.elements.push(element);
  return element;
}

function makeEnvironment(options = {}) {
  const document = {
    readyState: 'complete',
    elements: [],
    activeElement: null,
    createElement(tagName) {
      return makeElement(tagName, this);
    },
    getElementById(id) {
      return this.elements.find((element) => element.id === id) || null;
    },
    querySelector(selector) {
      if (selector === '[data-math-tool-mounted]') {
        return this.elements.find((element) => (
          Object.prototype.hasOwnProperty.call(element.attributes, 'data-math-tool-mounted')
        )) || null;
      }
      return null;
    }
  };

  const form = makeElement('form', document);
  if (options.constant) {
    const constantField = makeElement('div', document);
    constantField.className = 'admin-field';
    form.appendChild(constantField);
    const constantTextarea = makeElement('textarea', document);
    constantTextarea.id = 'constant_text';
    constantTextarea.form = form;
    constantTextarea.value = options.constantValue || '';
    constantField.appendChild(constantTextarea);
  }
  const field = makeElement('div', document);
  field.className = 'admin-field';
  form.appendChild(field);
  const textarea = makeElement('textarea', document);
  textarea.id = 'question_text';
  textarea.form = form;
  textarea.value = options.value || '';
  textarea.selectionStart = options.start || 0;
  textarea.selectionEnd = typeof options.end === 'number' ? options.end : (options.start || 0);
  field.appendChild(textarea);

  const optionInputs = {};
  if (options.withOptions) {
    for (const letter of ['a', 'b', 'c', 'd']) {
      const optField = makeElement('div', document);
      optField.className = 'admin-field';
      form.appendChild(optField);
      const optInput = makeElement('input', document);
      optInput.id = 'option_' + letter;
      optInput.type = 'text';
      optInput.form = form;
      optInput.maxLength = 500;
      optInput.setAttribute('maxlength', '500');
      optField.appendChild(optInput);
      optionInputs[letter] = optInput;
    }
  }

  if (options.preview) {
    const preview = makeElement('section', document);
    preview.id = 'owner_tool_preview_panel';
    field.appendChild(preview);
  }

  const save = makeElement('button', document);
  save.type = 'submit';
  save.textContent = 'Save Question';
  field.appendChild(save);

  const load = makeElement('button', document);
  load.id = 'ocr_load';
  load.type = 'button';
  load.textContent = 'Load questions';
  field.appendChild(load);

  const skip = makeElement('button', document);
  skip.id = 'ocr_skip';
  skip.type = 'button';
  skip.textContent = 'Skip this question';
  field.appendChild(skip);

  if (options.execCommand) {
    document.execCommand = options.execCommand;
  }

  const root = { document };
  if (options.textApi) {
    root.CBTText = options.textApi;
  }

  return { document, form, field, textarea, optionInputs, save, load, skip, root };
}

function findAll(element, predicate, found = []) {
  for (const child of element.children) {
    if (predicate(child)) found.push(child);
    findAll(child, predicate, found);
  }
  return found;
}

function byClass(element, className) {
  return findAll(element, (child) => String(child.className).split(' ').indexOf(className) !== -1);
}

function byLabel(element, label) {
  return findAll(element, (child) => child.getAttribute('aria-label') === label);
}

function panelFor(mounted, id) {
  return mounted.panels.children.find((panel) => panel.id === 'math_tool_panel_' + id);
}

test('inserts text at the caret and preserves surrounding text', () => {
  const result = tool.insertAtCaret('abc', 1, 1, '±');
  assert.strictEqual(result.value, 'a±bc');
  assert.strictEqual(result.caret, 2);
  assert.strictEqual(result.changed, true);
});

test('replaces a selected range', () => {
  const result = tool.insertAtCaret('abcd', 1, 3, 'x');
  assert.strictEqual(result.value, 'axd');
  assert.strictEqual(result.caret, 2);
});

test('clamps out-of-range and reversed selections', () => {
  assert.strictEqual(tool.insertAtCaret('abc', 99, 99, '√').value, 'abc√');
  assert.strictEqual(tool.insertAtCaret('abc', -5, -1, '√').value, '√abc');
  assert.strictEqual(tool.insertAtCaret('abc', 3, 1, '√').value, 'abc√');
});

test('counts UTF-8 bytes rather than characters', () => {
  assert.strictEqual(tool.utf8ByteLength('abc'), 3);
  assert.strictEqual(tool.utf8ByteLength('é'), 2);
  assert.strictEqual(tool.utf8ByteLength('x²'), 3);
  assert.strictEqual(tool.utf8ByteLength('±'), 2);
  assert.strictEqual(tool.utf8ByteLength('😀'), 4);
  assert.strictEqual(tool.utf8ByteLength('😀😀'), 8);
});

test('marks the exact neutral, amber, and red byte thresholds', () => {
  assert.strictEqual(tool.byteStatus(0), 'neutral');
  assert.strictEqual(tool.byteStatus(56999), 'neutral');
  assert.strictEqual(tool.byteStatus(57000), 'amber');
  assert.strictEqual(tool.byteStatus(59999), 'amber');
  assert.strictEqual(tool.byteStatus(60000), 'red');
  assert.strictEqual(tool.byteStatus(60001), 'red');
});

test('formats byte counts with spaced thousands', () => {
  assert.strictEqual(tool.formatByteCount(0), '0');
  assert.strictEqual(tool.formatByteCount(999), '999');
  assert.strictEqual(tool.formatByteCount(60000), '60 000');
});

test('ships the basic operators, five shape editors, and the restored grids', () => {
  assert.deepStrictEqual(tool.OPERATORS.map((operator) => operator.character), [
    '±',
    '×',
    '÷',
    '≠',
    '≈',
    '°',
    'π'
  ]);
  assert.deepStrictEqual(tool.SHAPES.map((shape) => shape.id), [
    'fraction',
    'exponent',
    'subscript',
    'root',
    'matrix'
  ]);
  assert.deepStrictEqual(tool.SHAPES.map((shape) => shape.fields.length), [2, 2, 2, 1, 4]);
  assert.deepStrictEqual(tool.CATEGORIES.map((category) => category.title), [
    'Greek',
    'Set theory and logic',
    'Geometry and vectors'
  ]);
  assert.deepStrictEqual(tool.CATEGORIES[0].characters, [
    'α', 'β', 'γ', 'δ', 'ε', 'θ', 'λ', 'μ', 'π', 'ρ', 'σ', 'τ', 'φ', 'ω', 'Δ', 'Ω', 'Σ'
  ]);
  assert.deepStrictEqual(tool.CATEGORIES[1].characters, [
    '∈', '∉', '⊂', '⊆', '∪', '∩', '∅', '∧', '∨', '¬', '⇒', '⇔'
  ]);
  assert.deepStrictEqual(tool.CATEGORIES[2].characters, [
    '∠', '⊥', '∥', '△', '→', '←', '↔', '↑', '↓'
  ]);
  for (const operator of tool.OPERATORS) {
    assert.strictEqual(tool.symbolName(operator.character), operator.name);
  }
  const shapeCovered = /[\u00b2\u00b3\u00b9\u2070-\u209f\u00bc-\u00be\u2150-\u215e\u221a]/;
  for (const category of tool.CATEGORIES) {
    for (const character of category.characters) {
      assert.strictEqual(
        shapeCovered.test(character),
        false,
        'a shape-covered character was restored: ' + character
      );
      assert.notStrictEqual(
        tool.symbolName(character),
        'symbol ' + character,
        'restored symbol needs an accessible name: ' + character
      );
    }
  }
  assert.strictEqual(tool.symbolName('☃'), 'symbol ☃');
  assert.strictEqual(tool.QUICK_ROW, undefined, 'quick row must stay gone');
  assert.strictEqual(tool.customFraction, undefined, 'vulgar fraction builder must stay gone');
});

test('builds exact shape markers from freeform values', () => {
  assert.strictEqual(tool.fractionMarkup('3', '7'), '<frac>3/7</frac>');
  assert.strictEqual(tool.fractionMarkup('  12 ', ' 25 '), '<frac>12/25</frac>');
  assert.strictEqual(tool.exponentMarkup('x', '2n+1'), 'x<sup>2n+1</sup>');
  assert.strictEqual(tool.subscriptMarkup('a', 'n-1'), 'a<sub>n-1</sub>');
  assert.strictEqual(tool.rootMarkup('2x+1'), '<sqrt>2x+1</sqrt>');
  assert.strictEqual(tool.matrixMarkup('2', 'x', '1', 'y'), '<matrix>2|x|1|y</matrix>');
  assert.strictEqual(tool.fractionMarkup('1', '2'), '<frac>1/2</frac>');
});

test('refuses empty or markup-bearing values', () => {
  assert.strictEqual(tool.fractionMarkup('', '7'), '');
  assert.strictEqual(tool.fractionMarkup('3', '   '), '');
  assert.strictEqual(tool.fractionMarkup('3/4', '7'), '', 'no slash inside a fraction term');
  assert.strictEqual(tool.fractionMarkup('<b>', '7'), '');
  assert.strictEqual(tool.exponentMarkup('x', ''), '');
  assert.strictEqual(tool.exponentMarkup('', '2'), '');
  assert.strictEqual(tool.subscriptMarkup('x', '<1>'), '');
  assert.strictEqual(tool.rootMarkup(''), '');
  assert.strictEqual(tool.matrixMarkup('1', '2', '3', ''), '');
  assert.strictEqual(tool.matrixMarkup('1', '2', '3', 'a|b'), '');
  assert.strictEqual(tool.fractionMarkup(null, undefined), '');
});

test('mounts the toolbar, shape panels, and counter around the native textarea', () => {
  const environment = makeEnvironment({ value: 'hello', preview: true });
  const mounted = tool.init(environment.root);
  assert.ok(mounted);

  const field = environment.field;
  const textareaIndex = field.children.indexOf(environment.textarea);
  assert.strictEqual(field.children[textareaIndex - 3].id, 'math_tool_toolbar');
  assert.strictEqual(field.children[textareaIndex - 2].id, 'math_tool_panels');
  assert.strictEqual(field.children[textareaIndex - 1].id, 'math_tool_drawer');
  assert.strictEqual(field.children[textareaIndex + 1].id, 'math_tool_counter');
  assert.strictEqual(field.children[textareaIndex + 2].id, 'owner_tool_preview_panel');

  assert.strictEqual(mounted.toolbar.getAttribute('data-math-tool-mounted'), 'question_text');
  assert.strictEqual(mounted.panels.children.length, 5);
  for (const panel of mounted.panels.children) {
    assert.strictEqual(panel.hidden, true);
  }
  assert.strictEqual(mounted.drawer.id, 'math_tool_drawer');
  assert.strictEqual(mounted.drawer.hidden, true);
  assert.strictEqual(mounted.toggle.getAttribute('aria-controls'), 'math_tool_drawer');
  assert.strictEqual(mounted.toggle.getAttribute('aria-expanded'), 'false');
  assert.strictEqual(byClass(mounted.drawer, 'math-tool-category').length, 3);
  for (const category of tool.CATEGORIES) {
    assert.strictEqual(
      byClass(mounted.drawer, 'math-tool-category-title').some((node) => node.textContent === category.title),
      true,
      'missing restored category: ' + category.title
    );
  }
  assert.strictEqual(findAll(field, (child) => child.id === 'owner_tool_underline').length, 0);
  assert.strictEqual(byClass(mounted.toolbar, 'math-tool-operators').length, 1);
  assert.strictEqual(byClass(mounted.toolbar, 'math-tool-shapes').length, 1);
  assert.strictEqual(byLabel(mounted.toolbar, 'square root').length, 0, 'legacy root operator must be gone');
  assert.strictEqual(byLabel(mounted.toolbar, 'Insert Root').length, 1, 'visual root editor must remain');
  assert.strictEqual(environment.save.disabled, false);
});

test('is idempotent and never adds a second toolbar', () => {
  const environment = makeEnvironment();
  assert.ok(tool.init(environment.root));
  assert.strictEqual(tool.init(environment.root), null);
  const toolbars = environment.document.elements.filter((element) => element.className === 'math-tool-toolbar');
  assert.strictEqual(toolbars.length, 1);
});

test('inserts a basic operator at the remembered caret and fires input', () => {
  const environment = makeEnvironment({ value: 'a\n\nb', start: 1 });
  const mounted = tool.init(environment.root);
  let inputEvents = 0;
  environment.textarea.addEventListener('input', () => { inputEvents += 1; });

  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');

  assert.strictEqual(environment.textarea.value, 'a×\n\nb');
  assert.strictEqual(environment.textarea.selectionStart, 2);
  assert.strictEqual(inputEvents, 1);
});

test('inserts a fraction marker from its panel at the remembered caret', () => {
  const environment = makeEnvironment({ value: 'a\n\nb', start: 1 });
  const mounted = tool.init(environment.root);

  byLabel(mounted.toolbar, 'Insert Fraction')[0].dispatch('click');
  const panel = panelFor(mounted, 'fraction');
  assert.strictEqual(panel.hidden, false);
  assert.strictEqual(byLabel(mounted.toolbar, 'Insert Fraction')[0].getAttribute('aria-expanded'), 'true');

  byLabel(panel, 'Fraction numerator')[0].value = '3';
  byLabel(panel, 'Fraction denominator')[0].value = '7';
  byLabel(panel, 'Insert Fraction')[0].dispatch('click');

  assert.strictEqual(environment.textarea.value, 'a<frac>3/7</frac>\n\nb');
  assert.strictEqual(environment.textarea.selectionStart, 17);
});

test('inserts exponent, subscript, root, and matrix markers', () => {
  const environment = makeEnvironment({ value: '', start: 0 });
  const mounted = tool.init(environment.root);
  const results = [];

  function insert(shapeLabel, panelId, values) {
    byLabel(mounted.toolbar, 'Insert ' + shapeLabel)[0].dispatch('click');
    const panel = panelFor(mounted, panelId);
    for (const [label, value] of Object.entries(values)) {
      byLabel(panel, label)[0].value = value;
    }
    byLabel(panel, 'Insert ' + shapeLabel)[0].dispatch('click');
    results.push(environment.textarea.value);
  }

  insert('Exponent', 'exponent', { 'Exponent base': 'x', 'Exponent value': '2n+1' });
  insert('Subscript', 'subscript', { 'Subscript base': 'a', 'Subscript value': '1' });
  insert('Root', 'root', { 'Root radicand': '2x+1' });
  insert('2x2 matrix', 'matrix', {
    'Matrix cell 1': '2',
    'Matrix cell 2': 'x',
    'Matrix cell 3': '1',
    'Matrix cell 4': 'y'
  });

  assert.strictEqual(results[0], 'x<sup>2n+1</sup>');
  assert.strictEqual(results[1], 'x<sup>2n+1</sup>a<sub>1</sub>');
  assert.strictEqual(results[2], 'x<sup>2n+1</sup>a<sub>1</sub><sqrt>2x+1</sqrt>');
  assert.strictEqual(
    results[3],
    'x<sup>2n+1</sup>a<sub>1</sub><sqrt>2x+1</sqrt><matrix>2|x|1|y</matrix>'
  );
});

test('refuses an incomplete shape with a hint and leaves the field unchanged', () => {
  const environment = makeEnvironment({ value: 'abc', start: 1 });
  const mounted = tool.init(environment.root);
  byLabel(mounted.toolbar, 'Insert Fraction')[0].dispatch('click');
  const panel = panelFor(mounted, 'fraction');
  byLabel(panel, 'Fraction numerator')[0].value = '3';

  byLabel(panel, 'Insert Fraction')[0].dispatch('click');

  assert.strictEqual(environment.textarea.value, 'abc');
  const hint = byClass(panel, 'math-tool-hint')[0];
  assert.strictEqual(hint.hidden, false);
  assert.ok(hint.textContent.length > 0);
});

test('Enter inside a shape field inserts and never submits the form', () => {
  const environment = makeEnvironment({ value: 'q', start: 1 });
  const mounted = tool.init(environment.root);
  let submits = 0;
  environment.textarea.form.addEventListener('submit', () => { submits += 1; });
  byLabel(mounted.toolbar, 'Insert Root')[0].dispatch('click');
  const panel = panelFor(mounted, 'root');
  const input = byLabel(panel, 'Root radicand')[0];
  input.value = '9';

  input.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() { submits += 100; } });

  assert.strictEqual(submits, 100, 'the handler must prevent the default action');
  assert.strictEqual(environment.textarea.value, 'q<sqrt>9</sqrt>');
});

test('toggles the extra symbol grids and inserts a restored symbol', () => {
  const environment = makeEnvironment({ value: 'a\n\nb', start: 1 });
  const mounted = tool.init(environment.root);
  const toggle = mounted.toggle;
  assert.strictEqual(mounted.drawer.hidden, true);

  toggle.dispatch('click');
  assert.strictEqual(mounted.drawer.hidden, false);
  assert.strictEqual(toggle.getAttribute('aria-expanded'), 'true');
  assert.strictEqual(toggle.textContent, 'Fewer symbols');

  byLabel(mounted.drawer, 'theta')[0].dispatch('click');
  assert.strictEqual(environment.textarea.value, 'aθ\n\nb');
  assert.strictEqual(environment.textarea.selectionStart, 2);

  toggle.dispatch('click');
  assert.strictEqual(mounted.drawer.hidden, true);
  assert.strictEqual(toggle.getAttribute('aria-expanded'), 'false');
  assert.strictEqual(toggle.textContent, 'More symbols');
  assert.strictEqual(byLabel(mounted.drawer, 'element of').length, 1);
  assert.strictEqual(byLabel(mounted.drawer, 'capital omega').length, 1);
  assert.strictEqual(byLabel(mounted.drawer, 'square root').length, 0, 'no legacy root operator may return');
});

test('only one shape panel is open at a time and the button toggles it', () => {
  const environment = makeEnvironment();
  const mounted = tool.init(environment.root);
  const fractionButton = byLabel(mounted.toolbar, 'Insert Fraction')[0];
  const rootButton = byLabel(mounted.toolbar, 'Insert Root')[0];

  fractionButton.dispatch('click');
  assert.strictEqual(panelFor(mounted, 'fraction').hidden, false);

  rootButton.dispatch('click');
  assert.strictEqual(panelFor(mounted, 'fraction').hidden, true);
  assert.strictEqual(panelFor(mounted, 'root').hidden, false);
  assert.strictEqual(fractionButton.getAttribute('aria-expanded'), 'false');

  rootButton.dispatch('click');
  assert.strictEqual(panelFor(mounted, 'root').hidden, true);
  assert.strictEqual(rootButton.getAttribute('aria-expanded'), 'false');
});

test('uses execCommand when it is available without duplicating the marker', () => {
  const environment = makeEnvironment({
    value: 'abc',
    start: 2,
    execCommand(command, ui, text) {
      assert.strictEqual(command, 'insertText');
      environment.textarea.setRangeText(text, environment.textarea.selectionStart, environment.textarea.selectionEnd);
      return true;
    }
  });
  const mounted = tool.init(environment.root);
  byLabel(mounted.toolbar, 'Insert Root')[0].dispatch('click');
  const panel = panelFor(mounted, 'root');
  byLabel(panel, 'Root radicand')[0].value = '9';
  byLabel(panel, 'Insert Root')[0].dispatch('click');

  assert.strictEqual(environment.textarea.value, 'ab<sqrt>9</sqrt>c');
  assert.strictEqual(environment.textarea.selectionStart, 16);
});

test('renders the panel preview through CBTText without writing the field', () => {
  const rendered = [];
  const environment = makeEnvironment({
    value: 'abc',
    start: 1,
    textApi: {
      render(element, value) {
        element.textContent = value;
        rendered.push(value);
      }
    }
  });
  const mounted = tool.init(environment.root);
  byLabel(mounted.toolbar, 'Insert Fraction')[0].dispatch('click');
  const panel = panelFor(mounted, 'fraction');
  byLabel(panel, 'Fraction numerator')[0].value = '1';
  byLabel(panel, 'Fraction denominator')[0].dispatch('input');
  byLabel(panel, 'Fraction denominator')[0].value = '2';
  byLabel(panel, 'Fraction denominator')[0].dispatch('input');

  const preview = byClass(panel, 'math-tool-preview')[0];
  assert.strictEqual(preview.textContent, '<frac>1/2</frac>');
  assert.strictEqual(rendered.includes('<frac>1/2</frac>'), true);
  assert.strictEqual(environment.textarea.value, 'abc');
});

test('counter tracks UTF-8 bytes and switches to red without touching maxlength', () => {
  const environment = makeEnvironment();
  const mounted = tool.init(environment.root);

  environment.textarea.value = 'x'.repeat(56999);
  environment.textarea.dispatch('input');
  assert.strictEqual(mounted.counter.getAttribute('data-byte-status'), 'neutral');

  environment.textarea.value = 'x'.repeat(57000);
  environment.textarea.dispatch('input');
  assert.strictEqual(mounted.counter.getAttribute('data-byte-status'), 'amber');

  environment.textarea.value = '±'.repeat(30000);
  environment.textarea.dispatch('input');
  assert.strictEqual(mounted.counter.getAttribute('data-byte-status'), 'red');
  assert.strictEqual(mounted.counter.children[0].textContent, '60 000 / 60 000 bytes');
  assert.strictEqual(mounted.counter.children[1].hidden, false);
  assert.strictEqual(environment.textarea.getAttribute('maxlength'), null);
  assert.strictEqual(environment.save.disabled, false);
});

test('counter refreshes after OCR load, OCR skip, and native form reset', () => {
  const environment = makeEnvironment({ value: 'a' });
  const mounted = tool.init(environment.root);

  environment.textarea.value = '±'.repeat(30000);
  environment.load.dispatch('click');
  assert.strictEqual(mounted.counter.getAttribute('data-byte-status'), 'red');

  environment.textarea.value = 'x';
  environment.skip.dispatch('click');
  assert.strictEqual(mounted.counter.getAttribute('data-byte-status'), 'neutral');

  environment.textarea.value = '±'.repeat(30000);
  environment.form.dispatch('reset');
  assert.strictEqual(mounted.counter.getAttribute('data-byte-status'), 'red');
});

test('every generated control is a labelled button and never a submit control', () => {
  const environment = makeEnvironment({ withOptions: true });
  const mounted = tool.init(environment.root);
  const controls = findAll(mounted.toolbar, (child) => child.tagName === 'BUTTON')
    .concat(findAll(mounted.panels, (child) => child.tagName === 'BUTTON'))
    .concat(findAll(mounted.drawer, (child) => child.tagName === 'BUTTON'));
  const restoredSymbols = tool.CATEGORIES.reduce((total, category) => total + category.characters.length, 0);
  const targetButtons = 5;
  assert.strictEqual(controls.length, tool.OPERATORS.length + restoredSymbols + 1 + (tool.SHAPES.length * 2) + targetButtons);
  for (const control of controls) {
    assert.strictEqual(control.type, 'button');
    assert.ok(control.getAttribute('aria-label'), 'missing aria-label');
  }
});

test('module source keeps its stated boundaries', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'math-tool.js'), 'utf8');
  assert.strictEqual(/localStorage|sessionStorage/.test(source), false);
  assert.strictEqual(/\bfetch\s*\(|XMLHttpRequest/.test(source), false);
  assert.strictEqual(/innerHTML|outerHTML|insertAdjacentHTML/.test(source), false);
  assert.strictEqual(/\.submit\s*\(|requestSubmit/.test(source), false);
  assert.strictEqual(/owner_tool_underline|constant_text|<u>/.test(source), false);
  assert.strictEqual(source.includes("button.type = 'button'"), true);
  for (const marker of ['<frac>', '<sup>', '<sub>', '<sqrt>', '<matrix>']) {
    assert.strictEqual(source.includes(marker), true, 'missing builder for ' + marker);
  }
});

test('admin page loads the palette after the preview and the stylesheet beside it', () => {
  const admin = fs.readFileSync(path.join(__dirname, '..', 'deployed', 'admin_questions.php'), 'utf8');
  const css = admin.indexOf('<link rel="stylesheet" href="src/math-tool.css?v=1.1.4">');
  const script = admin.indexOf('<script src="src/math-tool.js?v=1.1.6"></script>');
  const previewScript = admin.indexOf('<script src="src/question-preview.js?v=1.1.1"></script>');
  const previewCss = admin.indexOf('<link rel="stylesheet" href="src/question-preview.css?v=1.1.4">');
  const renderScript = admin.indexOf('<script src="src/owner-tool/render.js?v=2.3.4"></script>');
  const helperScript = admin.indexOf('<script src="ocr_helper.js?v=2.4.31"></script>');
  assert.ok(css > 0, 'missing math-tool stylesheet link');
  assert.ok(previewCss > 0, 'the preview stylesheet must carry the fresh LF03 cache key');
  assert.ok(previewScript > 0, 'the preview script must carry its LF03 cache key');
  assert.ok(helperScript > 0, 'the helper script must carry its rotated LF03 cache key');
  assert.ok(script > previewScript, 'math-tool script must load after the preview script');
  assert.ok(renderScript > 0 && renderScript < script, 'the renderer must load before the palette');
  assert.strictEqual((admin.match(/src\/math-tool\.css/g) || []).length, 1);
  assert.strictEqual((admin.match(/src\/math-tool\.js/g) || []).length, 1);
  assert.strictEqual((admin.match(/src\/question-preview\.css/g) || []).length, 1);
  assert.strictEqual((admin.match(/src\/question-preview\.js/g) || []).length, 1);
  assert.strictEqual((admin.match(/src\/owner-tool\/render\.js/g) || []).length, 1);
  assert.strictEqual(admin.includes('src/question-preview.css"'), false, 'the preview stylesheet needs a token');
  assert.strictEqual(admin.includes('src/question-preview.js"'), false, 'the preview script needs a token');
  assert.strictEqual(admin.includes('src/owner-tool/render.js"></script>'), false, 'the renderer needs a token');
  assert.strictEqual(admin.includes('src/math-tool.js?v=1.1.0'), false, 'the changed palette script needs a fresh token');
  assert.strictEqual(admin.includes('src/math-tool.js?v=1.1.1'), false, 'the restored-grids palette script needs a fresh token');
  assert.strictEqual(admin.includes('src/math-tool.js?v=1.1.2'), false, 'the option-targeting palette script needs a fresh token');
  assert.strictEqual(admin.includes('src/math-tool.js?v=1.1.3'), false, 'the reset/byte-limit palette script needs a fresh token');
  assert.strictEqual(admin.includes('src/math-tool.js?v=1.1.4'), false, 'the LF04 target-fix palette script needs a fresh token');
  assert.strictEqual(admin.includes('src/math-tool.js?v=1.1.5'), false, 'the LF04 round-1 fixed palette script needs a fresh token');
  assert.strictEqual(admin.includes('src/math-tool.css?v=1.1.0'), false, 'the changed palette stylesheet needs a fresh token');
  assert.strictEqual(admin.includes('src/math-tool.css?v=1.1.1'), false, 'the target-indicator palette stylesheet needs a fresh token');
  assert.strictEqual(admin.includes('src/math-tool.css?v=1.1.2'), false, 'the target-pill stylesheet needs a fresh token');
  assert.strictEqual(admin.includes('src/math-tool.css?v=1.1.3'), false, 'the LF04 mobile pill-height stylesheet needs a fresh token');
  assert.strictEqual(admin.includes('src/question-preview.css?v=1.1.0'), false, 'the changed preview stylesheet needs its MS01 token');
  assert.strictEqual(admin.includes('src/question-preview.css?v=1.1.1'), false, 'the changed preview stylesheet needs a fresh token');
  assert.strictEqual(admin.includes('src/question-preview.css?v=1.1.2'), false, 'the full-width fraction rule needs a fresh token');
  assert.strictEqual(admin.includes('src/question-preview.css?v=1.1.3'), false, 'the option-preview stylesheet needs a fresh token');
  assert.strictEqual(admin.includes('src/owner-tool/render.js?v=2.3.3'), false, 'the crossed-marker fix needs a fresh renderer token');
  assert.strictEqual(admin.includes('ocr_helper.js?v=2.4.28'), false, 'the input-dispatching helper needs a fresh token');
  assert.strictEqual(admin.includes('ocr_helper.js?v=2.4.29'), false, 'the rotated core-pin helper needs a fresh token');
  assert.strictEqual(admin.includes('ocr_helper.js?v=2.4.30'), false, 'the field-contract helper needs a fresh token');
  assert.strictEqual(admin.includes('math_tool_toolbar'), false, 'no PHP markup change allowed');

  const stylesheet = fs.readFileSync(path.join(__dirname, '..', 'src', 'math-tool.css'), 'utf8');
  const sharedButtonRule = stylesheet.indexOf('.math-tool-symbol,\n.math-tool-shape,\n.math-tool-toggle,');
  const toggleRule = stylesheet.indexOf('.math-tool-toggle {\n  margin-left: auto;');
  assert.ok(sharedButtonRule > 0, 'missing the shared palette button rule');
  assert.ok(toggleRule > sharedButtonRule, 'the toggle rule must follow the shared rule or its size and colour lose');
  assert.ok(stylesheet.includes('focus-visible'));
  assert.ok(stylesheet.includes('min-width: 38px'));
  assert.ok(stylesheet.includes('@media (max-width: 650px)'));
  assert.match(
    stylesheet,
    /@media\s*\(max-width:\s*650px\)\s*\{[\s\S]*\.math-tool-target-btn\s*\{(?=[^}]*min-width:\s*38px)(?=[^}]*height:\s*38px)[^}]*\}/,
    'mobile target pills must be at least 38px tall'
  );
  assert.ok(stylesheet.includes('grid-template-columns: repeat(2, 56px)'), 'matrix cells need a 2x2 grid');

  const preview = fs.readFileSync(path.join(__dirname, '..', 'src', 'question-preview.css'), 'utf8');
  for (const rule of ['.cbt-frac-den', '.cbt-sqrt-body', '.cbt-matrix-grid', '.cbt-matrix-bracket']) {
    assert.ok(preview.includes(rule), 'preview stylesheet missing ' + rule);
  }
  assert.ok(preview.includes('border-top: 1px solid currentColor'), 'horizontal bar rule missing');
  assert.match(
    preview,
    /\.cbt-sqrt-body\s*\{(?=[^}]*margin:\s*\.075em\s+0\s+0\s+-\.05em)(?=[^}]*border-top:\s*\.06em\s+solid\s+currentColor)[^}]*\}/,
    'the radical bar must overlap and align with the root glyph'
  );
});

test('exam and detail pages ship the same horizontal-bar rules', () => {
  const cbt = fs.readFileSync(path.join(__dirname, '..', 'deployed', 'cbt.php'), 'utf8');
  const details = fs.readFileSync(path.join(__dirname, '..', 'deployed', 'answer_details.php'), 'utf8');
  const connectedRoot = /\.cbt-sqrt-body\s*\{(?=[^}]*margin:\s*\.075em\s+0\s+0\s+-\.05em)(?=[^}]*border-top:\s*\.06em\s+solid\s+currentColor)[^}]*\}/;
  for (const page of [cbt, details]) {
    assert.ok(page.includes('.cbt-frac-den { border-top: 1px solid currentColor; }') || page.includes('.cbt-frac-den{border-top:1px solid currentColor}'));
    assert.ok(page.includes('.cbt-sqrt-body') && page.includes('.cbt-matrix-grid'));
    assert.match(page, connectedRoot, 'the radical must be connected on every rendered surface');
  }
  assert.ok(cbt.includes('src/owner-tool/render.js?v=2.3.4'));
  assert.strictEqual(cbt.includes('src/owner-tool/render.js?v=2.3.3'), false, 'the crossed-marker fix needs a fresh renderer token');
  assert.strictEqual(cbt.includes('.option > span { line-height: 1.45; }'), true, 'cbt.php must scope option line-height to direct span child');
  assert.strictEqual(/\.option\s+span\s*\{/.test(cbt), false, 'descendant .option span rule overrides math shape line-heights');
});

test('targets question_text and option_a through option_d only, excludes constant_text, and updates active indicator', () => {
  const environment = makeEnvironment({ value: 'Q:', start: 2, constant: true, constantValue: 'Passage', withOptions: true });
  const mounted = tool.init(environment.root);
  const targetGroup = environment.document.getElementById('math_tool_target');
  const targetStatus = environment.document.getElementById('math_tool_target_status');
  assert.ok(targetGroup, 'target group element must mount inside toolbar');
  assert.ok(targetStatus, 'active-target live status element must mount inside target group');
  assert.strictEqual(targetGroup.parentNode, mounted.toolbar);
  assert.strictEqual(targetStatus.textContent, 'Target: Question');
  assert.strictEqual(byLabel(targetGroup, 'Target Question')[0].getAttribute('aria-pressed'), 'true');
  assert.strictEqual(mounted.toolbar.getAttribute('data-math-target'), 'question_text');

  const optA = environment.optionInputs.a;
  const optB = environment.optionInputs.b;
  const optC = environment.optionInputs.c;
  const optD = environment.optionInputs.d;
  const constant = environment.document.getElementById('constant_text');

  let optAInputs = 0;
  optA.addEventListener('input', () => { optAInputs += 1; });
  optA.value = 'ab';
  optA.setSelectionRange(1, 1);
  optA.dispatch('focus');
  assert.strictEqual(targetStatus.textContent, 'Target: Option A');
  assert.strictEqual(byLabel(targetGroup, 'Target Option A')[0].getAttribute('aria-pressed'), 'true');
  assert.strictEqual(byLabel(targetGroup, 'Target Question')[0].getAttribute('aria-pressed'), 'false');
  assert.strictEqual(mounted.toolbar.getAttribute('data-math-target'), 'option_a');
  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optA.value, 'a×b');
  assert.strictEqual(optA.selectionStart, 2);
  assert.strictEqual(optAInputs, 1);
  assert.strictEqual(environment.textarea.value, 'Q:');

  optB.value = '';
  optB.setSelectionRange(0, 0);
  optB.dispatch('focus');
  assert.strictEqual(targetStatus.textContent, 'Target: Option B');
  byLabel(mounted.toolbar, 'Insert Fraction')[0].dispatch('click');
  const fracPanel = panelFor(mounted, 'fraction');
  byLabel(fracPanel, 'Fraction numerator')[0].value = '3';
  byLabel(fracPanel, 'Fraction denominator')[0].value = '7';
  byLabel(fracPanel, 'Insert Fraction')[0].dispatch('click');
  assert.strictEqual(optB.value, '<frac>3/7</frac>');

  optC.value = 'x';
  optC.setSelectionRange(1, 1);
  optC.dispatch('focus');
  assert.strictEqual(targetStatus.textContent, 'Target: Option C');
  mounted.toggle.dispatch('click');
  byLabel(mounted.drawer, 'theta')[0].dispatch('click');
  assert.strictEqual(optC.value, 'xθ');

  optD.value = '';
  optD.setSelectionRange(0, 0);
  optD.dispatch('focus');
  assert.strictEqual(targetStatus.textContent, 'Target: Option D');
  byLabel(mounted.toolbar, 'Insert Root')[0].dispatch('click');
  const rootPanel = panelFor(mounted, 'root');
  byLabel(rootPanel, 'Root radicand')[0].value = '2x+1';
  byLabel(rootPanel, 'Insert Root')[0].dispatch('click');
  assert.strictEqual(optD.value, '<sqrt>2x+1</sqrt>');

  constant.dispatch('focus');
  assert.strictEqual(targetStatus.textContent, 'Target: Option D');
  byLabel(mounted.toolbar, 'plus minus')[0].dispatch('click');
  assert.strictEqual(constant.value, 'Passage');
  assert.strictEqual(optD.value, '<sqrt>2x+1</sqrt>±');
});

test('respects option maxlength=500 while leaving question_text 60000-byte counter advisory', () => {
  const environment = makeEnvironment({ value: 'ok', start: 2, withOptions: true });
  const mounted = tool.init(environment.root);
  const optA = environment.optionInputs.a;
  optA.value = 'x'.repeat(495);
  optA.setSelectionRange(495, 495);
  optA.dispatch('focus');

  byLabel(mounted.toolbar, 'Insert Fraction')[0].dispatch('click');
  const fracPanel = panelFor(mounted, 'fraction');
  byLabel(fracPanel, 'Fraction numerator')[0].value = '12';
  byLabel(fracPanel, 'Fraction denominator')[0].value = '34';
  byLabel(fracPanel, 'Insert Fraction')[0].dispatch('click');
  assert.strictEqual(optA.value.length, 495, 'must refuse insertion that exceeds option maxlength 500');
  const hint = byClass(fracPanel, 'math-tool-hint')[0];
  assert.strictEqual(hint.hidden, false);

  optA.value = 'x'.repeat(500);
  optA.setSelectionRange(500, 500);
  optA.dispatch('focus');
  byLabel(mounted.toolbar, 'plus minus')[0].dispatch('click');
  assert.strictEqual(optA.value.length, 500);
  assert.strictEqual(mounted.counter.getAttribute('data-byte-status'), 'neutral');
});

test('LF03 BLOCK-1: native form reset refreshes remembered option caret without refocusing', () => {
  const timers = [];
  const environment = makeEnvironment({ value: 'Q:', start: 2, constant: true, withOptions: true });
  environment.root.setTimeout = (fn) => {
    timers.push(fn);
    return timers.length;
  };
  const mounted = tool.init(environment.root);
  const optA = environment.optionInputs.a;
  const constant = environment.document.getElementById('constant_text');
  const targetStatus = environment.document.getElementById('math_tool_target_status');

  optA.value = 'changed A\u00b1';
  optA.setSelectionRange(1, 1);
  optA.dispatch('focus');
  assert.strictEqual(targetStatus.textContent, 'Target: Option A');

  // Focus leaves Option A (e.g., user clicks bookmarklet Save) and native form.reset() runs.
  environment.save.focus();
  let optAInputs = 0;
  optA.addEventListener('input', () => { optAInputs += 1; });

  environment.form.dispatch('reset');
  optA.value = '<u>keep</u>';
  optA.setSelectionRange(11, 11);
  while (timers.length) timers.shift()();

  assert.strictEqual(targetStatus.textContent, 'Target: Option A');
  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optA.value, '<u>keep</u>\u00d7');
  assert.strictEqual(optA.selectionStart, 12);
  assert.strictEqual(optA.selectionEnd, 12);
  assert.strictEqual(optAInputs, 1);

  // Also handles an insertion triggered before the reset timer drains, while keeping cancelled resets intact.
  optA.value = 'changed again';
  optA.setSelectionRange(2, 2);
  optA.dispatch('focus');
  environment.save.focus();
  environment.form.dispatch('reset');
  optA.value = '<u>keep</u>';
  optA.setSelectionRange(11, 11);
  byLabel(mounted.toolbar, 'plus minus')[0].dispatch('click');
  assert.strictEqual(optA.value, '<u>keep</u>\u00b1');
  assert.strictEqual(optA.selectionStart, 12);
  while (timers.length) timers.shift()();

  // Cancelled reset preserves the selected range; no-reset range replacement and constant_text exclusion stay intact.
  optA.value = 'leftDROPright';
  optA.setSelectionRange(4, 8);
  optA.dispatch('focus');
  environment.save.focus();
  environment.form.dispatchEvent({ type: 'reset', defaultPrevented: true });
  while (timers.length) timers.shift()();
  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optA.value, 'left\u00d7right');
  assert.strictEqual(optA.selectionStart, 5);

  constant.value = 'Passage';
  constant.dispatch('focus');
  assert.strictEqual(targetStatus.textContent, 'Target: Option A');
  byLabel(mounted.toolbar, 'plus minus')[0].dispatch('click');
  assert.strictEqual(constant.value, 'Passage');
  assert.strictEqual(optA.value, 'left\u00d7\u00b1right');
});

test('LF03 FIX-1: option insertion enforces the 500 UTF-8 byte server ceiling atomically', () => {
  const environment = makeEnvironment({ value: 'ok', start: 2, withOptions: true });
  const mounted = tool.init(environment.root);
  const optA = environment.optionInputs.a;

  // 499 ASCII bytes + 2-byte '×' = 500 UTF-16 code units, 501 UTF-8 bytes -> must refuse atomically.
  let inputs = 0;
  optA.addEventListener('input', () => { inputs += 1; });
  optA.value = 'x'.repeat(499);
  optA.setSelectionRange(499, 499);
  optA.dispatch('focus');
  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optA.value, 'x'.repeat(499));
  assert.strictEqual(optA.selectionStart, 499);
  assert.strictEqual(optA.selectionEnd, 499);
  assert.strictEqual(inputs, 0);

  // 498 ASCII bytes + 2-byte '×' = 499 UTF-16 code units, 500 UTF-8 bytes -> exact boundary allowed.
  optA.value = 'x'.repeat(498);
  optA.setSelectionRange(498, 498);
  optA.dispatch('focus');
  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optA.value, 'x'.repeat(498) + '\u00d7');
  assert.strictEqual(optA.selectionStart, 499);
  assert.strictEqual(optA.selectionEnd, 499);
  assert.strictEqual(inputs, 1);

  // 500-char ASCII replacement placing a whole <frac>1/2</frac> (16 bytes) at exact 500 bytes stays valid.
  optA.value = 'x'.repeat(484) + 'REPLACE_SIXTEEN_';
  optA.setSelectionRange(484, 500);
  optA.dispatch('focus');
  byLabel(mounted.toolbar, 'Insert Fraction')[0].dispatch('click');
  const fracPanel = panelFor(mounted, 'fraction');
  byLabel(fracPanel, 'Fraction numerator')[0].value = '1';
  byLabel(fracPanel, 'Fraction denominator')[0].value = '2';
  byLabel(fracPanel, 'Insert Fraction')[0].dispatch('click');
  assert.strictEqual(optA.value, 'x'.repeat(484) + '<frac>1/2</frac>');
  assert.strictEqual(optA.value.length, 500);
  assert.strictEqual(tool.utf8ByteLength(optA.value), 500);
});

test('LF04: touchstart and mousedown on question_text or other options never steal active target', () => {
  const environment = makeEnvironment({ value: 'Q:', start: 2, withOptions: true });
  const mounted = tool.init(environment.root);
  const optA = environment.optionInputs.a;
  const optB = environment.optionInputs.b;
  const targetStatus = environment.document.getElementById('math_tool_target_status');

  optA.value = 'a';
  optA.setSelectionRange(1, 1);
  optA.focus();
  optA.dispatch('focus');
  assert.strictEqual(mounted.toolbar.getAttribute('data-math-target'), 'option_a');

  // Insert once so lastKnownDocActive matches optA, then simulate touch-scrolling across question and option B.
  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optA.value, 'a\u00d7');

  environment.textarea.dispatch('touchstart');
  environment.textarea.dispatch('mousedown');
  optB.dispatch('touchstart');
  optB.dispatch('mousedown');

  assert.strictEqual(mounted.toolbar.getAttribute('data-math-target'), 'option_a');
  assert.strictEqual(targetStatus.textContent, 'Target: Option A');

  byLabel(mounted.toolbar, 'plus minus')[0].dispatch('click');
  byLabel(mounted.toolbar, 'division')[0].dispatch('click');
  assert.strictEqual(optA.value, 'a\u00d7\u00b1\u00f7');
  assert.strictEqual(environment.textarea.value, 'Q:');
  assert.strictEqual(optB.value, '');
});

test('LF04: visual editors keep targeting selected option across panel typing and stray touchstart', () => {
  const environment = makeEnvironment({ value: 'Q:', start: 2, withOptions: true });
  const mounted = tool.init(environment.root);
  const optC = environment.optionInputs.c;
  const targetGroup = environment.document.getElementById('math_tool_target');

  optC.value = 'val=';
  optC.setSelectionRange(4, 4);
  optC.focus();
  optC.dispatch('focus');

  // Stray touchstart during scroll up from Option C to the toolbar must not revert to Question.
  environment.textarea.dispatch('touchstart');
  assert.strictEqual(mounted.toolbar.getAttribute('data-math-target'), 'option_c');

  byLabel(mounted.toolbar, 'Insert Fraction')[0].dispatch('click');
  const fracPanel = panelFor(mounted, 'fraction');
  const numInput = byLabel(fracPanel, 'Fraction numerator')[0];
  const denInput = byLabel(fracPanel, 'Fraction denominator')[0];
  numInput.focus();
  numInput.value = '3';
  numInput.dispatch('input');
  denInput.focus();
  denInput.value = '5';
  denInput.dispatch('input');
  environment.textarea.dispatch('touchstart');

  byLabel(fracPanel, 'Insert Fraction')[0].dispatch('click');
  assert.strictEqual(optC.value, 'val=<frac>3/5</frac>');
  assert.strictEqual(environment.textarea.value, 'Q:');
  assert.strictEqual(byLabel(targetGroup, 'Target Option C')[0].getAttribute('aria-pressed'), 'true');
  assert.strictEqual(numInput.value, '3', 'panel values remain intact after Insert');
  assert.strictEqual(fracPanel.hidden, false, 'panel stays open after Insert');
});

test('LF04: interactive target pills switch target with preventScroll focus, preserve caret, and exclude constant_text', () => {
  const environment = makeEnvironment({ value: 'Q:', start: 2, constant: true, constantValue: 'Passage', withOptions: true });
  const focusCalls = [];
  for (const field of [environment.textarea, ...Object.values(environment.optionInputs)]) {
    const baseFocus = field.focus.bind(field);
    field.focus = function (opts) {
      focusCalls.push({ id: field.id, opts });
      baseFocus(opts);
    };
  }
  const mounted = tool.init(environment.root);
  const optA = environment.optionInputs.a;
  const optB = environment.optionInputs.b;
  const targetGroup = environment.document.getElementById('math_tool_target');
  const targetStatus = environment.document.getElementById('math_tool_target_status');

  optA.value = 'leftRIGHT';
  optA.setSelectionRange(4, 4);
  optA.dispatch('focus');
  optB.value = '12345';
  optB.setSelectionRange(2, 2);
  optB.dispatch('focus');

  // Switch via pill back to Option A without touching field directly; remembered caret (4) must remain.
  const pillA = byLabel(targetGroup, 'Target Option A')[0];
  const pillB = byLabel(targetGroup, 'Target Option B')[0];
  const pillQ = byLabel(targetGroup, 'Target Question')[0];
  assert.strictEqual(byLabel(targetGroup, 'Target Constant Text').length, 0);

  // Simulate Chromium resetting selectionStart to 0 during programmatic focus() to verify caret restore.
  const origFocusA = optA.focus;
  optA.focus = function (opts) {
    origFocusA(opts);
    optA.selectionStart = 0;
    optA.selectionEnd = 0;
    optA.dispatch('focus');
  };
  pillA.dispatch('click');

  assert.strictEqual(mounted.toolbar.getAttribute('data-math-target'), 'option_a');
  assert.strictEqual(targetStatus.textContent, 'Target: Option A');
  assert.strictEqual(pillA.getAttribute('aria-pressed'), 'true');
  assert.strictEqual(pillB.getAttribute('aria-pressed'), 'false');
  assert.strictEqual(optA.selectionStart, 4);

  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optA.value, 'left\u00d7RIGHT');
  assert.strictEqual(optA.selectionStart, 5);

  pillQ.dispatch('click');
  assert.strictEqual(mounted.toolbar.getAttribute('data-math-target'), 'question_text');
  byLabel(mounted.toolbar, 'pi')[0].dispatch('click');
  assert.strictEqual(environment.textarea.value, 'Q:\u03c0');

  assert.ok(focusCalls.length >= 2, 'pill and insert focus calls must pass preventScroll: true');
  for (const call of focusCalls) {
    assert.deepStrictEqual(call.opts, { preventScroll: true });
  }
});

test('LF04 BLOCK-1: target pill round trip preserves backward selectionDirection and forward/collapsed controls', () => {
  const environment = makeEnvironment({ value: 'Q:', start: 2, withOptions: true });
  const mounted = tool.init(environment.root);
  const optA = environment.optionInputs.a;
  const optB = environment.optionInputs.b;
  const optC = environment.optionInputs.c;
  const targetGroup = environment.document.getElementById('math_tool_target');
  const pillA = byLabel(targetGroup, 'Target Option A')[0];
  const pillB = byLabel(targetGroup, 'Target Option B')[0];
  const pillC = byLabel(targetGroup, 'Target Option C')[0];
  const pillQ = byLabel(targetGroup, 'Target Question')[0];

  // Simulate browser resetting selection to (0,0,'none') on focus so pill must restore direction.
  for (const field of [optA, optB, optC]) {
    const baseFocus = field.focus.bind(field);
    field.focus = function (opts) {
      baseFocus(opts);
      field.selectionStart = 0;
      field.selectionEnd = 0;
      field.selectionDirection = 'none';
      field.dispatch('focus');
    };
  }

  // Backward selection round trip: A -> B -> A must retain (4, 8, 'backward').
  optA.value = 'leftDROPright';
  optA.setSelectionRange(4, 8, 'backward');
  optA.dispatch('focus');
  pillB.dispatch('click');
  pillA.dispatch('click');
  assert.strictEqual(optA.selectionStart, 4);
  assert.strictEqual(optA.selectionEnd, 8);
  assert.strictEqual(optA.selectionDirection, 'backward');

  // Continuing Shift+Right from backward end shrinks from the left -> (5, 8, 'backward'), then × yields leftD×right.
  optA.setSelectionRange(5, 8, 'backward');
  optA.dispatch('keyup');
  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optA.value, 'leftD\u00d7right');
  assert.strictEqual(optA.selectionStart, 6);
  assert.strictEqual(optA.selectionEnd, 6);
  assert.strictEqual(optA.selectionDirection, 'none');

  // Forward control: B -> Q -> B retains (4, 8, 'forward'), Shift+Right -> (4, 9, 'forward'), × -> left×ight.
  optB.value = 'leftDROPright';
  optB.setSelectionRange(4, 8, 'forward');
  optB.dispatch('focus');
  pillQ.dispatch('click');
  pillB.dispatch('click');
  assert.strictEqual(optB.selectionStart, 4);
  assert.strictEqual(optB.selectionEnd, 8);
  assert.strictEqual(optB.selectionDirection, 'forward');
  optB.setSelectionRange(4, 9, 'forward');
  optB.dispatch('keyup');
  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optB.value, 'left\u00d7ight');
  assert.strictEqual(optB.selectionStart, 5);
  assert.strictEqual(optB.selectionEnd, 5);

  // Collapsed caret control: C -> A -> C retains (3, 3, 'none'), × -> A::×x.
  optC.value = 'A::x';
  optC.setSelectionRange(3, 3, 'none');
  optC.dispatch('focus');
  pillA.dispatch('click');
  pillC.dispatch('click');
  assert.strictEqual(optC.selectionStart, 3);
  assert.strictEqual(optC.selectionEnd, 3);
  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optC.value, 'A::\u00d7x');
  assert.strictEqual(optC.selectionStart, 4);
});

test('LF04 BLOCK-4a: all five visual editors stay locked on selected option across typing, stray touchstart, and two inserts', () => {
  const cases = [
    {
      optionKey: 'd',
      pillLabel: 'Target Option D',
      targetId: 'option_d',
      shapeId: 'fraction',
      shapeLabel: 'Fraction',
      inputs: { 'Fraction numerator': '3', 'Fraction denominator': '7' },
      expected: '<frac>3/7</frac>'
    },
    {
      optionKey: 'b',
      pillLabel: 'Target Option B',
      targetId: 'option_b',
      shapeId: 'exponent',
      shapeLabel: 'Exponent',
      inputs: { 'Exponent base': 'x', 'Exponent value': '2' },
      expected: 'x<sup>2</sup>'
    },
    {
      optionKey: 'c',
      pillLabel: 'Target Option C',
      targetId: 'option_c',
      shapeId: 'subscript',
      shapeLabel: 'Subscript',
      inputs: { 'Subscript base': 'y', 'Subscript value': 'i' },
      expected: 'y<sub>i</sub>'
    },
    {
      optionKey: 'a',
      pillLabel: 'Target Option A',
      targetId: 'option_a',
      shapeId: 'root',
      shapeLabel: 'Root',
      inputs: { 'Root radicand': '2x+1' },
      expected: '<sqrt>2x+1</sqrt>'
    },
    {
      optionKey: 'd',
      pillLabel: 'Target Option D',
      targetId: 'option_d',
      shapeId: 'matrix',
      shapeLabel: '2x2 matrix',
      inputs: { 'Matrix cell 1': '1', 'Matrix cell 2': '2', 'Matrix cell 3': '3', 'Matrix cell 4': '4' },
      expected: '<matrix>1|2|3|4</matrix>'
    }
  ];

  for (const spec of cases) {
    const environment = makeEnvironment({ value: 'Q:', start: 2, withOptions: true });
    const mounted = tool.init(environment.root);
    const targetGroup = environment.document.getElementById('math_tool_target');
    const option = environment.optionInputs[spec.optionKey];
    const otherOption = environment.optionInputs[spec.optionKey === 'a' ? 'b' : 'a'];

    option.value = 'val=';
    option.setSelectionRange(4, 4);
    option.focus();
    option.dispatch('focus');

    byLabel(mounted.toolbar, 'Insert ' + spec.shapeLabel)[0].dispatch('click');
    const panel = panelFor(mounted, spec.shapeId);
    assert.strictEqual(panel.hidden, false, spec.shapeId + ' panel must open');
    for (const [label, value] of Object.entries(spec.inputs)) {
      const input = byLabel(panel, label)[0];
      input.focus();
      input.value = value;
      input.dispatch('input');
    }

    // Stray touchstart on question_text and another option must not alter target.
    environment.textarea.dispatch('touchstart');
    otherOption.dispatch('touchstart');
    assert.strictEqual(mounted.toolbar.getAttribute('data-math-target'), spec.targetId);

    const insertBtn = byLabel(panel, 'Insert ' + spec.shapeLabel)[0];
    insertBtn.dispatch('click');
    insertBtn.dispatch('click');

    assert.strictEqual(option.value, 'val=' + spec.expected + spec.expected, spec.shapeId + ' must insert twice on option');
    assert.strictEqual(environment.textarea.value, 'Q:');
    assert.strictEqual(otherOption.value, '');
    assert.strictEqual(mounted.toolbar.getAttribute('data-math-target'), spec.targetId);
    assert.strictEqual(byLabel(targetGroup, spec.pillLabel)[0].getAttribute('aria-pressed'), 'true');
    assert.strictEqual(panel.hidden, false, spec.shapeId + ' panel must stay open');
    for (const [label, value] of Object.entries(spec.inputs)) {
      assert.strictEqual(byLabel(panel, label)[0].value, value, spec.shapeId + ' input must stay populated');
    }
  }
});

test('LF04 BLOCK-4b: clicking every target pill switches active target, sole pressed state, and writes at remembered range', () => {
  const environment = makeEnvironment({ value: 'Q01', start: 2, withOptions: true });
  const mounted = tool.init(environment.root);
  const targetGroup = environment.document.getElementById('math_tool_target');
  const targetStatus = environment.document.getElementById('math_tool_target_status');

  const specs = [
    { id: 'question_text', field: environment.textarea, pill: 'Target Question', status: 'Target: Question', initial: 'Q01', start: 2, end: 2, op: 'pi', symbol: '\u03c0', expected: 'Q0\u03c01', caret: 3 },
    { id: 'option_a', field: environment.optionInputs.a, pill: 'Target Option A', status: 'Target: Option A', initial: 'A[xy]Z', start: 2, end: 4, op: 'multiplication', symbol: '\u00d7', expected: 'A[\u00d7]Z', caret: 3 },
    { id: 'option_b', field: environment.optionInputs.b, pill: 'Target Option B', status: 'Target: Option B', initial: 'B12', start: 1, end: 1, op: 'plus minus', symbol: '\u00b1', expected: 'B\u00b112', caret: 2 },
    { id: 'option_c', field: environment.optionInputs.c, pill: 'Target Option C', status: 'Target: Option C', initial: 'C999', start: 3, end: 3, op: 'division', symbol: '\u00f7', expected: 'C99\u00f79', caret: 4 },
    { id: 'option_d', field: environment.optionInputs.d, pill: 'Target Option D', status: 'Target: Option D', initial: 'D-OLD-!', start: 2, end: 5, op: 'not equal', symbol: '\u2260', expected: 'D-\u2260-!', caret: 3 }
  ];

  for (const spec of specs) {
    spec.field.value = spec.initial;
    spec.field.setSelectionRange(spec.start, spec.end, 'forward');
    spec.field.dispatch('focus');
  }
  // Start with focus away on Question so Option D pill must activate via click, then cycle through all five.
  environment.textarea.dispatch('focus');

  const order = [specs[4], specs[2], specs[1], specs[3], specs[0]];
  for (const spec of order) {
    byLabel(targetGroup, spec.pill)[0].dispatch('click');
    assert.strictEqual(mounted.toolbar.getAttribute('data-math-target'), spec.id);
    assert.strictEqual(targetStatus.textContent, spec.status);
    for (const candidate of specs) {
      const btn = byLabel(targetGroup, candidate.pill)[0];
      assert.strictEqual(btn.getAttribute('aria-pressed'), candidate.id === spec.id ? 'true' : 'false');
    }
    byLabel(mounted.toolbar, spec.op)[0].dispatch('click');
    assert.strictEqual(spec.field.value, spec.expected);
    assert.strictEqual(spec.field.selectionStart, spec.caret);
  }
});

test('LF04 BLOCK-4c: option caret follows new native caret across simulated ocr_load and ocr_skip replacements', () => {
  const timers = [];
  const environment = makeEnvironment({ value: 'Q:', start: 2, withOptions: true });
  environment.root.setTimeout = (fn) => {
    timers.push(fn);
    return timers.length;
  };
  const mounted = tool.init(environment.root);
  const optD = environment.optionInputs.d;
  const targetStatus = environment.document.getElementById('math_tool_target_status');

  // Move caret inside a longer old value on Option D, then simulate ocr_load replacing the value.
  optD.value = 'LongerInitialOptionValue';
  optD.setSelectionRange(4, 4);
  optD.dispatch('focus');
  assert.strictEqual(targetStatus.textContent, 'Target: Option D');

  optD.value = 'LoadedShort';
  optD.setSelectionRange(11, 11);
  optD.dispatch('input');
  environment.load.dispatch('click');
  while (timers.length) timers.shift()();

  byLabel(mounted.toolbar, 'multiplication')[0].dispatch('click');
  assert.strictEqual(optD.value, 'LoadedShort\u00d7');
  assert.strictEqual(optD.selectionStart, 12);

  // Move caret in LoadedShort× back to 3, then simulate ocr_skip replacing with a different value/caret.
  optD.setSelectionRange(3, 3);
  optD.dispatch('keyup');
  optD.value = 'SkippedAlphaBeta';
  optD.setSelectionRange(16, 16);
  optD.dispatch('input');
  environment.skip.dispatch('click');
  while (timers.length) timers.shift()();

  byLabel(mounted.toolbar, 'plus minus')[0].dispatch('click');
  assert.strictEqual(optD.value, 'SkippedAlphaBeta\u00b1');
  assert.strictEqual(optD.selectionStart, 17);
});

console.log('PASS: ' + passed + ' math-tool vectors');
