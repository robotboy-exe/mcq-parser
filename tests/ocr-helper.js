#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const helper = require('../ocr_helper.js');

let passed = 0;
const tests = [];

function test(name, fn) {
  tests.push([name, fn]);
}

function missingOptionFlags(question) {
  return question.flags.filter((flag) => /^option [A-D] missing$/.test(flag));
}

test('civic paper parses as 50 four-option questions with no flags', () => {
  const text = fs.readFileSync(path.join(__dirname, 'fixtures/ocr-helper-civic-2026.txt'), 'utf8');
  const questions = helper.parseAll(text);
  assert.strictEqual(questions.length, 50);
  for (const question of questions) {
    assert.deepStrictEqual(question.flags, [], 'question ' + question.num + ' flags');
    for (const letter of 'abcd') {
      assert.notStrictEqual(question[letter], '', 'question ' + question.num + ' option ' + letter);
    }
  }
});

test('accepts all six lowercase and uppercase label forms', () => {
  const text = fs.readFileSync(path.join(__dirname, 'fixtures/ocr-helper-option-labels.txt'), 'utf8');
  const questions = helper.parseAll(text);
  assert.strictEqual(questions.length, 6);
  for (const question of questions) {
    assert.deepStrictEqual(question.flags, [], 'question ' + question.num + ' flags');
    assert.strictEqual(question.a, 'One');
    assert.strictEqual(question.b, 'Two');
    assert.strictEqual(question.c, 'Three');
    assert.strictEqual(question.d, 'Four');
  }
});

test('bank-2021 still yields 40 questions with no missing options', () => {
  const text = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/bank-2021.txt'), 'utf8');
  const questions = helper.parseAll(text);
  assert.strictEqual(questions.length, 40);
  for (const question of questions) {
    assert.deepStrictEqual(missingOptionFlags(question), [], 'question ' + question.num);
  }
});

test('accepts whitespace between an option letter and its period', () => {
  const spaced = helper.parseQuestion({ num: 1, text: 'Which option is correct? A . One B . Two C . Three D . Four' });
  assert.deepStrictEqual(missingOptionFlags(spaced), []);
  assert.strictEqual(spaced.a, 'One');
  assert.strictEqual(spaced.b, 'Two');
  assert.strictEqual(spaced.c, 'Three');
  assert.strictEqual(spaced.d, 'Four');

  const lowercase = helper.parseQuestion({ num: 2, text: 'Which option is correct? a . One\nb\n. Two c . Three d . Four' });
  assert.deepStrictEqual(missingOptionFlags(lowercase), []);
  assert.strictEqual(lowercase.a, 'One');
  assert.strictEqual(lowercase.b, 'Two');
  assert.strictEqual(lowercase.c, 'Three');
  assert.strictEqual(lowercase.d, 'Four');

  const questions = helper.parseAll('1. Which option is correct? A . One B . Two C . Three D . Four');
  assert.strictEqual(questions.length, 1);
  assert.deepStrictEqual(questions[0].flags, []);
});

test('accepts the complete D-91 spacing grammar case-insensitively', () => {
  const formats = [
    'L.', 'L .', 'L)', 'L )',
    '(L)', '( L)', '(L )', '( L )',
    '(L).', '( L).', '(L ).', '( L ).',
    '(L) .', '( L) .', '(L ) .', '( L ) .',
    '(\nL\n)\n.'
  ];
  const values = ['One', 'Two', 'Three', 'Four'];

  for (const format of formats) {
    for (const lowercase of [false, true]) {
      const labels = [...'ABCD'].map((letter, index) => {
        const rendered = lowercase ? letter.toLowerCase() : letter;
        return format.replace('L', rendered) + ' ' + values[index];
      }).join(' ');
      const question = helper.parseQuestion({ num: 1, text: 'Which option is correct? ' + labels });
      assert.strictEqual(question.question, 'Which option is correct?', format);
      assert.deepStrictEqual(missingOptionFlags(question), [], format);
      assert.deepStrictEqual([question.a, question.b, question.c, question.d], values, format);
      assert.deepStrictEqual(question.flags, [], format);
    }
  }
});

test('keeps later selected-letter labels inside their option text', () => {
  const exact = helper.parseQuestion({
    num: 1,
    text: 'Which is correct? A) The notation A ) stays in option A B) Two C) Three D) Four'
  });
  assert.strictEqual(exact.question, 'Which is correct?');
  assert.strictEqual(exact.a, 'The notation A ) stays in option A');
  assert.strictEqual(exact.b, 'Two');
  assert.strictEqual(exact.c, 'Three');
  assert.strictEqual(exact.d, 'Four');
  assert.deepStrictEqual(exact.flags, []);

  const repeated = helper.parseQuestion({
    num: 2,
    text: 'Which option is correct? A) Alpha A ) stays B) Bravo B . stays C) Charlie ( C ) stays D) Delta ( D ) . stays'
  });
  assert.strictEqual(repeated.a, 'Alpha A ) stays');
  assert.strictEqual(repeated.b, 'Bravo B . stays');
  assert.strictEqual(repeated.c, 'Charlie ( C ) stays');
  assert.strictEqual(repeated.d, 'Delta ( D ) . stays');
  assert.deepStrictEqual(repeated.flags, []);
});

test('still flags a second complete A-D option set', () => {
  const question = helper.parseQuestion({
    num: 1,
    text: 'Which option is correct? A) One B) Two C) Three D) Four A) Five B) Six C) Seven D) Eight'
  });
  assert(question.flags.includes('a letter appears twice (merged questions?)'));

  const numbered = helper.parseQuestion({
    num: 1,
    text: 'Which option is correct? A) One B) Two C) Three D) Four 2. Second question A) Five B) Six C) Seven D) Eight'
  });
  assert(!numbered.flags.includes('a letter appears twice (merged questions?)'));

  const interleaved = helper.parseQuestion({
    num: 1,
    text: 'Which option is correct? A) One B) Two C) Three D) Four A) Five B) Six A) notation C) Seven D) Eight'
  });
  assert(interleaved.flags.includes('a letter appears twice (merged questions?)'));

  const outOfOrder = helper.parseQuestion({
    num: 1,
    text: 'Which option is correct? D) Four A) One B) Two C) Three D) notation'
  });
  assert(!outOfOrder.flags.includes('a letter appears twice (merged questions?)'));
});

test('normalizes parsed letters to uppercase', () => {
  const question = helper.parseQuestion({ num: 1, text: 'Which option is correct? (a) One (b) Two (c) Three (d) Four' });
  assert.strictEqual(question.a, 'One');
  assert.strictEqual(question.b, 'Two');
  assert.strictEqual(question.c, 'Three');
  assert.strictEqual(question.d, 'Four');
});

test('keeps blank-line paragraphs and folds single wraps', () => {
  const question = helper.parseQuestion({
    num: 1,
    text: 'First line wraps\nonto a second line.\n\nSecond paragraph stays.\n(a) One\n(b) Two\n(c) Three\n(d) Four'
  });
  assert.strictEqual(question.question, 'First line wraps onto a second line.\n\nSecond paragraph stays.');
  assert.strictEqual(question.a, 'One');
  assert.strictEqual(question.b, 'Two');
  assert.strictEqual(question.c, 'Three');
  assert.strictEqual(question.d, 'Four');
});

test('does not recognize a no-stem cloze row as a numbered question', () => {
  const questions = helper.parseAll('1. (a) One (b) Two (c) Three (d) Four');
  assert.strictEqual(questions.length, 1);
  assert.strictEqual(questions[0].num, null);
  assert(questions[0].flags.includes('question number missing'));
  assert(questions[0].flags.includes('question text missing or very short'));
});

test('adapter splits lowercase oral stems and keeps each rubric out of the options', () => {
  const text = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/region-lowercase-stems.txt'), 'utf8');
  const questions = helper.parseAll(text);
  assert.deepStrictEqual(questions.map(q => q.num), [1, 2, 3, 4, 5]);
  assert.strictEqual(questions[2].d, 'baked');
  assert.strictEqual(questions[3].a, 'plump');
  assert(questions[3].sectionInstruction.includes('consonant sound'));
  for (const question of questions) {
    assert(!/SECTION \d/.test(question.d), 'question ' + question.num + ' option D');
  }
});

test('adapter reports a trailing structural run instead of folding it into option D', () => {
  const text = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/region-footer-instruction.txt'), 'utf8');
  const questions = helper.parseAll(text);
  assert.strictEqual(questions[1].d, 'patients');
  const regions = helper.splitRegions(text).regions;
  assert.strictEqual(regions[regions.length - 1].text, 'END OF SECTION 1');
  assert.strictEqual(regions[regions.length - 1].from, null);
});

test('adapter keeps an unnumbered option block as its own question', () => {
  const text = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/region-orphan-number.txt'), 'utf8');
  const questions = helper.parseAll(text);
  assert.deepStrictEqual(questions.map(q => q.num), [null, 25, 26]);
  assert.strictEqual(questions[0].question, 'lump');
  assert.strictEqual(questions[1].d, 'signal');
});

test('adapter delegates every parser entry point to the canonical core', () => {
  const core = require('../src/parser/core.js');
  assert.strictEqual(helper.splitQuestions, core.splitQuestions);
  assert.strictEqual(helper.splitRegions, core.splitRegions);
  assert.strictEqual(helper.parseQuestion, core.parseQuestion);
  assert.strictEqual(helper.FIXES, core.FIXES);
});

test('helper fills Constant Text from the core contract', () => {
  const source = fs.readFileSync(path.join(__dirname, '../ocr_helper.js'), 'utf8');
  assert(source.includes("$('constant_text').value = q.constantText || ''"));
});

function browserHelperWithCore(options) {
  const result = loadHelperInBrowser(Object.assign({ parser: require('../src/parser/core.js') }, options || {}));
  assert.strictEqual(result.thrown, null);
  return result;
}

function persisted(result) {
  return {
    storage: Object.fromEntries(result.storage),
    session: Object.fromEntries(result.session)
  };
}

function loadHelperInBrowser(options) {
  const inserted = [];
  const radios = [0, 1, 2, 3].map((index) => ({ value: String(index), checked: true }));
  const submitHandlers = [];
  const timers = [];
  const form = {
    before(node) { inserted.push(node); },
    addEventListener(type, handler, capture) {
      if (type === 'submit') submitHandlers.push({ handler, capture: Boolean(capture) });
    },
    querySelectorAll(selector) {
      return selector === '[name=correct_option]' ? radios : [];
    },
    submit(event) {
      const e = event || {
        defaultPrevented: false,
        immediateStopped: false,
        preventDefault() { this.defaultPrevented = true; },
        stopImmediatePropagation() { this.immediateStopped = true; }
      };
      // At the target, capture and bubble listeners run in registration order.
      for (const item of submitHandlers) {
        if (e.immediateStopped) break;
        item.handler(e);
      }
      return e;
    }
  };
  const anchor = options.withForm === false ? null : { form };
  const fields = new Map();
  const storage = new Map(Object.entries(options.storage || {}));
  const session = new Map(Object.entries(options.session || {}));
  const errors = [];
  const document = {
    querySelector(selector) {
      if (selector === 'input[name=action][value=save_question]') return anchor;
      if (selector === '.admin-error' && options.withError) return { textContent: 'Duplicate question.' };
      return null;
    },
    getElementById(id) {
      if (!fields.has(id)) fields.set(id, { value: '', hidden: false, innerHTML: '', className: '' });
      return fields.get(id);
    },
    createElement() {
      return { className: '', id: '', textContent: '', innerHTML: '' };
    }
  };
  const sandbox = {
    window: { OCRParser: options.parser || null, __ocrBookmarklet: options.bookmarklet === true },
    document,
    location: { search: options.search || '' },
    localStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: (key) => storage.delete(key)
    },
    sessionStorage: {
      getItem: (key) => (session.has(key) ? session.get(key) : null),
      setItem: (key, value) => session.set(key, String(value)),
      removeItem: (key) => session.delete(key)
    },
    setTimeout(fn) { timers.push(fn); return timers.length; },
    clearTimeout(id) { if (id) timers[id - 1] = null; },
    fetch: options.fetch || (() => Promise.reject(new Error('unexpected fetch'))),
    FormData: function FormData(element) { this.form = element; },
    alert() {},
    console: { error(message) { errors.push(String(message)); } }
  };
  sandbox.window.window = sandbox.window;
  if (options.pageHelperSubmit) {
    // The live page's own helper listens first and writes the reload marker.
    submitHandlers.push({ handler: () => storage.set('ocrSubmitted', 'true'), capture: false });
  }
  vm.createContext(sandbox);
  const source = fs.readFileSync(path.join(__dirname, '../ocr_helper.js'), 'utf8');
  let thrown = null;
  try {
    vm.runInContext(source, sandbox, { filename: 'ocr_helper.js' });
  } catch (error) {
    thrown = error;
  }
  return {
    thrown, inserted, errors, fields, radios, form, storage, session, document,
    field: (id) => document.getElementById(id),
    runTimers() { timers.splice(0).forEach((fn) => { if (fn) fn(); }); }
  };
}

