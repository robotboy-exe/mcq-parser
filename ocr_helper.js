(function () {
  // Production adapter over the canonical parser core in src/parser/core.js.
  // The admin page loads the core first; Node tests resolve it through require.
  const EXPECTED_CORE_VERSION = '2.5.26';
  const isNode = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  const core = isNode
    ? require('./src/parser/core.js')
    : (typeof window !== 'undefined' ? window.OCRParser : null);

  const FIXES = core ? core.FIXES : null;
  const OPTION = core ? core.OPTION : null;
  const splitQuestions = core ? core.splitQuestions : null;
  const splitRegions = core ? core.splitRegions : null;
  const parseQuestion = core ? core.parseQuestion : null;
  const parsePaste = core ? core.parsePaste : null;

  function applyFixes(text) {
    return FIXES.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);
  }

  function parseBatch(text) {
    return parsePaste(String(text == null ? '' : text));
  }

  function parseAll(text) {
    return parseBatch(text).items;
  }

  if (isNode) {
    module.exports = { FIXES, OPTION, splitQuestions, splitRegions, parseQuestion, parsePaste, parseBatch, parseAll };
    return;
  }

  function coreProblem() {
    if (!core) return 'src/parser/core.js did not load, so window.OCRParser is missing';
    if (core.version !== EXPECTED_CORE_VERSION) {
      return 'src/parser/core.js reports version ' + core.version + ' but this helper needs ' + EXPECTED_CORE_VERSION;
    }
    return null;
  }

  const form = document.querySelector('input[name=action][value=save_question]')?.form;
  const problem = coreProblem();
  if (problem) {
    const message = 'OCR helper disabled: ' + problem;
    if (typeof console !== 'undefined' && console.error) console.error(message);
    if (form && !location.search.includes('edit=')) {
      const banner = document.createElement('div');
      banner.className = 'admin-field admin-alert admin-error';
      banner.id = 'ocr_error';
      banner.textContent = message + '. Reload the page; if this persists, src/parser/core.js was not deployed.';
      form.before(banner);
      throw new Error(message);
    }
    return;
  }

  if (!form || location.search.includes('edit=')) return;

  const FIELDS = ['subject_id', 'exam_category_id', 'exam_year'];

  const $ = (id) => document.getElementById(id);
  const store = {
    get: (k) => JSON.parse(localStorage.getItem(k) || 'null'),
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
    del: (k) => localStorage.removeItem(k),
  };
  const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const saveMeta = () => store.set('ocrMeta', Object.fromEntries(FIELDS.map((id) => [id, $(id).value])));

  function newBatchId() {
    return 'helper-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function normalizeQueue(raw) {
    if (!isPlainObject(raw) || !Array.isArray(raw.items)) return { items: [], i: 0 };
    return Object.assign({
      items: raw.items,
      i: Number.isInteger(raw.i) && raw.i >= 0 ? raw.i : 0,
      batchId: raw.batchId
    }, typeof raw.how === 'string' && raw.how ? { how: raw.how } : {});
  }

  function keyAppliesForQueue() {
    const kb = store.get('ansKeyBatch');
    if (queue.batchId) return Boolean(typeof kb === 'string' && kb && kb === queue.batchId);
    return Boolean(queue.how === 'key-paste') && !(typeof kb === 'string' && kb);
  }

  function keyMessage(q, answer, index, note) {
    const m = $('ans_msg');
    if (!m) return;
    if (!Object.keys(key).length) {
      m.textContent = 'No key saved yet.';
      return;
    }
    if (!keyAppliesForQueue()) {
      m.textContent = 'Stored key (' + Object.keys(key).length + ' answers) belongs to another list and was not applied.';
      return;
    }
    if (!q || q.num == null) {
      m.textContent = 'No question number. Pick the answer yourself.';
      return;
    }
    if (answer == null) {
      m.textContent = 'No answer for number ' + q.num + ' in the key. Pick it yourself.';
      return;
    }
    if (index < 0) {
      m.textContent = 'Key says ' + answer + ' for number ' + q.num + ', but no Option ' + answer + ' text is loaded. Pick the answer yourself.';
      return;
    }
    m.textContent = 'Question ' + q.num + ': ticked Option ' + 'ABCD'[index] + ' from the answer key' + note + '. Check it before saving.';
  }

  function notifyInput(el) {
    if (el && typeof el.dispatchEvent === 'function' && typeof Event === 'function') {
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function fillForm(q) {
    syncKeyFromStorage();
    Object.entries(store.get('ocrMeta') || {}).forEach(([id, v]) => ($(id).value = v));
    $('question_text').value = q.question;
    const answer = keyAppliesForQueue() ? key[q.num] : null;
    let finalD = q.d || '';
    let correctIndex = -1;
    let note = '';
    if (answer && ['A', 'B', 'C', 'D', 'E', 'F'].includes(answer)) {
      if (answer === 'E' || answer === 'F') {
        const extra = answer === 'E' ? q.e : q.f;
        if (extra) {
          finalD = extra;
          correctIndex = 3;
          note = ' (Option ' + answer + ' was placed in Option D)';
        }
      } else {
        correctIndex = 'ABCD'.indexOf(answer);
      }
    }
    $('option_a').value = q.a;
    $('option_b').value = q.b;
    $('option_c').value = q.c;
    $('option_d').value = finalD;
    if ($('constant_text')) $('constant_text').value = q.constantText || '';
    ['constant_text', 'question_text', 'option_a', 'option_b', 'option_c', 'option_d'].forEach((id) => notifyInput($(id)));
    const radios = Array.from(form.querySelectorAll('[name=correct_option]'));
    radios.forEach((r) => (r.checked = false));
    if (correctIndex >= 0) {
      const radio = radios.find((r) => String(r.value) === String(correctIndex));
      if (radio) radio.checked = true;
    }
    keyMessage(q, answer, correctIndex, note);
  }

  const panel = document.createElement('div');
  panel.className = 'admin-field';
  panel.innerHTML = `
    <div id="ocr_input">
      <label for="ocr_text">Paste OCR text (optional)</label>
      <textarea id="ocr_text"></textarea>
      <button type="button" class="admin-btn" id="ocr_load">Load questions</button>
    </div>
    <div id="ocr_status" class="admin-note"></div>
    <button type="button" class="admin-btn admin-btn-muted" id="ocr_skip">Skip this question</button>
    <button type="button" class="admin-btn admin-btn-muted" id="ocr_clear">Clear list</button>
    <button type="button" class="admin-btn admin-btn-muted" id="ocr_show">Show paste box</button>
    <button type="button" class="admin-btn admin-btn-muted" id="ans_clear">Clear saved key</button>
    <div id="ans_msg" class="admin-note"></div>`;
  form.before(panel);

  let queue = normalizeQueue(store.get('ocrQueue'));
  const save = () => store.set('ocrQueue', queue);

  let key = {};
  let keyConflicts = [];

  function syncKeyFromStorage() {
    const storedKey = store.get('ansKey');
    if (isPlainObject(storedKey)) {
      key = storedKey;
    } else {
      key = {};
      if (storedKey !== null && storedKey !== undefined) store.del('ansKey');
    }
    const storedConflicts = store.get('ansKeyConflicts');
    keyConflicts = Array.isArray(storedConflicts) ? storedConflicts : [];
    if (!queue.batchId) {
      const storedQueue = store.get('ocrQueue');
      if (isPlainObject(storedQueue) && !storedQueue.batchId && storedQueue.how === 'key-paste') {
        queue.how = 'key-paste';
      } else if (queue.how && isPlainObject(storedQueue) && !storedQueue.batchId && !storedQueue.how) {
        delete queue.how;
      }
    }
  }
  syncKeyFromStorage();

  function render() {
    const q = queue.items[queue.i];
    const active = queue.items.length > 0;
    $('ocr_input').hidden = q !== undefined;
    $('ocr_skip').hidden = !q;
    $('ocr_clear').hidden = !active;
    $('ocr_show').hidden = !q;
    $('ocr_status').innerHTML = !active ? '' : !q ? `All ${queue.items.length} questions done.`
      : `Question ${queue.i + 1} of ${queue.items.length} (book number ${q.num ?? '?'})` +
        (q.flags.length ? `<div class="admin-alert admin-error">Check this one: ${q.flags.join(', ')}</div>` : '');
    if (!q) {
      syncKeyFromStorage();
      keyMessage(null, null, -1, '');
    }
  }

  function show() {
    if (queue.items[queue.i]) fillForm(queue.items[queue.i]);
    render();
  }

  $('ocr_load').onclick = () => {
    const parsed = parseBatch($('ocr_text').value);
    const items = parsed.items || [];
    const newKey = parsed.key || {};
    const hasKey = Object.keys(newKey).length > 0;
    if (!items.length) {
      if (!hasKey) return alert('No questions found in that text.');
      key = newKey;
      keyConflicts = parsed.keyConflicts || [];
      store.set('ansKey', key);
      store.set('ansKeyConflicts', keyConflicts);
      if (queue.batchId) store.set('ansKeyBatch', queue.batchId);
      else {
        store.del('ansKeyBatch');
        if (queue.items.length) {
          queue.how = 'key-paste';
          save();
        }
      }
      show();
      return;
    }
    saveMeta();
    const batchId = newBatchId();
    queue = { items, i: 0, batchId };
    key = hasKey ? newKey : {};
    keyConflicts = hasKey ? (parsed.keyConflicts || []) : [];
    if (hasKey) {
      store.set('ansKey', key);
      store.set('ansKeyConflicts', keyConflicts);
      store.set('ansKeyBatch', batchId);
    } else {
      store.del('ansKey');
      store.del('ansKeyConflicts');
      store.del('ansKeyBatch');
    }
    save();
    show();
  };
  $('ocr_skip').onclick = () => { queue.i++; save(); show(); };
  $('ocr_clear').onclick = () => { queue = { items: [], i: 0 }; save(); render(); };
  $('ocr_show').onclick = () => {
    $('ocr_input').hidden = false;
    $('ocr_show').hidden = true;
    if (typeof $('ocr_text').focus === 'function') $('ocr_text').focus();
  };
  $('ans_clear').onclick = () => {
    key = {};
    keyConflicts = [];
    store.del('ansKey');
    store.del('ansKeyBatch');
    store.del('ansKeyConflicts');
    if (!queue.batchId && queue.how) {
      delete queue.how;
      save();
    }
    form.querySelectorAll('[name=correct_option]').forEach((r) => (r.checked = false));
    render();
    $('ans_msg').textContent = 'Key cleared.';
  };

  form.addEventListener('submit', () => {
    if (!queue.items.length) return;
    saveMeta();
    store.set('ocrSubmitted', true);
  });

  const failed = document.querySelector('.admin-error');
  if (store.get('ocrSubmitted')) {
    store.del('ocrSubmitted');
    if (!failed) { queue.i++; save(); }
  }
  failed ? render() : show();
})();