test('fails loudly when the browser parser global is missing', () => {
  const result = loadHelperInBrowser({ parser: null });
  assert(result.thrown, 'helper should throw when window.OCRParser is absent');
  assert(/OCR helper disabled/.test(result.thrown.message));
  assert(/window\.OCRParser/.test(result.thrown.message));
  assert.strictEqual(result.errors.length, 1);
  assert(/window\.OCRParser/.test(result.errors[0]));
  assert.strictEqual(result.inserted.length, 1);
  assert.strictEqual(result.inserted[0].id, 'ocr_error');
  assert(/OCR helper disabled/.test(result.inserted[0].textContent));
  assert(/not deployed/.test(result.inserted[0].textContent));
});

test('refuses a parser core whose version does not match the adapter', () => {
  const parser = Object.assign({}, require('../src/parser/core.js'), { version: '2.3.0' });
  const result = loadHelperInBrowser({ parser });
  assert(result.thrown, 'helper should throw on a version mismatch');
  assert(/2\.3\.0/.test(result.thrown.message));
  assert(result.thrown.message.indexOf(require('../src/parser/core.js').version) > -1);
  assert.strictEqual(result.errors.length, 1);
  assert.strictEqual(result.inserted.length, 1);
  assert.strictEqual(result.inserted[0].id, 'ocr_error');
});

test('logs without throwing when the admin form is absent', () => {
  const result = loadHelperInBrowser({ parser: null, withForm: false });
  assert.strictEqual(result.thrown, null);
  assert.strictEqual(result.errors.length, 1);
  assert(/window\.OCRParser/.test(result.errors[0]));
  assert.strictEqual(result.inserted.length, 0);
});

test('renders the paste panel when the core is present in the browser', () => {
  const result = loadHelperInBrowser({ parser: require('../src/parser/core.js') });
  assert.strictEqual(result.thrown, null);
  assert.strictEqual(result.errors.length, 0);
  assert.strictEqual(result.inserted.length, 1);
  assert(result.inserted[0].innerHTML.includes('ocr_input'));
  assert(result.inserted[0].innerHTML.includes('ocr_text'));
  assert(result.inserted[0].innerHTML.includes('ocr_load'));
});

test('deployed helper stays manual-submit only with no automation path', () => {
  const source = fs.readFileSync(path.join(__dirname, '../ocr_helper.js'), 'utf8');
  for (const forbidden of ['ocrAuto', 'autosave', 'dryRunProblems', 'saveInPlace', 'needsImage',
    'ocrBatchHistory', '__ocrBookmarklet', 'fetch(', 'ocr_title']) {
    assert.strictEqual(source.includes(forbidden), false, 'deployed helper must not contain ' + forbidden);
  }

  const result = browserHelperWithCore();
  const panel = result.inserted[0].innerHTML;
  assert.strictEqual(panel.includes('ocr_auto'), false, 'no Start autosave button');
  assert.strictEqual(panel.includes('ocr_progress'), false, 'no autosave progress bar');
  assert.strictEqual(panel.includes('ocr_title'), false, 'no bookmarklet title');
  assert(panel.includes('ans_clear'), 'the manual Clear saved key button is present');

  const text = fs.readFileSync(path.join(__dirname, 'fixtures/ocr-helper-civic-2026.txt'), 'utf8');
  result.field('ocr_text').value = text;
  result.field('ocr_load').onclick();
  assert(result.field('ocr_status').innerHTML.includes('Question 1 of 50'), 'the queue loads');
  assert.deepStrictEqual(result.radios.map((radio) => radio.checked), [false, false, false, false]);
  assert.strictEqual(result.storage.has('ansKey'), false, 'no key is stored for a keyless paste');
  assert.strictEqual(result.session.size, 0, 'no paste session state is written');
});

test('deployed helper keeps the reviewed manual submit marker only', () => {
  const text = fs.readFileSync(path.join(__dirname, 'fixtures/ocr-helper-civic-2026.txt'), 'utf8');
  const first = browserHelperWithCore();
  first.field('ocr_text').value = text;
  first.field('ocr_load').onclick();
  assert(/Question 1 of 50/.test(first.field('ocr_status').innerHTML));
  first.form.submit();
  assert.deepStrictEqual(Object.keys(Object.fromEntries(first.storage.keys ? first.storage : [])).sort(),
    ['ocrMeta', 'ocrQueue', 'ocrSubmitted']);

  const second = browserHelperWithCore(persisted(first));
  assert(/Question 2 of 50/.test(second.field('ocr_status').innerHTML), 'reload advances the queue');
  assert.strictEqual(second.storage.has('ocrSubmitted'), false, 'submit marker consumed');
  assert(second.field('question_text').value.startsWith('National consciousness'), 'question 2 filled');
  assert.deepStrictEqual(second.radios.map((radio) => radio.checked), [false, false, false, false]);
});

test('keeps a complete mixed-case parenthesized A-D set inside the option boundaries', () => {
  const question = helper.parseQuestion({
    num: 4,
    text: 'Which is correct? (a) Alpha (a) notation stays in option A (B) Bravo (c) Charlie (D) Delta'
  });
  assert.strictEqual(question.question, 'Which is correct?');
  assert.deepStrictEqual([question.a, question.b, question.c, question.d],
    ['Alpha (a) notation stays in option A', 'Bravo', 'Charlie', 'Delta']);
  assert.deepStrictEqual(question.flags, []);
});

test('exported parseAll keeps a complete mixed-case parenthesized A-D set', () => {
  const questions = helper.parseAll(
    '1. Which is correct? (a) Alpha (a) notation stays in option A (B) Bravo (c) Charlie (D) Delta');
  assert.strictEqual(questions.length, 1);
  assert.strictEqual(questions[0].question, 'Which is correct?');
  assert.deepStrictEqual([questions[0].a, questions[0].b, questions[0].c, questions[0].d],
    ['Alpha (a) notation stays in option A', 'Bravo', 'Charlie', 'Delta']);
  assert.deepStrictEqual(questions[0].flags, []);
});

test('keeps an opposite-case selected A repeat inside option A', () => {
  const question = helper.parseQuestion({
    num: 5,
    text: 'Which is correct? (a) Alpha (A) notation stays in option A (B) Bravo (C) Charlie (D) Delta'
  });
  assert.strictEqual(question.question, 'Which is correct?');
  assert.deepStrictEqual([question.a, question.b, question.c, question.d],
    ['Alpha (A) notation stays in option A', 'Bravo', 'Charlie', 'Delta']);
  assert.deepStrictEqual(question.flags, []);
});

test('exported parseAll keeps an opposite-case selected A repeat inside option A', () => {
  const questions = helper.parseAll(
    '1. Which is correct? (a) Alpha (A) notation stays in option A (B) Bravo (C) Charlie (D) Delta');
  assert.strictEqual(questions.length, 1);
  assert.strictEqual(questions[0].question, 'Which is correct?');
  assert.deepStrictEqual([questions[0].a, questions[0].b, questions[0].c, questions[0].d],
    ['Alpha (A) notation stays in option A', 'Bravo', 'Charlie', 'Delta']);
  assert.deepStrictEqual(questions[0].flags, []);
});

test('exported parseAll keeps an opposite-case selected B/C/D repeat inside its option', () => {
  const vectors = [
    ['(A) Alpha (b) Bravo (B) notation stays in option B (C) Charlie (D) Delta',
      'Alpha', 'Bravo (B) notation stays in option B', 'Charlie', 'Delta'],
    ['(A) Alpha (B) Bravo (c) Charlie (C) notation stays in option C (D) Delta',
      'Alpha', 'Bravo', 'Charlie (C) notation stays in option C', 'Delta'],
    ['(A) Alpha (B) Bravo (C) Charlie (d) Delta (D) notation stays in option D',
      'Alpha', 'Bravo', 'Charlie', 'Delta (D) notation stays in option D']
  ];
  for (const vector of vectors) {
    const questions = helper.parseAll('1. Which is correct? ' + vector[0]);
    assert.strictEqual(questions.length, 1);
    assert.strictEqual(questions[0].question, 'Which is correct?');
    assert.deepStrictEqual([questions[0].a, questions[0].b, questions[0].c, questions[0].d],
      vector.slice(1), vector[0]);
    assert.deepStrictEqual(questions[0].flags, [], vector[0] + ' flags');
  }
});

// Real Load path: the browser helper source is executed, the Load button is
// clicked, and the native form/storage/status are read back.
function loadThroughForm(text) {
  const result = loadHelperInBrowser({ parser: require('../src/parser/core.js') });
  assert.strictEqual(result.thrown, null);
  result.document.getElementById('ocr_text').value = text;
  result.document.getElementById('ocr_load').onclick();
  return result;
}

function formState(result) {
  const value = (id) => result.document.getElementById(id).value;
  return {
    question: value('question_text'),
    a: value('option_a'),
    b: value('option_b'),
    c: value('option_c'),
    d: value('option_d'),
    status: result.document.getElementById('ocr_status').innerHTML,
    queue: JSON.parse(result.storage.get('ocrQueue'))
  };
}

function readFixtureInput(name) {
  return fs.readFileSync(path.join(__dirname, '../fixtures/inputs', name + '.txt'), 'utf8');
}

test('Load fills the native form for every supplied region fixture', () => {
  const vectors = [
    { name: 'region-lowercase-stems', count: 5, question: 'lout', d: 'crowd' },
    { name: 'region-orphan-number', count: 3, question: 'lump', d: 'limber' },
    { name: 'region-preamble-paragraphs', count: 2, question: 'Why did nobody notice the teacher?', d: 'She left early.' },
    { name: 'region-footer-instruction', count: 2, question: 'The teacher spoke ______.', d: 'louder' }
  ];
  for (const vector of vectors) {
    const state = formState(loadThroughForm(readFixtureInput(vector.name)));
    assert.strictEqual(state.queue.items.length, vector.count, vector.name + ' queue');
    assert.strictEqual(state.queue.i, 0, vector.name + ' index');
    assert.strictEqual(state.question, vector.question, vector.name + ' question');
    assert.strictEqual(state.d, vector.d, vector.name + ' option D');
    assert(/Question 1 of \d+/.test(state.status), vector.name + ' status');
  }
});

test('Load walks the queue with Skip and fills every item', () => {
  const result = loadThroughForm(readFixtureInput('region-preamble-paragraphs'));
  assert.strictEqual(formState(result).question, 'Why did nobody notice the teacher?');
  result.document.getElementById('ocr_skip').onclick();
  const second = formState(result);
  assert.strictEqual(second.queue.i, 1);
  assert.strictEqual(second.question, 'Where did she place the books?');
  assert.strictEqual(second.d, 'In the bag');
  assert(/Question 2 of 2/.test(second.status));
});

test('Load keeps a mid-stream unnumbered block out of the previous option D', () => {
  const state = formState(loadThroughForm(readFixtureInput('region-midstream-orphan')));
  assert.strictEqual(state.queue.items.length, 3);
  assert.deepStrictEqual(state.queue.items.map((item) => item.num), [24, null, 25]);
  assert.strictEqual(state.question, 'first question here');
  assert.strictEqual(state.d, 'old-d');
  assert(!state.d.includes('lump'), 'option D must not take the orphan block');
});

test('Load removes a mid-stream section heading from the previous option D', () => {
  const text = readFixtureInput('region-midstream-heading');
  const state = formState(loadThroughForm(text));
  assert.strictEqual(state.queue.items.length, 2);
  assert.strictEqual(state.question, 'Which is correct?');
  assert.strictEqual(state.d, 'Four');
  assert(!/SECTION 2|According to Matthew/.test(state.d), 'option D must stay clean');
  assert(!/SECTION 2|According to Matthew/.test(state.question), 'stem must stay clean');
});

test('Load keeps an inline option block clean when a heading and instruction follow', () => {
  const text = [
    '1. Which is correct? A) One B) Two C) Three D) Four',
    'SECTION 2:',
    'According to Matthew, choose the correct answer.',
    '2. Next question here',
    'A. aaa', 'B. bbb', 'C. ccc', 'D. ddd'
  ].join('\n');
  const state = formState(loadThroughForm(text));
  assert.strictEqual(state.queue.items.length, 2);
  assert.strictEqual(state.question, 'Which is correct?');
  assert.strictEqual(state.a, 'One');
  assert.strictEqual(state.d, 'Four');
  assert(!/SECTION 2|According to Matthew/.test(state.question + '\n' + state.d),
    'structural text must stay out of the native fields');
  assert(/SECTION 2:/.test(state.queue.items[1].sectionInstruction), 'heading owns the next stem');
  assert(/According to Matthew/.test(state.queue.items[1].sectionInstruction), 'instruction owns the next stem');
  assert.deepStrictEqual(state.queue.items[0].flags, [], 'clean inline layout needs no advisory flag');
});

test('Load keeps a spaced dotted initialism in the stem', () => {
  const text = fs.readFileSync(path.join(__dirname, 'fixtures/ocr-helper-spaced-initialism.txt'), 'utf8');
  const state = formState(loadThroughForm(text));
  assert.strictEqual(state.queue.items.length, 1);
  assert.strictEqual(state.question, 'The quotation was based on C. I. F. Lagos terms');
  assert.strictEqual(state.a, 'free on board');
  assert.strictEqual(state.c, 'carriage paid');
  assert.strictEqual(state.d, 'cash on delivery');
  assert.deepStrictEqual(state.queue.items[0].flags, []);
});

test('Load keeps trailing stem initials out of every option field', () => {
  const text = fs.readFileSync(path.join(__dirname, 'fixtures/ocr-helper-spaced-initialism-boundaries.txt'), 'utf8');
  const result = loadThroughForm(text);
  const first = formState(result);
  assert.strictEqual(first.queue.items.length, 2);
  assert.strictEqual(first.question, 'Who is John F.');
  assert.strictEqual(first.a, 'Kennedy');
  assert.strictEqual(first.b, 'Adams (option A. wrong)');
  assert.strictEqual(first.d, 'Doe');
  assert.deepStrictEqual(first.queue.items[0].flags, []);
  result.document.getElementById('ocr_skip').onclick();
  const second = formState(result);
  assert.strictEqual(second.question, 'Which refers to C. I. F.');
  assert.strictEqual(second.a, 'cost insurance freight');
  assert.strictEqual(second.b, 'free on board');
  assert.strictEqual(second.d, 'cash on delivery');
  assert.deepStrictEqual(second.queue.items[1].flags, []);
});

test('Load keeps a wrapped option label and a stem initialism out of the fields', () => {
  const text = fs.readFileSync(path.join(__dirname, 'fixtures/ocr-helper-spaced-initialism-wrapped-boundaries.txt'), 'utf8');
  const result = loadThroughForm(text);
  const first = formState(result);
  assert.strictEqual(first.queue.items.length, 2);
  assert.strictEqual(first.question, 'Who is John F.');
  assert.strictEqual(first.a, 'Kennedy');
  assert.strictEqual(first.b, 'Adams (option A. wrong)');
  assert.strictEqual(first.d, 'Doe');
  assert.deepStrictEqual(first.queue.items[0].flags, []);
  result.document.getElementById('ocr_skip').onclick();
  const second = formState(result);
  assert.strictEqual(second.question, 'This happened in A. D.');
  assert.strictEqual(second.a, '70');
  assert.strictEqual(second.b, '80');
  assert.strictEqual(second.d, '100');
  assert.deepStrictEqual(second.queue.items[1].flags, []);
});

test('Load keeps a complete mixed-case parenthesized A-D set in the native form', () => {
  const state = formState(loadThroughForm(
    '1. Which is correct? (a) Alpha (a) notation stays in option A (B) Bravo (c) Charlie (D) Delta'));
  assert.strictEqual(state.queue.items.length, 1);
  assert.strictEqual(state.question, 'Which is correct?');
  assert.strictEqual(state.a, 'Alpha (a) notation stays in option A');
  assert.strictEqual(state.b, 'Bravo');
  assert.strictEqual(state.c, 'Charlie');
  assert.strictEqual(state.d, 'Delta');
  assert(!/missing/.test(state.status), 'status must not report a missing option');
  assert.deepStrictEqual(state.queue.items[0].flags, []);
});

test('Load keeps an opposite-case selected A repeat inside option A', () => {
  const state = formState(loadThroughForm(
    '1. Which is correct? (a) Alpha (A) notation stays in option A (B) Bravo (C) Charlie (D) Delta'));
  assert.strictEqual(state.queue.items.length, 1);
  assert.strictEqual(state.question, 'Which is correct?');
  assert.strictEqual(state.a, 'Alpha (A) notation stays in option A');
  assert.strictEqual(state.b, 'Bravo');
  assert.strictEqual(state.c, 'Charlie');
  assert.strictEqual(state.d, 'Delta');
  assert(!/missing/.test(state.status), 'status must not report a missing option');
  assert.deepStrictEqual(state.queue.items[0].flags, []);
});

test('Load keeps an opposite-case selected B/C/D repeat inside its option', () => {
  const vectors = [
    ['(A) Alpha (b) Bravo (B) notation stays in option B (C) Charlie (D) Delta',
      'Alpha', 'Bravo (B) notation stays in option B', 'Charlie', 'Delta'],
    ['(A) Alpha (B) Bravo (c) Charlie (C) notation stays in option C (D) Delta',
      'Alpha', 'Bravo', 'Charlie (C) notation stays in option C', 'Delta'],
    ['(A) Alpha (B) Bravo (C) Charlie (d) Delta (D) notation stays in option D',
      'Alpha', 'Bravo', 'Charlie', 'Delta (D) notation stays in option D']
  ];
  for (const vector of vectors) {
    const state = formState(loadThroughForm('1. Which is correct? ' + vector[0]));
    assert.strictEqual(state.queue.items.length, 1);
    assert.strictEqual(state.question, 'Which is correct?');
    assert.deepStrictEqual([state.a, state.b, state.c, state.d], vector.slice(1), vector[0]);
    assert(!/missing/.test(state.status), 'status must not report a missing option');
    assert.deepStrictEqual(state.queue.items[0].flags, [], vector[0] + ' flags');
  }
});

test('Load keeps shared stimulus text out of every saveable field', () => {
  const text = [
    '1. Which option is right?',
    'A. One', 'B. Two', 'C. Three', 'D. Four',
    'Use the information below to answer questions 2 and 3',
    'Total: 5',
    'Balance: 3',
    '2. Which option comes next?',
    'A. Five', 'B. Six', 'C. Seven', 'D. Eight'
  ].join('\n');
  const result = loadThroughForm(text);
  const state = formState(result);
  assert.strictEqual(state.question, 'Which option is right?');
  assert.strictEqual(state.d, 'Four');
  const fields = ['question_text', 'option_a', 'option_b', 'option_c', 'option_d']
    .map((id) => result.document.getElementById(id).value).join('\n');
  assert(!/Total: 5|Balance: 3|Use the information/.test(fields), 'stimulus lines must not reach the form');
});

test('Load leaves E/F text out of the native four-option form', () => {
  const result = loadThroughForm('1. Which option is right? A. One B. Two C. Three D. Four E. Five F. Six');
  const state = formState(result);
  assert.strictEqual(state.question, 'Which option is right?');
  assert.strictEqual(state.d, 'Four');
  const fields = ['question_text', 'option_a', 'option_b', 'option_c', 'option_d']
    .map((id) => result.document.getElementById(id).value).join('\n');
  assert(!/Five|Six/.test(fields), 'E/F text must not reach the form');
  assert(state.queue.items[0].flags.includes('E/F options present'), 'E/F stays advisory');
});

test('Load does not preselect a correct-answer radio without a key', () => {
  const result = loadThroughForm(readFixtureInput('region-lowercase-stems'));
  assert.strictEqual(result.document.getElementById('question_text').value, 'lout');
  assert.strictEqual(result.document.getElementById('option_a').value, 'cow');
  assert.deepStrictEqual(result.radios.map((radio) => radio.checked), [false, false, false, false]);
});

test('parseAll drops a trailing divider or answer-key footer from Option D', () => {
  // BLOCK-34: the manual adapter parses one paste without section filtering.
  const base = '19. CR27 One question about the ledger entry in A. D.?\nA. Six units\nB. Seven units\nC. Eight units\nD. Nine units';
  const expected = {
    question: 'CR27 One question about the ledger entry in A. D.?',
    a: 'Six units', b: 'Seven units', c: 'Eight units', d: 'Nine units'
  };
  for (const suffix of ['\n========', '\n=== ANSWER KEY ===\n19. A']) {
    const items = helper.parseAll(base + suffix);
    assert.strictEqual(items.length, 1, 'one question');
    assert.deepStrictEqual(
      { question: items[0].question, a: items[0].a, b: items[0].b, c: items[0].c, d: items[0].d },
      expected
    );
    assert.deepStrictEqual(items[0].flags, [], 'no advisory flag');
  }
  assert.strictEqual(helper.parseAll(base)[0].d, 'Nine units', 'the no-footer control is unchanged');
});

test('helper suite executes the real exported parseAll', () => {
  assert.strictEqual(typeof helper.parseAll, 'function');
  const source = fs.readFileSync(path.join(__dirname, 'ocr-helper.js'), 'utf8');
  assert(!/function parseAll\s*\(/.test(source), 'no copied parseAll orchestration');
  const text = readFixtureInput('region-midstream-orphan');
  assert.deepStrictEqual(helper.parseAll(text).map((item) => item.num), [24, null, 25]);
  assert.deepStrictEqual(helper.parseAll(text), require('../src/parser/core.js').parsePaste(text).items);
});

test('Load handles PC04 V9, V9-ctrl, V6, V10, V11, V11-ctrl, adv-bank, and PC05 boundaries and fills each item Constant Text', () => {
  const O = 'A. one\nB. two\nC. three\nD. four';
  const H = '19. Which statement is correct?\n' + O;
  const suffix = [20, 21, 22, 23, 24, 25, 26]
    .map(n => n + '. Which of the following is correct here?\n' + O)
    .join('\n\n');
  const full = prefix => prefix + '\n\n' + suffix;

  const rangeCases = [
    ['V9', '20 to 22, 25 in the local currency was deposited.', [20, 21, 22]],
    ['V9-ctrl', '20 to 22, 25 in the section below.', [20, 21, 22, 25]],
    ['V6', '20 to 22, 25 in cash was deposited.', [20, 21, 22]],
    ['V6-ctrl', '20, 22 in the section below.', [20, 22]],
    ['V10', '20 to 22, 25 in the table is the cash deposit.', [20, 21, 22]],
    ['V11', '20 to 22, 25 in the same section.', [20, 21, 22, 25]],
    ['V11-ctrl', '20 to 22, 25 in this section.', [20, 21, 22, 25]],
    ['adv-bank', '20 to 22, 25 in the bank was deposited.', [20, 21, 22]],
    ['BLOCK-19-neg', '20 to 22, 25 in the table above is the cash deposit.', [20, 21, 22]],
    ['BLOCK-19-pos', '20 to 22, 25 in the table above.', [20, 21, 22, 25]],
    ['BLOCK-20-bad', '20 to 2023.', []],
    ['BLOCK-20-one', '20.', [20]]
  ];
  for (const [label, clause, wantNums] of rangeCases) {
    const paste = full(H + '\n\nUse the diagram below to answer questions ' + clause + '\n[image]');
    const state = formState(loadThroughForm(paste));
    assert.strictEqual(state.question, 'Which statement is correct?', label + ' stem');
    assert.strictEqual(state.d, 'four', label + ' clean Q19.D');
    assert.deepStrictEqual(state.queue.items[0].flags, [], label + ' flags');
    assert.deepStrictEqual(state.queue.items[0].stimuli[0].nums, wantNums, label + ' source range');
  }

  for (const [fixtureId, wantFirstD, wantNums] of [
    ['new-edge-image-intro-marker', 'imposition of embargo', [20, 21, 22]],
    ['new-edge-inter-question-text', 'a delivery note', [20, 21]],
    ['new-edge-inter-question-diagram', 'credit transfer.', [21, 22, 23]],
    ['new-edge-anchored-option-wrap', 'Undergoing mentorship under prominent political leaders', [20, 21, 22]]
  ]) {
    const raw = readFixtureInput(fixtureId);
    const result = loadThroughForm(raw);
    const state = formState(result);
    assert.strictEqual(state.d, wantFirstD, fixtureId + ' first D');
    const stimItem = state.queue.items.find(item => Array.isArray(item.stimuli) && item.stimuli.length);
    assert.deepStrictEqual(stimItem.stimuli[0].nums, wantNums, fixtureId + ' nums');
  }

  // D-116: the leading shared body fills Constant Text, and an in-stem [missing text] stays advisory-only.
  const leadingMissing = [
    'Use the information below to answer questions 1 and 2.',
    'Opening balance [missing text]',
    'Closing stock unknown',
    '',
    '1. First clean question stem here?',
    O,
    '',
    '2. Second clean question stem here?',
    O
  ].join('\n');
  const leadRes = loadThroughForm(leadingMissing);
  assert.strictEqual(leadRes.document.getElementById('constant_text').value,
    'Opening balance [missing text]\nClosing stock unknown', 'BLOCK-16 manual fills the shared Constant Text');
  const stemMissing = [
    '1. First question [missing text] stem here?',
    O
  ].join('\n');
  const stemRes = loadThroughForm(stemMissing);
  const stemState = formState(stemRes);
  assert(stemState.queue.items[0].flags.includes(require('../src/parser/core.js').MISSING_TEXT_FLAG), 'BLOCK-16 manual in-stem advisory flag');
  assert.strictEqual(stemRes.document.getElementById('constant_text').value, '', 'BLOCK-16 manual still leaves constant_text empty');
});

test('manual Load fills the passage body in Constant Text and clears it on standalone items', () => {
  const passage = [
    'PASSAGE I',
    'Read the passage below and answer questions 11 and 12.',
    'The body only line.',
    '',
    '11. First linked question? (a) One (b) Two (c) Three (d) Four',
    '12. Second linked question? (a) One (b) Two (c) Three (d) Four'
  ].join('\n');
  const result = loadThroughForm(passage);
  const state = JSON.parse(result.storage.get('ocrQueue'));
  assert.strictEqual(result.document.getElementById('constant_text').value, 'The body only line.');
  assert.strictEqual(state.items[0].constantText, 'The body only line.', 'core contract matches the field');
  assert.strictEqual(state.items[1].constantText, 'The body only line.', 'second linked item');
  assert.strictEqual(result.document.getElementById('question_text').value, 'First linked question?');

  const standalone = loadThroughForm('13. Standalone question here? (a) One (b) Two (c) Three (d) Four');
  assert.strictEqual(standalone.document.getElementById('constant_text').value, '', 'standalone clears Constant Text');
  assert.strictEqual(JSON.parse(standalone.storage.get('ocrQueue')).items[0].constantText, undefined);

  const clozeText = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/sample-cloze-section6.txt'), 'utf8');
  const clozeResult = loadThroughForm(clozeText);
  const clozeState = JSON.parse(clozeResult.storage.get('ocrQueue'));
  assert.strictEqual(clozeResult.document.getElementById('constant_text').value, clozeState.items[0].constantText);
  assert(clozeResult.document.getElementById('constant_text').value.includes('[[gap:71]]'), 'cloze body keeps its gap marker');
  assert.strictEqual(clozeResult.document.getElementById('constant_text').value.includes('numbered gaps'), false);
});

test('manual Load applies a combined answer key and collapses an E answer into Option D', () => {
  const combined = [
    '1. First keyed question?',
    'A. one', 'B. two', 'C. three', 'D. four',
    '',
    '2. Second keyed question?',
    'A. one', 'B. two', 'C. three', 'D. four', 'E. five',
    '',
    '=== ANSWER KEY ===',
    '1. B',
    '2. E'
  ].join('\n');
  const result = loadThroughForm(combined);
  assert.strictEqual(result.document.getElementById('question_text').value, 'First keyed question?');
  assert.deepStrictEqual(result.radios.map((radio) => radio.checked), [false, true, false, false]);
  assert(result.document.getElementById('ans_msg').textContent.includes('ticked Option B'));
  const stored = Object.fromEntries(result.storage);
  assert.deepStrictEqual(JSON.parse(stored.ansKey), { 1: 'B', 2: 'E' });
  assert.deepStrictEqual(JSON.parse(stored.ansKeyConflicts), []);
  assert.strictEqual(JSON.parse(stored.ansKeyBatch), JSON.parse(stored.ocrQueue).batchId);

  result.document.getElementById('ocr_skip').onclick();
  assert.strictEqual(result.document.getElementById('question_text').value, 'Second keyed question?');
  assert.strictEqual(result.document.getElementById('option_d').value, 'five');
  assert.deepStrictEqual(result.radios.map((radio) => radio.checked), [false, false, false, true]);
  assert(result.document.getElementById('ans_msg').textContent.includes('placed in Option D'));
});

test('manual Load applies a key-only paste to the active queue and clears it', () => {
  const questions = [
    '1. First queue question?',
    'A. one', 'B. two', 'C. three', 'D. four',
    '',
    '2. Second queue question?',
    'A. one', 'B. two', 'C. three', 'D. four'
  ].join('\n');
  const result = loadThroughForm(questions);
  assert.strictEqual(result.storage.has('ansKey'), false, 'a keyless paste clears any stored key');
  assert.deepStrictEqual(result.radios.map((radio) => radio.checked), [false, false, false, false]);

  result.document.getElementById('ocr_text').value = '=== ANSWER KEY ===\n1. C\n2. A';
  result.document.getElementById('ocr_load').onclick();
  const queue = JSON.parse(result.storage.get('ocrQueue'));
  assert.strictEqual(queue.items.length, 2, 'the question queue is kept');
  assert.strictEqual(queue.i, 0, 'the active question is kept');
  assert.strictEqual(result.document.getElementById('question_text').value, 'First queue question?');
  assert.deepStrictEqual(result.radios.map((radio) => radio.checked), [false, false, true, false]);
  assert.strictEqual(JSON.parse(result.storage.get('ansKeyBatch')), queue.batchId);
  assert(result.document.getElementById('ocr_status').innerHTML.includes('Question 1 of 2'));

  result.document.getElementById('ans_clear').onclick();
  for (const name of ['ansKey', 'ansKeyBatch', 'ansKeyConflicts']) {
    assert.strictEqual(result.storage.has(name), false, name + ' is cleared');
  }
  assert.deepStrictEqual(result.radios.map((radio) => radio.checked), [false, false, false, false]);
  assert.strictEqual(result.document.getElementById('ans_msg').textContent, 'Key cleared.');
});

test('manual Load reports the leading-caption missing-text advisory (BLOCK-29)', () => {
  const core = require('../src/parser/core.js');
  const text = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/leading-caption-missing-text.txt'), 'utf8');
  const items = helper.parseAll(text);
  assert.strictEqual(items.length, 2);
  for (const item of items) {
    assert.deepStrictEqual(item.flags, [core.MISSING_TEXT_FLAG], 'book number ' + item.num + ' flags');
    assert.strictEqual(item.a, 'Cost insurance and freight');
    assert.strictEqual(item.d, 'Freight only');
  }
});

test('manual Load keeps the inline D boundary ahead of a wrapped repeat (BLOCK-40)', () => {
  const text = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/wrapped-option-d-repeat.txt'), 'utf8');
  const item = helper.parseAll(text)[0];
  assert.deepStrictEqual(
    { question: item.question, a: item.a, b: item.b, c: item.c, d: item.d },
    {
      question: 'Which word order is correct?',
      a: 'Ninety',
      b: 'Eighty',
      c: 'Seventy',
      d: 'The notation D ) stays in Option D'
    }
  );
  assert.deepStrictEqual(item.flags, [], 'no duplicate-letter advisory');
});

test('manual Load keeps a bracketed option mention as text (BLOCK-42)', () => {
  const text = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/wrapped-option-c-mention.txt'), 'utf8');
  const item = helper.parseAll(text)[0];
  assert.deepStrictEqual(
    { question: item.question, a: item.a, b: item.b, c: item.c, d: item.d },
    {
      question: 'What was agreed in A. D.',
      a: 'Ninety',
      b: 'Eighty',
      c: 'Seventy (see D. note)',
      d: 'Sixty'
    }
  );
  assert.deepStrictEqual(item.flags, [], 'no duplicate-letter advisory');
});

test('manual Load keeps a parenthetical option reference inside its option (LF01)', () => {
  const item = helper.parseAll('1. This happened in A. D.\nA. 70 (see C.)\nB. 80\nC. 90\nD. 100')[0];
  assert.deepStrictEqual(
    { question: item.question, a: item.a, b: item.b, c: item.c, d: item.d },
    {
      question: 'This happened in A. D.',
      a: '70 (see C.)',
      b: '80',
      c: '90',
      d: '100'
    }
  );
  assert.deepStrictEqual(item.flags, [], 'no section-heading advisory from the reference');
});

test('manual Load routes a governed Roman-numeral list to constantText (LF01)', () => {
  const items = helper.parseAll(fs.readFileSync(path.join(__dirname, 'fixtures/regressed-bug-civic.txt'), 'utf8'));
  const list = 'I. HIV/AIDS\nII. Law and order\nIII. Political apathy\nIV. Human trafficking\n'
    + 'V. Popular participation\nVI. Responsible parenting\nVII. Fundamental human right';
  for (const num of [8, 9, 10, 11]) {
    const item = items.find(entry => entry.num === num);
    assert.strictEqual(item.constantText, list, 'Q' + num + ' constantText');
    assert.strictEqual(item.sectionInstruction, 'WASSCE CIVIC EDUCATION 2070\nOBJECTIVE QUESTIONS',
      'Q' + num + ' sectionInstruction');
  }
});

test('manual Load keeps the compact answer key out of Option D (LF01 BLOCK-1)', () => {
  const text = fs.readFileSync(path.join(__dirname, 'fixtures/regressed-bug-civic.txt'), 'utf8');
  const items = helper.parseAll(text);
  assert.strictEqual(items.length, 11);
  const q11 = items.find(item => item.num === 11);
  assert.deepStrictEqual(
    { question: q11.question, a: q11.a, b: q11.b, c: q11.c, d: q11.d },
    {
      question: 'The major reasons for citizens reorientation in civic education are',
      a: 'II and V',
      b: 'III and V',
      c: 'VI and VII',
      d: 'I and II'
    }
  );
  assert.deepStrictEqual(q11.flags, [], 'no footer flag');
  assert.strictEqual(q11.constantText.includes('OBJECTIVE ANSWERS'), false, 'key heading dropped');
  assert.strictEqual(q11.constantText.includes('1. A'), false, 'key footer dropped');
  const helperKeys = Object.keys(q11).filter(key => /^(key|ans|answer)/i.test(key));
  assert.deepStrictEqual(helperKeys, [], 'helper holds no answer-key field');
});

test('manual Load keeps the real A-D boundaries on the B2 and (see X.) layouts (LF01 BLOCK-2, BLOCK-3)', () => {
  const vectors = [
    ['1. Pick one\nA. Vitamin C.\nB. Rich in B. vitamins (see D.)\nC. other\nD. none',
      'Pick one', ['Vitamin C.', 'Rich in B. vitamins (see D.)', 'other', 'none']],
    ['1. Pick the correct answer a. one (see C.) b. two c. three d. four',
      'Pick the correct answer', ['one (see C.)', 'two', 'three', 'four']],
    ['1. Pick the correct answer a. one (see c.) b. two c. three d. four',
      'Pick the correct answer', ['one (see c.)', 'two', 'three', 'four']],
    ['1. Pick the correct answer\nA. one (see\nC.)\nB. two\nC. three\nD. four',
      'Pick the correct answer', ['one (see C.)', 'two', 'three', 'four']],
    ['1. The best alternative (see\nC.) is\nA. one\nB. two\nC. three\nD. four',
      'The best alternative (see C.) is', ['one', 'two', 'three', 'four']]
  ];
  const forbidden = [
    'option A missing', 'option B missing', 'option C missing', 'option D missing',
    'a letter appears twice (merged questions?)',
    'option A contains section heading or instruction',
    'option B contains section heading or instruction',
    'option C contains section heading or instruction',
    'option D contains section heading or instruction'
  ];
  for (const [text, question, options] of vectors) {
    const item = helper.parseAll(text)[0];
    assert.deepStrictEqual(
      { question: item.question, a: item.a, b: item.b, c: item.c, d: item.d },
      { question, a: options[0], b: options[1], c: options[2], d: options[3] },
      text
    );
    for (const flag of forbidden) {
      assert.strictEqual(item.flags.includes(flag), false, text + ' :: ' + flag);
    }
  }
});

test('manual Load keeps the governed list through a caption, blank line, or leading paste (LF01 BLOCK-4)', () => {
  const civic = fs.readFileSync(path.join(__dirname, 'fixtures/regressed-bug-civic.txt'), 'utf8');
  const list = 'I. HIV/AIDS\nII. Law and order\nIII. Political apathy\nIV. Human trafficking\n'
    + 'V. Popular participation\nVI. Responsible parenting\nVII. Fundamental human right';
  const s1 = civic.replace('I. HIV/AIDS\n    II. Law and order', 'I. HIV/AIDS\n\n    II. LAW AND ORDER');
  const s2 = civic.replace('    I. HIV/AIDS', 'CIVIC EDUCATION TERMS\n    I. HIV/AIDS');
  const s3 = civic.slice(civic.indexOf('Carefully study'));
  const item = (text, num) => helper.parseAll(text).find(entry => entry.num === num);
  const blank = item(s1, 8);
  assert.strictEqual(blank.constantText,
    'I. HIV/AIDS\n\nII. LAW AND ORDER\nIII. Political apathy\nIV. Human trafficking\n'
    + 'V. Popular participation\nVI. Responsible parenting\nVII. Fundamental human right',
    'S1 keeps the blank line and case');
  assert.strictEqual(blank.sectionInstruction, 'WASSCE CIVIC EDUCATION 2070\nOBJECTIVE QUESTIONS');
  const caption = item(s2, 8);
  assert.strictEqual(caption.constantText, 'CIVIC EDUCATION TERMS\n' + list, 'S2 keeps the caption');
  assert.strictEqual(caption.sectionInstruction, 'WASSCE CIVIC EDUCATION 2070\nOBJECTIVE QUESTIONS');
  const leading = item(s3, 8);
  assert.strictEqual(leading.constantText, list, 'S3 leading paste keeps the list');
  assert.strictEqual(leading.sectionInstruction, undefined, 'S3 intro is not sectionInstruction');
  for (const text of [civic, s1, s2]) {
    assert.strictEqual(item(text, 7).d, 'Fair play', 'Q7-D unchanged');
  }
});

test('manual Load keeps a wrapped expression inside Option D (LF01 BLOCK-6)', () => {
  const wrapped = '19. Which expression is correct?\nA. Formula one\nB. Formula two\n'
    + 'C. Formula three\nD. The sum:\n    3 a + 2 b = 7';
  const items = helper.parseAll(wrapped);
  assert.strictEqual(items.length, 1);
  assert.deepStrictEqual(
    { question: items[0].question, a: items[0].a, b: items[0].b, c: items[0].c, d: items[0].d },
    {
      question: 'Which expression is correct?',
      a: 'Formula one',
      b: 'Formula two',
      c: 'Formula three',
      d: 'The sum: 3 a + 2 b = 7'
    }
  );
  assert.deepStrictEqual(items[0].flags, [], 'no key-footer advisory');
  const followed = helper.parseAll(wrapped + '\n\n20. Which statement is true?\nA. first\n'
    + 'B. second\nC. third\nD. fourth');
  assert.strictEqual(followed.length, 2);
  assert.strictEqual(followed[0].d, 'The sum: 3 a + 2 b = 7', 'wrapped option before Q20');
  assert.strictEqual(followed[1].d, 'fourth', 'Q20 unchanged');
});

test('manual Load keeps lowercase references ahead of a real boundary (LF01 BLOCK-7)', () => {
  const vectors = [
    ['1. Pick the correct answer a. one b. two (see c.) c. three d. four',
      'Pick the correct answer', ['one', 'two (see c.)', 'three', 'four']],
    ['1. Pick the correct answer\nA. one\nB. two (see\nc.)\nC. three\nD. four',
      'Pick the correct answer', ['one', 'two (see c.)', 'three', 'four']],
    ['1. Pick the correct answer (see a.) here a. one b. two c. three d. four',
      'Pick the correct answer (see a.) here', ['one', 'two', 'three', 'four']]
  ];
  for (const [text, question, options] of vectors) {
    const item = helper.parseAll(text)[0];
    assert.deepStrictEqual(
      { question: item.question, a: item.a, b: item.b, c: item.c, d: item.d },
      { question, a: options[0], b: options[1], c: options[2], d: options[3] },
      text
    );
    assert.deepStrictEqual(item.flags, [], text);
  }
});

test('manual Load binds a heading after a governed list to the following questions (LF01 BLOCK-8)', () => {
  const civic = fs.readFileSync(path.join(__dirname, 'fixtures/regressed-bug-civic.txt'), 'utf8');
  const list = 'I. HIV/AIDS\nII. Law and order\nIII. Political apathy\nIV. Human trafficking\n'
    + 'V. Popular participation\nVI. Responsible parenting\nVII. Fundamental human right';
  const items = helper.parseAll(civic.replace('VII. Fundamental human right',
    'VII. Fundamental human right\nOBJECTIVE QUESTIONS'));
  for (const num of [8, 9, 10, 11]) {
    const item = items.find(entry => entry.num === num);
    assert.strictEqual(item.constantText, list, 'Q' + num + ' keeps only the governed list');
    assert.strictEqual(item.sectionInstruction, 'OBJECTIVE QUESTIONS',
      'Q' + num + ' sectionInstruction');
  }
  assert.strictEqual(items.find(entry => entry.num === 7).d, 'Fair play', 'Q7-D unchanged');
  assert.strictEqual(items.find(entry => entry.num === 11).d, 'I and II', 'Q11-D unchanged');
});

test('manual Load splits a mixed-case real label behind an uppercase reference (LF01 BLOCK-9)', () => {
  const literal = '1. Pick the correct answer A. one B. two (see C.) c. three D. four';
  const items = helper.parseAll(literal);
  assert.deepStrictEqual(
    { question: items[0].question, a: items[0].a, b: items[0].b, c: items[0].c, d: items[0].d },
    { question: 'Pick the correct answer', a: 'one', b: 'two (see C.)', c: 'three', d: 'four' }
  );
  assert.deepStrictEqual(items[0].flags, []);
});

test('manual Load keeps a wrapped list continuation out of Constant Text (LF01 BLOCK-10)', () => {
  const civic = fs.readFileSync(path.join(__dirname, 'fixtures/regressed-bug-civic.txt'), 'utf8');
  const list = 'I. HIV/AIDS\nII. LAW\nAND ORDER\nIII. Political apathy\nIV. Human trafficking\n'
    + 'V. Popular participation\nVI. Responsible parenting\nVII. Fundamental human right';
  const items = helper.parseAll(civic.replace('    II. Law and order',
    '    II. LAW\n    AND ORDER'));
  for (const num of [8, 9, 10, 11]) {
    const item = items.find(entry => entry.num === num);
    assert.strictEqual(item.constantText, list, 'Q' + num + ' keeps both wrapped words');
    assert.strictEqual(item.sectionInstruction,
      'WASSCE CIVIC EDUCATION 2070\nOBJECTIVE QUESTIONS', 'Q' + num + ' sectionInstruction');
  }
});

test('manual Load binds a leading after-list heading to the covered questions (LF01 BLOCK-11)', () => {
  const civic = fs.readFileSync(path.join(__dirname, 'fixtures/regressed-bug-civic.txt'), 'utf8');
  const list = 'I. HIV/AIDS\nII. Law and order\nIII. Political apathy\nIV. Human trafficking\n'
    + 'V. Popular participation\nVI. Responsible parenting\nVII. Fundamental human right';
  const inserted = civic.replace('    VII. Fundamental human right\n',
    '    VII. Fundamental human right\nOBJECTIVE QUESTIONS\n');
  const items = helper.parseAll(inserted.slice(inserted.indexOf('Carefully study')));
  for (const num of [8, 9, 10, 11]) {
    const item = items.find(entry => entry.num === num);
    assert.strictEqual(item.constantText, list, 'Q' + num + ' keeps only the seven list lines');
    assert.strictEqual(item.sectionInstruction, 'OBJECTIVE QUESTIONS', 'Q' + num + ' sectionInstruction');
  }
  const plain = helper.parseAll(civic.slice(civic.indexOf('Carefully study')));
  assert.strictEqual(plain.find(entry => entry.num === 8).constantText, list, 'S3 control keeps the list');
  assert.strictEqual(plain.find(entry => entry.num === 8).sectionInstruction, undefined,
    'S3 control has no sectionInstruction');
});

test('manual Load keeps an all-caps final list entry in a leading paste (LF01 BLOCK-12)', () => {
  const civic = fs.readFileSync(path.join(__dirname, 'fixtures/regressed-bug-civic.txt'), 'utf8');
  const list = 'I. HIV/AIDS\nII. Law and order\nIII. Political apathy\nIV. Human trafficking\n'
    + 'V. Popular participation\nVI. Responsible parenting\nVII. FUNDAMENTAL HUMAN RIGHT';
  const upper = civic.replace('VII. Fundamental human right', 'VII. FUNDAMENTAL HUMAN RIGHT');
  const partial = upper.slice(upper.indexOf('Carefully study'));

  const items = helper.parseAll(partial);
  for (const num of [8, 9, 10, 11]) {
    const item = items.find(entry => entry.num === num);
    assert.strictEqual(item.constantText, list, 'Q' + num + ' keeps the uppercase VII entry');
    assert.strictEqual(item.sectionInstruction, undefined, 'Q' + num + ' has no sectionInstruction');
    assert.deepStrictEqual(item.flags, [], 'Q' + num + ' flags');
  }

  const withHeading = helper.parseAll(partial.replace('VII. FUNDAMENTAL HUMAN RIGHT',
    'VII. FUNDAMENTAL HUMAN RIGHT\nOBJECTIVE QUESTIONS'));
  for (const num of [8, 9, 10, 11]) {
    const item = withHeading.find(entry => entry.num === num);
    assert.strictEqual(item.constantText, list, 'Q' + num + ' + heading keeps the entry');
    assert.strictEqual(item.sectionInstruction, 'OBJECTIVE QUESTIONS',
      'Q' + num + ' + heading sectionInstruction');
    assert.deepStrictEqual(item.flags, [], 'Q' + num + ' + heading flags');
  }

  const plain = helper.parseAll(civic.slice(civic.indexOf('Carefully study')));
  assert.strictEqual(plain.find(entry => entry.num === 8).constantText.split('\n').length, 7,
    'source-case S3 control keeps seven list lines');
});

test('LF02 BLOCK-1: visible Show paste box button enables mid-queue key-only paste', () => {
  const two = [
    '1. First active question?',
    'A. one', 'B. two', 'C. three', 'D. four',
    '',
    '2. Second active question?',
    'A. one', 'B. two', 'C. three', 'D. four'
  ].join('\n');
  for (const initialKey of ['', '\n\n=== ANSWER KEY ===\n1. A\n2. B']) {
    const result = loadThroughForm(two + initialKey);
    const initialQueue = JSON.parse(result.storage.get('ocrQueue'));
    const initialMeta = result.storage.get('ocrMeta');
    assert.strictEqual(result.field('ocr_input').hidden, true, 'paste box starts hidden when active');
    assert.strictEqual(result.field('ocr_show').hidden, false, 'Show paste box button is visible');

    result.field('ocr_show').onclick();
    assert.strictEqual(result.field('ocr_input').hidden, false, 'clicking Show paste box reveals input');

    result.field('ocr_text').value = '=== ANSWER KEY ===\n1. D\n2. C';
    result.field('ocr_load').onclick();
    const afterKey = JSON.parse(result.storage.get('ocrQueue'));
    assert.strictEqual(afterKey.batchId, initialQueue.batchId, 'batchId kept');
    assert.strictEqual(afterKey.i, 0, 'stays at Q1');
    assert.strictEqual(afterKey.items.length, 2, 'items kept');
    assert.strictEqual(result.storage.get('ocrMeta'), initialMeta, 'ocrMeta kept');
    assert.deepStrictEqual(JSON.parse(result.storage.get('ansKey')), { 1: 'D', 2: 'C' });
    assert.strictEqual(JSON.parse(result.storage.get('ansKeyBatch')), initialQueue.batchId);
    assert.deepStrictEqual(JSON.parse(result.storage.get('ansKeyConflicts')), []);
    assert.deepStrictEqual(result.radios.map(r => r.checked), [false, false, false, true], 'Q1 ticks D');

    result.field('ocr_skip').onclick();
    assert.deepStrictEqual(result.radios.map(r => r.checked), [false, false, true, false], 'Q2 ticks C after Skip');

    result.field('ocr_show').onclick();
    result.field('ocr_text').value = '=== ANSWER KEY ===\n1. A\n2. B';
    result.field('ocr_load').onclick();
    assert.strictEqual(JSON.parse(result.storage.get('ocrQueue')).i, 1, 'stays at Q2');
    assert.deepStrictEqual(result.radios.map(r => r.checked), [false, true, false, false], 'Q2 ticks B');
  }
});

test('LF02 BLOCK-2/3/4: manual Load matches body routing and marker-only passage parsing', () => {
  const tail = [
    '11. First linked question? (a) One (b) Two (c) Three (d) Four',
    '12. Second linked question? (a) One (b) Two (c) Three (d) Four'
  ].join('\n');

  const b2Comp = loadThroughForm([
    'PASSAGE I',
    'Read the passage below and answer questions 11 and 12.',
    'Use public transport whenever you can.',
    'It keeps the air cleaner.',
    '',
    tail
  ].join('\n'));
  assert.strictEqual(b2Comp.field('constant_text').value, 'Use public transport whenever you can.\nIt keeps the air cleaner.');

  const mixed = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/sample-cloze-mixed.txt'), 'utf8');
  const b2Cloze = loadThroughForm(mixed.slice(mixed.indexOf('SECTION 9')).replace('The nurse', 'Use this tool because the nurse'));
  assert.strictEqual(b2Cloze.field('constant_text').value, "Use this tool because the nurse [[gap:81]] the patient's temperature and [[gap:82]] the doctor immediately.");
  assert.strictEqual(b2Cloze.field('option_a').value, 'took');

  const b3Wrap = loadThroughForm(['PASSAGE I', 'Read the passage below and answer', 'the questions that follow.', 'The body only line.', '', tail].join('\n'));
  assert.strictEqual(b3Wrap.field('constant_text').value, 'The body only line.');

  const b3Sec = loadThroughForm(['PASSAGE I', 'SECTION A', 'The body only line.', '', tail].join('\n'));
  assert.strictEqual(b3Sec.field('constant_text').value, 'The body only line.');

  const b3Div = loadThroughForm(mixed.slice(mixed.indexOf('SECTION 9')).replace('The nurse', '========\nThe nurse'));
  assert.strictEqual(b3Div.field('constant_text').value, "The nurse [[gap:81]] the patient's temperature and [[gap:82]] the doctor immediately.");

  const b4 = loadThroughForm(['PASSAGE IV', '[diagram]', '', tail].join('\n'));
  assert.strictEqual(b4.field('constant_text').value, '');
  assert.strictEqual(b4.field('question_text').value, 'First linked question?');
  assert.deepStrictEqual(
    ['option_a', 'option_b', 'option_c', 'option_d'].map(id => b4.field(id).value),
    ['One', 'Two', 'Three', 'Four']
  );
  assert.strictEqual(/missing/.test(b4.field('ocr_status').innerHTML), false, 'no missing-option flag in status');
});

test('LF02 BLOCK-7: manual Load keeps prose that starts with Section A', () => {
  const tail = [
    '11. First linked question? (a) One (b) Two (c) Three (d) Four',
    '12. Second linked question? (a) One (b) Two (c) Three (d) Four'
  ].join('\n');
  const want = 'Section A was closed after the storm.\nThe other halls stayed open.';
  const loaded = loadThroughForm([
    'PASSAGE I',
    'Read the passage below and answer questions 11 and 12.',
    'Section A was closed after the storm.',
    'The other halls stayed open.',
    '',
    tail
  ].join('\n'));
  assert.strictEqual(loaded.field('constant_text').value, want, 'Q11 body keeps both lines');
  assert.strictEqual(loaded.field('question_text').value, 'First linked question?');
  assert.deepStrictEqual(
    ['option_a', 'option_b', 'option_c', 'option_d'].map(id => loaded.field(id).value),
    ['One', 'Two', 'Three', 'Four']
  );
  const queue = JSON.parse(loaded.storage.get('ocrQueue'));
  assert.strictEqual(queue.items[0].contextPosition, '1', 'Q11 position');
  assert.strictEqual(queue.items[1].contextPosition, '2', 'Q12 position');
  assert.deepStrictEqual(queue.items[0].flags, [], 'Q11 flags');
  assert.deepStrictEqual(queue.items[1].flags, [], 'Q12 flags');

  loaded.field('ocr_skip').onclick();
  assert.strictEqual(loaded.field('question_text').value, 'Second linked question?');
  assert.strictEqual(loaded.field('constant_text').value, want, 'Q12 body keeps both lines');
});

test('LF02 BLOCK-9: manual Load drops a titled section heading and its rubric', () => {
  const tail = [
    '11. First linked question? (a) One (b) Two (c) Three (d) Four',
    '12. Second linked question? (a) One (b) Two (c) Three (d) Four'
  ].join('\n');
  const loaded = loadThroughForm([
    'PASSAGE I',
    'SECTION A Comprehension',
    'Read the passage below and answer questions 11 and 12.',
    'The body only line.',
    '',
    tail
  ].join('\n'));
  assert.strictEqual(loaded.field('constant_text').value, 'The body only line.', 'Q11 body only');
  assert.strictEqual(loaded.field('question_text').value, 'First linked question?');
  assert.deepStrictEqual(
    ['option_a', 'option_b', 'option_c', 'option_d'].map(id => loaded.field(id).value),
    ['One', 'Two', 'Three', 'Four']
  );
  const queue = JSON.parse(loaded.storage.get('ocrQueue'));
  assert.strictEqual(queue.items.length, 2, 'two items');
  assert.strictEqual(queue.items[0].contextPosition, '1', 'Q11 position');
  assert.strictEqual(queue.items[1].contextPosition, '2', 'Q12 position');
  assert.deepStrictEqual(queue.items[0].flags, [], 'Q11 flags');
  assert.deepStrictEqual(queue.items[1].flags, [], 'Q12 flags');
  assert.strictEqual(queue.items[1].constantText, 'The body only line.', 'Q12 constantText');
  assert.strictEqual(/Comprehension/.test(loaded.field('ocr_status').innerHTML), false, 'no title leak in status');

  loaded.field('ocr_skip').onclick();
  assert.strictEqual(loaded.field('question_text').value, 'Second linked question?');
  assert.strictEqual(loaded.field('constant_text').value, 'The body only line.', 'Q12 body only after Skip');
});

test('LF02 BLOCK-10: manual Load keeps an OCR-wrapped body sentence that starts with Section A', () => {
  const tail = [
    '',
    '11. First linked question? (a) One (b) Two (c) Three (d) Four',
    '12. Second linked question? (a) One (b) Two (c) Three (d) Four'
  ];
  const head = [
    'PASSAGE I',
    'SECTION A: Comprehension',
    'Read the passage below and answer questions 11 and 12.'
  ];
  const wrapped = 'Section A English classes were moved\nto the other halls after the storm.';
  for (const [layout, body] of [['wrapped', wrapped], ['unwrapped', wrapped.replace('\n', ' ')]]) {
    const loaded = loadThroughForm([...head, body, ...tail].join('\n'));
    assert.strictEqual(loaded.field('constant_text').value, body, 'Q11 ' + layout + ' body kept');
    const items = formState(loaded).queue.items;
    assert.deepStrictEqual(items.map(item => item.num), [11, 12]);
    assert.deepStrictEqual(items.map(item => item.contextPosition), ['1', '2']);
    assert(items[0].contextRef && items[0].contextRef === items[1].contextRef);
    for (const [i, stem] of ['First linked question?', 'Second linked question?'].entries()) {
      const { question, a, b, c, d, queue } = formState(loaded);
      assert.strictEqual(queue.i, i);
      assert.strictEqual(question, stem);
      assert.deepStrictEqual([a, b, c, d], ['One', 'Two', 'Three', 'Four']);
      assert.strictEqual(queue.items[i].constantText, body);
      assert.deepStrictEqual(queue.items[i].flags, []);
      assert.strictEqual(loaded.field('constant_text').value, body);
      if (i === 0) loaded.field('ocr_skip').onclick();
    }
  }
});

test('LF02 BLOCK-11: manual Load/Skip drops an after-rubric title and keeps prose', () => {
  const tail = [
    '',
    '11. First linked question? (a) One (b) Two (c) Three (d) Four',
    '12. Second linked question? (a) One (b) Two (c) Three (d) Four'
  ];
  const rubric = 'Read the passage below and answer questions 11 and 12.';
  const assertBody = (lines, body, label) => {
    const loaded = loadThroughForm(lines.join('\n'));
    const items = formState(loaded).queue.items;
    assert.strictEqual(items.length, 2, label + ' two items');
    assert.deepStrictEqual(items.map(item => item.num), [11, 12], label + ' numbers');
    assert.deepStrictEqual(items.map(item => item.contextPosition), ['1', '2'], label + ' positions');
    assert(items[0].contextRef && items[0].contextRef === items[1].contextRef, label + ' shared context ref');
    for (let i = 0; i < 2; i++) {
      const state = formState(loaded);
      assert.strictEqual(state.question, ['First linked question?', 'Second linked question?'][i], label + ' Q' + (11 + i) + ' stem');
      assert.deepStrictEqual([state.a, state.b, state.c, state.d], ['One', 'Two', 'Three', 'Four'], label + ' Q' + (11 + i) + ' options');
      assert.strictEqual(state.queue.items[i].constantText, body, label + ' Q' + (11 + i) + ' constantText');
      assert.deepStrictEqual(state.queue.items[i].flags, [], label + ' Q' + (11 + i) + ' flags');
      assert.strictEqual(loaded.field('constant_text').value, body, label + ' Q' + (11 + i) + ' textarea');
      if (i === 0) loaded.field('ocr_skip').onclick();
    }
  };

  const body = 'the body starts lowercase.';
  assertBody(['PASSAGE I', rubric, 'SECTION A Comprehension', body, ...tail], body, 'BLOCK-11 exact');
  for (const [label, lines] of [
    ['bare heading', ['PASSAGE I', rubric, 'SECTION A', body, ...tail]],
    ['colon title after rubric', ['PASSAGE I', rubric, 'SECTION A: Comprehension', body, ...tail]],
    ['heading above rubric', ['PASSAGE I', 'SECTION A Comprehension', rubric, body, ...tail]]
  ]) {
    assertBody(lines, body, label);
  }

  const sentence = 'Section A Comprehension scores rose\nafter the new reading programme.';
  assertBody(['PASSAGE I', rubric, 'Section A Comprehension scores rose', 'after the new reading programme.', ...tail], sentence, 'sentence start');
  assertBody(['PASSAGE I', 'SECTION A: Comprehension', rubric, 'Section A Comprehension scores rose', 'after the new reading programme.', ...tail], sentence, 'sentence start with heading');
  assertBody(['PASSAGE I', rubric, 'Section A Comprehension-based classes began', 'on Monday.', ...tail], 'Section A Comprehension-based classes began\non Monday.', 'hyphenated start');

  const wrapped = 'Section A English classes were moved\nto the other halls after the storm.';
  assertBody(['PASSAGE I', 'SECTION A: Comprehension', rubric, 'Section A English classes were moved', 'to the other halls after the storm.', ...tail], wrapped, 'BLOCK-10 wrapped');
  assertBody(['PASSAGE I', rubric, 'Section A English', 'classes were moved to the other halls after the storm.', ...tail], 'Section A English\nclasses were moved to the other halls after the storm.', 'earlier wrap without heading');
});

test('LF02 BLOCK-12: manual Load/Skip keeps wrapped prose after a consumed title and drops a stacked heading', () => {
  const tail = [
    '',
    '11. First linked question? (a) One (b) Two (c) Three (d) Four',
    '12. Second linked question? (a) One (b) Two (c) Three (d) Four'
  ];
  const rubric = 'Read the passage below and answer questions 11 and 12.';
  const assertBody = (lines, body, label) => {
    const loaded = loadThroughForm(lines.join('\n'));
    const items = formState(loaded).queue.items;
    assert.strictEqual(items.length, 2, label + ' two items');
    assert.deepStrictEqual(items.map(item => item.num), [11, 12], label + ' numbers');
    assert.deepStrictEqual(items.map(item => item.contextPosition), ['1', '2'], label + ' positions');
    assert(items[0].contextRef && items[0].contextRef === items[1].contextRef, label + ' shared context ref');
    for (let i = 0; i < 2; i++) {
      const state = formState(loaded);
      assert.strictEqual(state.question, ['First linked question?', 'Second linked question?'][i], label + ' Q' + (11 + i) + ' stem');
      assert.deepStrictEqual([state.a, state.b, state.c, state.d], ['One', 'Two', 'Three', 'Four'], label + ' Q' + (11 + i) + ' options');
      assert.strictEqual(state.queue.items[i].constantText, body, label + ' Q' + (11 + i) + ' constantText');
      assert.deepStrictEqual(state.queue.items[i].flags, [], label + ' Q' + (11 + i) + ' flags');
      assert.strictEqual(loaded.field('constant_text').value, body, label + ' Q' + (11 + i) + ' textarea');
      if (i === 0) loaded.field('ocr_skip').onclick();
    }
  };

  const wrapped = 'section A English classes were moved\nto the other halls after the storm.';
  assertBody(['PASSAGE I', rubric, 'SECTION A Comprehension', 'section A English classes were moved', 'to the other halls after the storm.', ...tail], wrapped, 'BLOCK-12 exact');
  assertBody(['PASSAGE I', rubric, 'section A English classes were moved', 'to the other halls after the storm.', ...tail], wrapped, 'BLOCK-12 no-title control');

  const body = 'the body starts lowercase.';
  assertBody(['PASSAGE I', rubric, 'SECTION A Comprehension', 'PART I Reading Skills', body, ...tail], body, 'BLOCK-11 plus PART heading');
  assertBody(['PASSAGE I', rubric, 'SECTION A Comprehension', 'PART I Reading Skills', 'section A English classes were moved', 'to the other halls after the storm.', ...tail], wrapped, 'BLOCK-12 plus PART heading');
});

for (const { name, source, body } of require('./fixtures/lf02-passage-boundary.json')) {
  test('LF02 BLOCK-14: manual Load/Skip for ' + name, () => {
    const loaded = loadThroughForm([
      'PASSAGE I',
      'Read the passage below and answer questions 11 and 12.',
      'SECTION A Comprehension',
      source,
      '',
      '11. First linked question? (a) One (b) Two (c) Three (d) Four',
      '12. Second linked question? (a) One (b) Two (c) Three (d) Four'
    ].join('\n'));
    assert.strictEqual(loaded.field('constant_text').value, body, 'Q11 Constant Text on Load');
    const { items } = formState(loaded).queue;
    assert.deepStrictEqual(items.map(item => [item.num, item.contextPosition, item.constantText, item.flags]), [
      [11, '1', body, []], [12, '2', body, []]
    ]);
    assert(items[0].contextRef && items[0].contextRef === items[1].contextRef, 'shared context');
    assert.strictEqual(loaded.field('question_text').value, 'First linked question?');
    loaded.field('ocr_skip').onclick();
    assert.strictEqual(loaded.field('constant_text').value, body, 'Q12 Constant Text on Skip');
    const { question, a, b, c, d, queue } = formState(loaded);
    assert.deepStrictEqual([queue.i, question, a, b, c, d], [1, 'Second linked question?', 'One', 'Two', 'Three', 'Four']);
  });
}

test('manual Load and Skip render the resolved shared-text ownership matrix', () => {
  for (const { name, paste, bodies, images, stimuli } of require('./fixtures/shared-ownership.json')) {
    const loaded = loadThroughForm(paste);
    const { items } = formState(loaded).queue;
    assert.deepStrictEqual(items.filter(item => item.needsImage).map(item => item.num), images, name);
    assert.deepStrictEqual(items.flatMap(item => item.stimuli || []).map(stim => stim.nums), stimuli, name);
    for (const [i, body] of bodies.entries()) {
      assert.strictEqual(loaded.field('constant_text').value, body, name + ' Q' + (i + 1));
      const { question, a, b, c, d, queue } = formState(loaded);
      assert.deepStrictEqual([queue.i, question, a, b, c, d],
        [i, 'Which answer best fits question ' + (i + 1) + '?', 'One', 'Two', 'Three', 'Four'], name);
      if (i + 1 < bodies.length) loaded.field('ocr_skip').onclick();
    }
  }
});

test('manual Load and Skip render the overlapping-scope and passage/diagram matrix', () => {
  for (const { name, paste, bodies, images, stimuli } of require('./fixtures/lf02-shared-ownership-2.json')) {
    const loaded = loadThroughForm(paste);
    const { items } = formState(loaded).queue;
    assert.deepStrictEqual(items.filter(item => item.needsImage).map(item => item.num), images, name);
    assert.deepStrictEqual(items.flatMap(item => item.stimuli || []).map(stim => stim.nums), stimuli, name);
    for (const [i, body] of bodies.entries()) {
      assert.strictEqual(loaded.field('constant_text').value, body, name + ' Q' + (i + 1));
      const { question, a, b, c, d, queue } = formState(loaded);
      assert.deepStrictEqual([queue.i, question, a, b, c, d],
        [i, 'Which answer best fits question ' + (i + 1) + '?', 'One', 'Two', 'Three', 'Four'], name);
      if (i + 1 < bodies.length) loaded.field('ocr_skip').onclick();
    }
  }
});

test('BLOCK-18: manual Load and Skip keep prose openers across comprehension and cloze', () => {
  const q = n => `${n}. Which answer best fits question ${n}? (a) One (b) Two (c) Three (d) Four`;
  const compTail = [q(1), q(2), '', '=== ANSWER KEY ===', '1. A', '2. B'].join('\n');
  const compRubric = 'Read the passage below and answer questions 1 and 2.';
  const opener = 'Use the passage between the wards to reach the waiting room.';
  const wrappedOpener = 'Use the passage\nbetween the wards to reach the waiting room.';
  const secondComp = 'The doctor waited by the door.';

  for (const [label, first] of [['comp unwrapped', opener], ['comp wrapped', wrappedOpener]]) {
    const body = first + '\n' + secondComp;
    const loaded = loadThroughForm(['PASSAGE I', compRubric, first, secondComp, '', compTail].join('\n'));
    assert.strictEqual(loaded.field('constant_text').value, body, label + ' Q1 Constant Text');
    assert.strictEqual(loaded.field('question_text').value, 'Which answer best fits question 1?');
    assert.deepStrictEqual(loaded.radios.map(r => r.checked), [true, false, false, false], label + ' Q1 key A');
    loaded.field('ocr_skip').onclick();
    assert.strictEqual(loaded.field('constant_text').value, body, label + ' Q2 Constant Text');
    assert.strictEqual(loaded.field('question_text').value, 'Which answer best fits question 2?');
    assert.deepStrictEqual(loaded.radios.map(r => r.checked), [false, true, false, false], label + ' Q2 key B');
    const state = formState(loaded);
    assert.deepStrictEqual(state.queue.items.map(item => [item.num, item.contextPosition, item.flags]), [
      [1, '1', []], [2, '2', []]
    ]);
  }

  const mixed = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/sample-cloze-mixed.txt'), 'utf8');
  const compWant = 'The heavy rain had fallen for three days. When the villagers finally reached the river,\nthey found the bridge gone and the water still rising.';
  const clozeTail = "The nurse [[gap:81]] the patient's temperature and [[gap:82]] the doctor immediately.";
  for (const [label, first] of [['cloze unwrapped', opener], ['cloze wrapped', wrappedOpener]]) {
    const clozeWant = first + '\n' + clozeTail;
    const loaded = loadThroughForm(mixed.replace('The nurse .... 81.', first + '\nThe nurse .... 81.'));
    assert.strictEqual(loaded.field('constant_text').value, compWant, label + ' Q11 body');
    loaded.field('ocr_skip').onclick();
    assert.strictEqual(loaded.field('constant_text').value, compWant, label + ' Q12 body');
    loaded.field('ocr_skip').onclick();
    assert.strictEqual(loaded.field('constant_text').value, clozeWant, label + ' Q81 body');
    assert.deepStrictEqual(
      ['option_a', 'option_b', 'option_c', 'option_d'].map(id => loaded.field(id).value),
      ['took', 'measured', 'checked', 'wrote'],
      label + ' Q81 cells'
    );
    loaded.field('ocr_skip').onclick();
    assert.strictEqual(loaded.field('constant_text').value, clozeWant, label + ' Q82 body');
    assert.deepStrictEqual(
      ['option_a', 'option_b', 'option_c', 'option_d'].map(id => loaded.field(id).value),
      ['called', 'informed', 'warned', 'saw'],
      label + ' Q82 cells'
    );
  }

  const supported = loadThroughForm([
    'PASSAGE I',
    compRubric,
    opener,
    secondComp,
    '',
    q(1),
    q(2),
    '',
    'Use the diagram below to answer questions 3 and 4.',
    '[diagram]',
    '',
    q(3),
    q(4)
  ].join('\n'));
  const twoLine = opener + '\n' + secondComp;
  assert.strictEqual(supported.field('constant_text').value, twoLine, 'supported order Q1');
  supported.field('ocr_skip').onclick();
  assert.strictEqual(supported.field('constant_text').value, twoLine, 'supported order Q2');
  supported.field('ocr_skip').onclick();
  assert.strictEqual(supported.field('constant_text').value, '', 'supported order Q3 cleared');
  supported.field('ocr_skip').onclick();
  assert.strictEqual(supported.field('constant_text').value, '', 'supported order Q4 cleared');
});

test('LF02 BLOCK-5: Clear saved key preserves unsaved edits and clears radio after Clear list', () => {
  const twoKeyed = [
    '1. First active question?',
    'A. one', 'B. two', 'C. three', 'D. four',
    '',
    '2. Second active question?',
    'A. one', 'B. two', 'C. three', 'D. four',
    '',
    '=== ANSWER KEY ===',
    '1. A',
    '2. B'
  ].join('\n');
  const first = loadThroughForm(twoKeyed);
  first.field('ocr_skip').onclick();
  assert.deepStrictEqual(first.radios.map(r => r.checked), [false, true, false, false], 'Q2 starts ticked B');

  first.field('exam_year').value = '2092';
  first.field('question_text').value = 'Manually edited current question?';
  first.field('option_a').value = 'my corrected option';
  first.field('option_d').value = 'my corrected D';
  first.field('constant_text').value = 'My edited shared body.';

  first.field('ans_clear').onclick();
  assert.strictEqual(first.field('exam_year').value, '2092', 'year edit preserved');
  assert.strictEqual(first.field('question_text').value, 'Manually edited current question?', 'question edit preserved');
  assert.strictEqual(first.field('option_a').value, 'my corrected option', 'option A edit preserved');
  assert.strictEqual(first.field('option_d').value, 'my corrected D', 'option D edit preserved');
  assert.strictEqual(first.field('constant_text').value, 'My edited shared body.', 'constant_text edit preserved');
  assert.deepStrictEqual(first.radios.map(r => r.checked), [false, false, false, false], 'key-selected radio cleared');
  for (const k of ['ansKey', 'ansKeyBatch', 'ansKeyConflicts']) {
    assert.strictEqual(first.storage.has(k), false, k + ' deleted');
  }
  assert.strictEqual(JSON.parse(first.storage.get('ocrQueue')).i, 1, 'pointer unchanged');
  assert.strictEqual(first.field('ans_msg').textContent, 'Key cleared.');

  const single = loadThroughForm([
    '1. Which answer was keyed for this review?',
    'A. one', 'B. two', 'C. three', 'D. four',
    '',
    '=== ANSWER KEY ===',
    '1. C'
  ].join('\n'));
  assert.deepStrictEqual(single.radios.map(r => r.checked), [false, false, true, false], 'C ticked initially');
  single.field('ocr_clear').onclick();
  single.field('ans_clear').onclick();
  assert.deepStrictEqual(single.radios.map(r => r.checked), [false, false, false, false], 'C cleared after Clear list + Clear saved key');
  assert.strictEqual(single.field('question_text').value, 'Which answer was keyed for this review?');
  assert.strictEqual(single.field('ans_msg').textContent, 'Key cleared.');
});

test('LF02 BLOCK-6: Skip reads updated same-batch ansKey from storage instead of stale closure copy', () => {
  const twoKeyed = [
    '1. First question for current tab?',
    'A. one', 'B. two', 'C. three', 'D. four',
    '',
    '2. Second question for current tab?',
    'A. one', 'B. two', 'C. three', 'D. four',
    '',
    '=== ANSWER KEY ===',
    '1. A',
    '2. B'
  ].join('\n');
  const tabA = loadThroughForm(twoKeyed);
  assert.deepStrictEqual(tabA.radios.map(r => r.checked), [true, false, false, false], 'Q1 ticks A');
  tabA.storage.set('ansKey', JSON.stringify({ 1: 'D', 2: 'C' }));
  tabA.storage.set('ansKeyConflicts', JSON.stringify([]));

  tabA.field('ocr_skip').onclick();
  assert.strictEqual(tabA.field('question_text').value, 'Second question for current tab?');
  assert.deepStrictEqual(tabA.radios.map(r => r.checked), [false, false, true, false], 'Q2 ticks updated C');
  assert(tabA.field('ans_msg').textContent.includes('ticked Option C'), tabA.field('ans_msg').textContent);

  const unrelated = browserHelperWithCore({
    storage: {
      ocrQueue: JSON.stringify({
        items: [{ num: 1, question: 'Legacy unbatched item?', a: 'one', b: 'two', c: 'three', d: 'four', flags: [] }],
        i: 0
      }),
      ansKey: JSON.stringify({ 1: 'D' })
    }
  });
  assert.deepStrictEqual(unrelated.radios.map(r => r.checked), [false, false, false, false], 'unrelated unbatched key stays inert');
});

test('LF02 BLOCK-8: legacy attachment ignores another batch key on Skip', () => {
  const items = [
    { num: 1, question: 'First question for current tab?', a: 'one', b: 'two', c: 'three', d: 'four', flags: [] },
    { num: 2, question: 'Second question for current tab?', a: 'one', b: 'two', c: 'three', d: 'four', flags: [] }
  ];
  const tabA = browserHelperWithCore({
    storage: {
      ocrQueue: JSON.stringify({ items, i: 0, how: 'key-paste' }),
      ansKey: JSON.stringify({ 1: 'A', 2: 'B' }),
      ansKeyConflicts: JSON.stringify([])
    }
  });
  assert.deepStrictEqual(tabA.radios.map(r => r.checked), [true, false, false, false], 'legacy Q1 ticks A');

  const replacement = [
    { num: 1, question: 'First question on the replacement list?', a: 'one', b: 'two', c: 'three', d: 'four', flags: [] },
    { num: 2, question: 'Second question on the replacement list?', a: 'one', b: 'two', c: 'three', d: 'four', flags: [] }
  ];
  tabA.storage.set('ocrQueue', JSON.stringify({ items: replacement, i: 0, batchId: 'helper-replacement-batch' }));
  tabA.storage.set('ansKey', JSON.stringify({ 1: 'D', 2: 'C' }));
  tabA.storage.set('ansKeyConflicts', JSON.stringify([]));
  tabA.storage.set('ansKeyBatch', JSON.stringify('helper-replacement-batch'));

  tabA.field('ocr_skip').onclick();
  assert.strictEqual(tabA.field('question_text').value, 'Second question for current tab?', 'A keeps its own old Q2');
  assert.deepStrictEqual(tabA.radios.map(r => r.checked), [false, false, false, false], "B's C is not ticked");
  assert(tabA.field('ans_msg').textContent.includes('belongs to another list'), tabA.field('ans_msg').textContent);
  assert.deepStrictEqual(JSON.parse(tabA.storage.get('ansKey')), { 1: 'D', 2: 'C' }, 'replacement key preserved');
  assert.strictEqual(JSON.parse(tabA.storage.get('ansKeyBatch')), 'helper-replacement-batch', 'replacement binding preserved');
});

test('field contract: Load keeps (a)-(d) and (a)-(c) options out of question_text and populates passage constantText', () => {
  const ambiguous = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/sample-comprehension-ambiguous.txt'), 'utf8');
  const loadedAmb = loadThroughForm(ambiguous);
  assert.strictEqual(loadedAmb.field('constant_text').value, 'This note has a heading but only one following question.');
  assert.strictEqual(loadedAmb.field('question_text').value, 'Which statement is true?');
  assert.deepStrictEqual(
    ['option_a', 'option_b', 'option_c', 'option_d'].map(id => loadedAmb.field(id).value),
    ['one', 'two', 'three', 'four']
  );

  const incomplete = fs.readFileSync(path.join(__dirname, '../fixtures/inputs/sample-comprehension-incomplete.txt'), 'utf8');
  const loadedInc = loadThroughForm(incomplete);
  assert.strictEqual(loadedInc.field('constant_text').value, 'Earlier officials such as J. A. Adeyemi served from 1960 A.D. and kept records.');
  assert.strictEqual(loadedInc.field('question_text').value, 'The passage is mainly about');
  assert.deepStrictEqual(
    ['option_a', 'option_b', 'option_c', 'option_d'].map(id => loadedInc.field(id).value),
    ['one record', 'two records', 'three records', '']
  );

  const bareInstr = loadThroughForm('1. Stem here?\n(a)\none\n(b)\ntwo\n(c)\nthree\n(d)\nfour\nAccording to Matthew, choose the correct answer.\n2. Next question?\nA. 1 B. 2 C. 3 D. 4');
  assert.strictEqual(bareInstr.field('option_d').value, 'four');

  const partialInstr = loadThroughForm('1. Stem here? (a) One (b) Two (c) Three\nAccording to Matthew, choose the correct answer.\n2. Next question?\nA. 1 B. 2 C. 3 D. 4');
  assert.strictEqual(partialInstr.field('option_c').value, 'Three');
  assert.strictEqual(partialInstr.field('option_d').value, '');
});

(async () => {
  for (const [name, fn] of tests) {
    await fn();
    passed += 1;
    console.log('[PASS] ' + name);
  }
  console.log('PASS: ' + passed + ' ocr-helper vectors');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
