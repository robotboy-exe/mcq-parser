function runOCRBookmarklet() {
  document.querySelectorAll('script[src*="ocr_helper.js"]').forEach(s => s.remove());
  const errBanner = document.getElementById('ocr_error');
  if (errBanner) errBanner.remove();
  const op1 = document.getElementById('ocr_input')?.closest('.admin-field');
  if (op1) op1.remove();
  const op2 = document.getElementById('ans_panel');
  if (op2) op2.remove();
  ['ans_res', 'ans_diag', 'ocr_save_flag'].forEach(id => {
    const stale = document.getElementById(id);
    if (stale) stale.remove();
  });
  const form = document.querySelector('input[name=action][value=save_question]')?.form;
  const f = document.querySelector('input[name=correct_option]');
  if (!form || !f || location.search.includes('edit=')) {
    alert('Please open the "Add a New Question" page first.');
    return;
  }
  const reactivated = Boolean(form.__ocrStimulusOwner);
  if (typeof form.__ocrStimulusCleanup === 'function') form.__ocrStimulusCleanup();
  const owner = form.__ocrStimulusOwner || (form.__ocrStimulusOwner = { gen: 0, inFlight: null });
  const myGen = owner.gen;
  const isCurrentGen = () => myGen === owner.gen;
  const hadServerError = Boolean(document.querySelector('.admin-error'));
  const FIELDS = ['subject_id', 'exam_category_id', 'exam_year'];
  const $ = id => document.getElementById(id);
  const L = localStorage;
  const isPlainObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const store = {
    get: k => {
      let raw = null;
      try { raw = L.getItem(k); } catch (e) { return undefined; }
      if (raw === null) return null;
      try { return JSON.parse(raw); } catch (e) { return undefined; }
    },
    set: (k, v) => L.setItem(k, JSON.stringify(v)),
    del: k => L.removeItem(k)
  };
  const p = document.createElement('div');
  p.className = 'admin-field';
  p.innerHTML = `<style>#ocr_auto_start:disabled{opacity:.45;cursor:not-allowed;filter:grayscale(1)}#ocr_auto_start:disabled:hover{background:#1769aa}</style><div id="ocr_input"><label for="ocr_text">Paste the WHOLE block: questions + answer key (one box)</label><textarea id="ocr_text" style="min-height:220px"></textarea><button type="button" class="admin-btn admin-btn-muted" id="ocr_paste_clipboard">Paste clipboard</button> <button type="button" class="admin-btn" id="ocr_load">Load questions + key</button> <button type="button" class="admin-btn admin-btn-muted" id="ocr_clear_text" style="margin-left:8px">Clear text</button><div class="admin-note">Recommended divider on its own line: <code>=== ANSWER KEY ===</code>. Varying headers are auto-detected otherwise. To fix the key mid-queue: Show paste box, paste ONLY the key, Load (queue is kept).</div></div><div id="ocr_status" class="admin-note"></div><div id="ocr_image_plan" class="admin-note" hidden></div><div id="ocr_auto"><div id="ocr_dry_panel" style="border-left:3px solid #0f766e;padding-left:8px;margin-bottom:10px"><div id="ocr_dry_status" class="admin-note" style="font-weight:bold"></div><button type="button" class="admin-btn admin-btn-muted" id="ocr_auto_dry">Dry run</button> <button type="button" class="admin-btn admin-btn-muted" id="ocr_auto_dry_stop" disabled>Stop dry run</button><div id="ocr_dry_progress" class="admin-note" hidden><div style="display:flex;align-items:center;gap:8px"><progress id="ocr_dry_progress_bar" max="1" value="0" style="flex:1;height:10px;accent-color:#0f766e"></progress><span id="ocr_dry_progress_text" style="min-width:64px;text-align:right"></span></div></div><div id="ocr_dry_blocked" class="admin-note"></div></div><div id="ocr_live_panel" style="border-left:3px solid #6b7280;padding-left:8px"><div id="ocr_live_status" class="admin-note" style="font-weight:bold"></div><button type="button" class="admin-btn" id="ocr_auto_start" disabled>Start auto-save</button> <label class="admin-note" style="display:inline-block;margin:0 8px"><input type="checkbox" id="ocr_active_mode"> Save as active (live immediately)</label> <button type="button" class="admin-btn admin-btn-muted" id="ocr_auto_stop" disabled>Stop</button><div id="ocr_batch_confirm" class="admin-note" hidden></div><div id="ocr_live_progress" class="admin-note" hidden><div style="display:flex;align-items:center;gap:8px"><progress id="ocr_live_progress_bar" max="1" value="0" style="flex:1;height:10px;accent-color:#1769aa"></progress><span id="ocr_live_progress_text" style="min-width:64px;text-align:right"></span></div></div><div id="ocr_live_blocked" class="admin-note"></div></div><div id="ocr_saved_box" class="admin-note" hidden><div id="ocr_saved_list"></div><button type="button" class="admin-btn admin-btn-muted" id="ocr_saved_copy">Copy saved list</button></div><div id="ocr_batch_history" class="admin-note" hidden><div id="ocr_batch_history_list"></div></div><div id="ocr_paused" class="admin-alert admin-error" hidden><div id="ocr_paused_text"></div><button type="button" class="admin-btn admin-btn-muted" id="ocr_paused_clear">I checked. Clear warning.</button> <a class="admin-btn admin-btn-muted" id="ocr_paused_check" href="#" hidden>Open filtered list</a></div></div><button type="button" class="admin-btn admin-btn-muted" id="ocr_goto" hidden>Go to question</button> <button type="button" class="admin-btn admin-btn-muted" id="ocr_skip">Skip this question</button> <button type="button" class="admin-btn admin-btn-muted" id="ocr_reset" style="margin-left:8px">Reset Queue</button> <button type="button" class="admin-btn admin-btn-muted" id="ocr_show" style="margin-left:8px">Show paste box</button><hr style="margin:20px 0;border:0;border-top:1px solid #d5dfe9"><button type="button" class="admin-btn admin-btn-muted" id="ans_clear">Clear saved key</button><div id="ans_msg" class="admin-note"></div>`;
  form.before(p);
  const sb = form.querySelector('button[type=submit]');
  if (sb) {
    const r = document.createElement('div');
    r.id = 'ans_res';
    r.className = 'admin-note';
    r.style.fontWeight = 'bold';
    r.style.color = '#1769aa';
    r.style.marginTop = '12px';
    sb.insertAdjacentElement('afterend', r);
    const rf = document.createElement('div');
    rf.id = 'ocr_save_flag';
    rf.className = 'admin-alert admin-error';
    rf.style.marginTop = '12px';
    rf.hidden = true;
    r.insertAdjacentElement('afterend', rf);
  }
  let batchMeta = null;
  const saveMeta = () => {
    const meta = Object.fromEntries(FIELDS.map(id => [id, $(id).value]));
    store.set('ocrMeta', meta);
    // FIX-5: the completion heading needs the batch it just finished, and the
    // form is reset on the last item.
    if (meta.subject && meta.category && meta.year) {
      batchMeta = {
        subject: meta.subject,
        category: meta.category,
        year: meta.year,
        subjectText: selectedText('subject_id'),
        categoryText: selectedText('exam_category_id')
      };
    }
  };
  function readHeader(text) {
    const { year, header } = parseHeader(text);
    return {
      year,
      subject: pickSubjectIndex(header, Array.from($('subject_id').options).map(o => o.text)),
      category: pickCategoryIndex(header, Array.from($('exam_category_id').options).map(o => o.text))
    };
  }
  function applyHeaderInfo(...texts) {
    const infos = texts.map(readHeader);
    const year = infos.map(x => x.year).find(v => v);
    const subject = infos.map(x => x.subject).find(v => v >= 0);
    const category = infos.map(x => x.category).find(v => v >= 0);
    if (year) $('exam_year').value = year;
    if (subject !== undefined) $('subject_id').options[subject].selected = true;
    if (category !== undefined) $('exam_category_id').options[category].selected = true;
    return Boolean(year) || subject !== undefined || category !== undefined;
  }
  function keyAppliesForQueue() {
    const kb = store.get('ansKeyBatch');
    if (queue.batchId) return Boolean(typeof kb === 'string' && kb && kb === queue.batchId);
    return Boolean(queue.how === 'key-paste');
  }
  let shownItem = null;
  function itemChanged(q) {
    const previous = shownItem;
    shownItem = q;
    if (!previous) return false;
    if (previous.num !== q.num) return true;
    return String(previous.question == null ? '' : previous.question)
      !== String(q.question == null ? '' : q.question);
  }
  function clearTransientFields() {
    if (saveFlight && typeof saveFlight.clearFormTransientFields === 'function') {
      saveFlight.clearFormTransientFields();
    }
  }
  function notifyInput(el) {
    if (el && typeof el.dispatchEvent === 'function' && typeof Event === 'function') {
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  function clearItemFields() {
    ['question_text', 'option_a', 'option_b', 'option_c', 'option_d'].forEach(id => {
      if ($(id)) $(id).value = '';
    });
    form.querySelectorAll('[name=correct_option]').forEach(r => { r.checked = false; });
    if ($('constant_text')) $('constant_text').value = '';
    ['constant_text', 'question_text', 'option_a', 'option_b', 'option_c', 'option_d'].forEach(id => notifyInput($(id)));
    clearTransientFields();
    shownItem = null;
  }
  function fillForm(q, auto) {
    // BLOCK-44: a native upload or explanation belongs to the item that was on
    // screen when it was chosen, so a different item clears both.
    if (itemChanged(q)) clearTransientFields();
    const savedMeta = store.get('ocrMeta');
    if (isPlainObject(savedMeta)) {
      Object.entries(savedMeta).forEach(([id, v]) => { if ($(id)) $(id).value = v; });
    }
    if ($('constant_text')) $('constant_text').value = q.constantText || '';
    $('question_text').value = q.question;
    const keyAnswer = keyAppliesForQueue() ? key[q.num] : null;
    let finalA = q.a || '';
    let finalB = q.b || '';
    let finalC = q.c || '';
    let finalD = q.d || '';
    let correctIndex = -1;
    if (keyAnswer && ['A', 'B', 'C', 'D', 'E', 'F'].includes(keyAnswer)) {
      if (keyAnswer === 'E' || keyAnswer === 'F') {
        const extra = keyAnswer === 'E' ? q.e : q.f;
        if (extra) {
          finalD = extra;
          correctIndex = 3;
        }
      } else {
        correctIndex = 'ABCD'.indexOf(keyAnswer);
      }
    } else {
      if (q.e) finalD += (finalD ? '\n\n' : '') + 'E. ' + q.e;
      if (q.f) finalD += (finalD ? '\n\n' : '') + 'F. ' + q.f;
    }
    $('option_a').value = finalA;
    $('option_b').value = finalB;
    $('option_c').value = finalC;
    $('option_d').value = finalD;
    ['constant_text', 'question_text', 'option_a', 'option_b', 'option_c', 'option_d'].forEach(id => notifyInput($(id)));
    form.querySelectorAll('[name=correct_option]').forEach(r => (r.checked = false));
    if (correctIndex >= 0) {
      const radio = form.querySelector(`input[name="correct_option"][value="${correctIndex}"]`);
      if (radio) radio.checked = true;
    }
    if (!auto && form.elements.is_active) form.elements.is_active.checked = true;
  }
  function normalizeStoredQueue(rawQ) {
    return isPlainObject(rawQ) && Array.isArray(rawQ.items)
      ? Object.assign({
        items: rawQ.items,
        i: Number.isInteger(rawQ.i) && rawQ.i >= 0 ? rawQ.i : 0,
        batchId: rawQ.batchId
      }, typeof rawQ.how === 'string' && rawQ.how ? { how: rawQ.how } : {})
      : { items: [], i: 0 };
  }
  let queue = normalizeStoredQueue(store.get('ocrQueue'));
  const saveQ = () => store.set('ocrQueue', queue);
  let last = queue.i;
  let savedLog = store.get('ocrSavedLog');
  if (!Array.isArray(savedLog)) savedLog = [];
  let batchHistory = store.get('ocrBatchHistory');
  if (!Array.isArray(batchHistory)) batchHistory = [];
  let dryRunning = false;
  let dryStop = false;
  let dryState = 'idle';
  let dryStatus = '';
  let dryBlocked = '';
  let dryStamp = null;
  let dryChecked = 0;
  let dryTotal = 0;
  let dryImageCount = 0;
  let liveRunning = false;
  let liveStop = false;
  let liveState = 'idle';
  let liveStatus = '';
  let liveBlocked = '';
  let liveMode = null;
  let liveRunCount = 0;
  let loadToken = 0;
  let liveToken = 0;
  let unverifiedStreak = 0;
  let autoTabId = newBatchId();
  let autoHeartbeat = null;
  let confirmTicked = true;
  let confirmedMeta = null;
  let activeMode = true;
  let activeConfirmed = true;
  const anyRunning = () => dryRunning || liveRunning;
  const busyNotice = 'A save is in progress. Wait for it to finish.';
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  function readLock() {
    try { return store.get('autoLock'); } catch (e) { return null; }
  }
  function lockAlive(lock) {
    return Boolean(lock && Date.now() - Number(lock.at || 0) < 15000);
  }
  function releaseLock() {
    if (autoHeartbeat) clearTimeout(autoHeartbeat);
    autoHeartbeat = null;
    const lock = readLock();
    if (lock && lock.tabId === autoTabId) {
      try { store.del('autoLock'); } catch (e) {}
    }
  }
  function heartbeat() {
    if (!liveRunning) return;
    const step = heartbeatTick({
      lock: readLock(),
      tabId: autoTabId,
      now: Date.now(),
      write: lock => store.set('autoLock', lock),
      release: releaseLock
    });
    if (step.stop) { liveStop = true; return; }
    autoHeartbeat = setTimeout(heartbeat, 5000);
  }
  function acquireLock() {
    const lock = readLock();
    if (lock && lock.tabId !== autoTabId && lockAlive(lock)) return false;
    store.set('autoLock', { tabId: autoTabId, at: Date.now() });
    if (autoHeartbeat) clearTimeout(autoHeartbeat);
    autoHeartbeat = setTimeout(heartbeat, 5000);
    return true;
  }
  function selectedText(id) {
    const el = $(id);
    return el && el.selectedIndex >= 0 ? el.options[el.selectedIndex].text : '';
  }
  function currentMeta() {
    const e = form.elements;
    return {
      subject: e.subject_id ? e.subject_id.value : '',
      category: e.exam_category_id ? e.exam_category_id.value : '',
      year: e.exam_year ? e.exam_year.value : '',
      subjectText: selectedText('subject_id'),
      categoryText: selectedText('exam_category_id')
    };
  }
  function recentRows() {
    const table = document.querySelector('.admin-table');
    if (!table) return [];
    const headers = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent);
    const rows = Array.from(table.querySelectorAll('tbody tr')).map(tr => Array.from(tr.querySelectorAll('td')).map(td => td.textContent));
    return recentRowsFromTable(headers, rows);
  }
  function readStoredArray(name) {
    try {
      const value = store.get(name);
      return Array.isArray(value) ? value : null;
    } catch (e) {
      return null;
    }
  }
  function adoptStoredProgress() {
    // BLOCK-26 & BLOCK-27: the queue, saved log and answer key are shared across
    // tabs, so every gate decision re-reads them instead of trusting this tab's
    // cached copy. It only ever moves forward, and only over the same batch.
    // BLOCK-38: it reports whether this call moved the pointer, so a manual save
    // that discovers the move refuses instead of posting the refreshed item.
    let advancedNow = false;
    try {
      const fresh = normalizeStoredQueue(store.get('ocrQueue'));
      if (fresh.items.length && queue.items.length) {
        const sameBatch = (fresh.batchId || null) === (queue.batchId || null);
        const sameItems = fresh.items.length === queue.items.length
          && fresh.items.every((item, i) => item && queue.items[i]
            && item.num === queue.items[i].num
            && String(item.question == null ? '' : item.question) === String(queue.items[i].question == null ? '' : queue.items[i].question));
        if (sameBatch && sameItems && fresh.i > queue.i) {
          queue = fresh;
          last = queue.i;
          // BLOCK-38: the visible form must follow the shared pointer. The
          // settled question is never posted again at the new index.
          if (queue.items[queue.i]) fillForm(queue.items[queue.i]);
          clearConfirm();
          // BLOCK-44: the panel labels belong to the item this tab now shows, so
          // the heading and answer line follow the same adoption as the form.
          renderOCR();
          tick();
          advancedNow = true;
        }
      }
    } catch (e) {}
    const log = readStoredArray('ocrSavedLog');
    if (log) savedLog = log;
    if (keyAppliesForQueue()) {
      let storedKey = null;
      let storedConflicts = null;
      try { storedKey = store.get('ansKey'); } catch (e) {}
      try { storedConflicts = store.get('ansKeyConflicts'); } catch (e) {}
      if (isPlainObject(storedKey)) {
        // BLOCK-27: a key corrected in another tab invalidates the confirmation
        // that was given for the old answer, like the same-tab correction.
        const keyChanged = JSON.stringify(key) !== JSON.stringify(storedKey);
        const conflictsChanged = Array.isArray(storedConflicts)
          && JSON.stringify(keyConflicts) !== JSON.stringify(storedConflicts);
        key = storedKey;
        if (Array.isArray(storedConflicts)) keyConflicts = storedConflicts;
        if (keyChanged || conflictsChanged) clearConfirm();
      }
    }
    return advancedNow;
  }
  function gateState(useQueue) {
    adoptStoredProgress();
    const q = useQueue || queue;
    const e = form.elements;
    const radio = form.querySelector('input[name=correct_option]:checked');
    const meta = currentMeta();
    return {
      queue: q,
      key: key,
      keyBatch: (() => { try { return store.get('ansKeyBatch'); } catch (err) { return null; } })(),
      keyConflicts: keyConflicts,
      meta: meta,
      confirmed: confirmTicked,
      confirmedMeta: confirmedMeta,
      activeMode: activeMode,
      activeConfirmed: activeConfirmed,
      mode: activeMode ? 'active' : 'draft',
      runMode: liveMode,
      radioLetter: radio ? 'ABCD'[Number(radio.value)] : null,
      hasImage: Boolean(e.question_image && (e.question_image.value || (e.question_image.files && e.question_image.files.length))),
      hasVideo: Boolean(e.answer_video && (e.answer_video.value || (e.answer_video.files && e.answer_video.files.length))),
      hasExplanation: Boolean(e.answer_explanation && e.answer_explanation.value && e.answer_explanation.value.trim()),
      savingMarker: store.get('ocrSaving') || null,
      saveInProgress: saveFlight.isBusy(),
      stopRequested: liveStop,
      lock: readLock(),
      tabId: autoTabId,
      now: Date.now(),
      visible: !document.hidden,
      savedLog: savedLog,
      imagePlan: imagePlanCtrl.getPlan(),
      recentRows: recentRows(),
      form: {
        question: e.question_text ? e.question_text.value : '',
        constantText: e.constant_text ? e.constant_text.value : undefined,
        options: ['option_a', 'option_b', 'option_c', 'option_d'].map(id => e[id] ? e[id].value : '')
      }
    };
  }
  const imagePlanCtrl = createStimulusImagePlan({
    $,
    getQueue: () => queue,
    parseRange: text => parseStimulusRange(text),
    renderAuto: () => renderAuto()
  });
  const planRowFor = num => imagePlanCtrl.planRowFor(num);
  const questionImagePauseReason = q => imagePlanCtrl.questionImagePauseReason(q);
  const clearImagePlan = () => imagePlanCtrl.clear();
  const renderImagePlan = () => { if (isCurrentGen()) imagePlanCtrl.render($('ocr_image_plan')); };
  function missingTextItem() {
    const pending = queue.items.slice(Number.isInteger(queue.i) && queue.i > 0 ? queue.i : 0);
    return pending.find(item => item && Array.isArray(item.flags) && item.flags.includes(MISSING_TEXT_FLAG)) || null;
  }
  function missingTextDetail(item) {
    return 'Question ' + (item && item.num != null ? item.num : '?') + ' contains a [missing] marker. Edit it and save by hand, or re-paste and Load again.';
  }
  function imageGateBlockers() {
    try {
      return autosaveBlockers(gateState()).filter(blocker => blocker && blocker.code === 'stimulus-range');
    } catch (e) {
      return [];
    }
  }
  function optionTextFor(id, value) {
    const el = $(id);
    if (!el || !el.options || value == null || value === '') return '';
    for (const option of el.options) if (option.value === String(value)) return option.text;
    return '';
  }
  function storedBatchMeta() {
    let saved = null;
    try { saved = store.get('ocrMeta'); } catch (e) { return null; }
    if (!isPlainObject(saved) || !saved.subject_id || !saved.exam_category_id || !saved.exam_year) return null;
    return {
      subject: saved.subject_id,
      category: saved.exam_category_id,
      year: saved.exam_year,
      subjectText: optionTextFor('subject_id', saved.subject_id),
      categoryText: optionTextFor('exam_category_id', saved.exam_category_id)
    };
  }
  function batchLabel() {
    const live = currentMeta();
    // FIX-5: the native save reloads the page and resets the form, so the batch
    // metadata comes from the last complete capture or from the stored meta.
    const meta = live.subject && live.category && live.year
      ? live
      : (batchMeta || storedBatchMeta() || live);
    const name = (meta.subjectText || '?') + ' / ' + (meta.categoryText || '?') + ' / ' + (meta.year || '?');
    const count = queue.items.length;
    if (!count) return name;
    const first = queue.items[0].num;
    const last = queue.items[count - 1].num;
    const range = first != null && last != null ? ' (#' + first + ' to #' + last + ')' : '';
    return name + ' — ' + count + ' question' + (count === 1 ? '' : 's') + range;
  }
  function renderBatchConfirm() {
    const box = $('ocr_batch_confirm');
    if (!box) return;
    box.textContent = '';
    if (!queue.items.length) { box.hidden = true; return; }
    box.hidden = false;
    const meta = currentMeta();
    if (confirmTicked && !confirmedMeta) confirmedMeta = { subject: meta.subject, category: meta.category, year: meta.year };
    const summary = document.createElement('div');
    summary.textContent = 'Batch: ' + batchLabel() + ', ' + Object.keys(key).length + ' key answers.';
    box.appendChild(summary);
    const yearLine = document.createElement('div');
    const yearStrong = document.createElement('strong');
    yearStrong.textContent = 'Year: ' + (meta.year || '?');
    yearLine.appendChild(yearStrong);
    box.appendChild(yearLine);
    const scopeNote = document.createElement('div');
    scopeNote.textContent = 'Check the year. Duplicate checks only compare questions from the same year and category. They also only see this batch and the 20 newest rows on the page.';
    box.appendChild(scopeNote);
    const modeLine = document.createElement('div');
    modeLine.textContent = activeMode ? 'Mode: ACTIVE. Saved questions go live immediately.' : 'Mode: draft (inactive).';
    if (activeMode) {
      modeLine.style.color = '#b00020';
      modeLine.style.fontWeight = 'bold';
    }
    box.appendChild(modeLine);
    if (!queue.batchId) {
      const legacy = document.createElement('div');
      legacy.textContent = 'This queue has no batch identity. Paste the questions again.';
      box.appendChild(legacy);
    }
    if (keyConflicts.length) {
      const conflict = document.createElement('div');
      conflict.textContent = 'Key conflict: question ' + keyConflicts[0].num + ' has ' + keyConflicts[0].letters.join(', ') + '.';
      box.appendChild(conflict);
    }
    const label = document.createElement('label');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.id = 'ocr_confirm_tick';
    cb.checked = confirmTicked;
    cb.onchange = () => {
      confirmTicked = cb.checked;
      activeConfirmed = cb.checked;
      if (cb.checked) {
        const m = currentMeta();
        confirmedMeta = { subject: m.subject, category: m.category, year: m.year };
      } else {
        confirmedMeta = null;
      }
      renderAuto();
    };
    label.appendChild(cb);
    label.appendChild(document.createTextNode(activeMode
      ? ' I checked the batch and understand these save live.'
      : ' I checked the batch details.'));
    box.appendChild(label);
  }
  function savedCopyText() {
    const entries = savedForBatch(savedLog, queue.batchId);
    if (!entries.length) return 'No saves in this batch.';
    return 'Batch: ' + batchLabel() + '\n' + entries.map(entry => unverifiedSaves([entry]).length
      ? 'Question ' + entry.num + ' (#' + entry.id + '): active status not verified'
      : 'Question ' + entry.num + ' saved as #' + entry.id + '.'
    ).join('\n');
  }
  function renderSaved() {
    const box = $('ocr_saved_box');
    const list = $('ocr_saved_list');
    if (!box || !list) return;
    const entries = savedForBatch(savedLog, queue.batchId);
    const warned = entries.length > 0 && unverifiedSaves(entries).length > 0;
    box.hidden = !entries.length;
    list.textContent = '';
    if (!entries.length) return;
    box.style.color = warned ? '#8a4b00' : '#0d6b3f';
    box.style.background = warned ? '#fff4e5' : '#eef8f1';
    box.style.border = '1px solid ' + (warned ? '#d97706' : '#2e9e63');
    box.style.borderLeft = '4px solid ' + (warned ? '#d97706' : '#2e9e63');
    box.style.borderRadius = '6px';
    box.style.padding = '8px 10px';
    box.style.marginTop = '10px';
    list.style.fontWeight = 'bold';
    const batchLine = document.createElement('div');
    batchLine.textContent = 'Batch: ' + batchLabel();
    const savedLine = document.createElement('div');
    savedLine.textContent = formatSavedRange(entries);
    list.appendChild(batchLine);
    list.appendChild(savedLine);
  }
  function formatBatchHistoryDate(ms) {
    const d = new Date(Number(ms));
    if (!Number.isFinite(d.getTime())) return '?';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const pad = n => String(n).padStart(2, '0');
    return pad(d.getDate()) + ' ' + months[d.getMonth()] + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function formatBatchHistoryIds(ids) {
    const unique = Array.from(new Set((Array.isArray(ids) ? ids : [])
      .map(id => Number(id))
      .filter(id => Number.isFinite(id) && id > 0))).sort((a, b) => a - b);
    if (!unique.length) return '';
    if (unique.length === 1) return '1 saved (#' + unique[0] + ')';
    let contiguous = true;
    for (let i = 1; i < unique.length; i++) {
      if (unique[i] !== unique[i - 1] + 1) { contiguous = false; break; }
    }
    const range = contiguous
      ? '#' + unique[0] + '–#' + unique[unique.length - 1]
      : unique.map(id => '#' + id).join(', ');
    return unique.length + ' saved (' + range + ')';
  }
  function renderBatchHistory() {
    const box = $('ocr_batch_history');
    const list = $('ocr_batch_history_list');
    if (!box || !list) return;
    list.textContent = '';
    const lines = [];
    (Array.isArray(batchHistory) ? batchHistory : []).slice(0, 15).forEach(entry => {
      if (!entry || !entry.batchId || !Array.isArray(entry.ids) || !entry.ids.length) return;
      const saved = formatBatchHistoryIds(entry.ids);
      if (!saved) return;
      const meta = [entry.subject || '?', entry.category || '?', entry.year || '?'].join(' / ');
      lines.push(formatBatchHistoryDate(entry.at) + ' · ' + meta + ' · ' + saved
        + (entry.mode ? ' · ' + entry.mode : ''));
    });
    box.hidden = lines.length === 0;
    if (!lines.length) return;
    lines.forEach(line => {
      const row = document.createElement('div');
      row.textContent = line;
      list.appendChild(row);
    });
  }
  function recordBatchHistory(logOverride, batchIdOverride) {
    try {
      const targetBatchId = batchIdOverride !== undefined ? batchIdOverride : queue.batchId;
      const targetLog = Array.isArray(logOverride) ? logOverride : savedLog;
      const meta = currentMeta();
      const entry = makeBatchHistoryEntry({
        batchId: targetBatchId,
        subject: meta.subjectText || meta.subject,
        category: meta.categoryText || meta.category,
        year: meta.year,
        entries: savedForBatch(targetLog, targetBatchId),
        at: Date.now()
      });
      if (!entry) return;
      let stored = batchHistory;
      try {
        const current = store.get('ocrBatchHistory');
        if (Array.isArray(current)) stored = current;
      } catch (e) {}
      batchHistory = upsertBatchHistory(stored, entry, 15);
      store.set('ocrBatchHistory', batchHistory);
    } catch (e) {}
    if (myGen === owner.gen) {
      try { renderBatchHistory(); } catch (e) {}
    }
  }
  function renderPaused() {
    const box = $('ocr_paused');
    const text = $('ocr_paused_text');
    const link = $('ocr_paused_check');
    if (!box || !text) return;
    let marker = null;
    try { marker = store.get('ocrSaving'); } catch (e) {}
    if (!marker || saveFlight.isBusy()) { box.hidden = true; if (link) link.hidden = true; return; }
    box.hidden = false;
    const when = marker.at ? new Date(marker.at).toLocaleTimeString() : 'an earlier time';
    text.textContent = 'Question ' + (marker.num == null ? '?' : marker.num) + ' may have saved at ' + when + '. It was not retried. Check Recently Added Questions first.';
    if (link) {
      let url = checkListUrl(location.pathname, marker);
      if (!url) {
        try {
          const meta = store.get('ocrMeta');
          if (meta) url = checkListUrl(location.pathname, { subject: meta.subject_id, category: meta.exam_category_id, year: meta.exam_year });
        } catch (e) {}
      }
      link.hidden = !url;
      if (url) link.href = url;
    }
  }
  const DRY_COLORS = { idle: '#0f766e', running: '#0f766e', stopping: '#0f766e', complete: '#0f766e', stale: '#0f766e', stopped: '#b45309', blocked: '#b45309', paused: '#b45309' };
  const LIVE_COLORS = { idle: '#6b7280', running: '#1769aa', stopping: '#b45309', stopped: '#b45309', paused: '#b45309', 'paused-image': '#b45309', incomplete: '#b45309', complete: '#0d6b3f', blocked: '#b00020', 'needs-check': '#b00020' };
  function dryLabel() { return dryState.toUpperCase(); }
  function liveLabel() {
    if (liveState === 'paused-image') return 'PAUSED (IMAGE)';
    return liveState === 'needs-check' ? 'NEEDS-CHECK' : liveState.toUpperCase();
  }
  function renderDryProgress() {
    const box = $('ocr_dry_progress');
    const bar = $('ocr_dry_progress_bar');
    const label = $('ocr_dry_progress_text');
    if (!box || !bar || !label) return;
    box.hidden = !dryTotal;
    if (!dryTotal) return;
    bar.max = dryTotal;
    bar.value = Math.min(dryChecked, dryTotal);
    label.textContent = dryChecked + '/' + dryTotal;
  }
  function renderLiveProgress() {
    const box = $('ocr_live_progress');
    const bar = $('ocr_live_progress_bar');
    const label = $('ocr_live_progress_text');
    if (!box || !bar || !label) return;
    const total = queue.items.length;
    box.hidden = !total;
    if (!total) return;
    bar.max = total;
    bar.value = Math.min(queue.i, total);
    label.textContent = queue.i + '/' + total + (liveMode ? ' · ' + (liveMode === 'active' ? 'ACTIVE' : 'draft') : '');
  }
  function renderDry() {
    const status = $('ocr_dry_status');
    if (!status) return;
    let detail = dryStatus;
    if (dryState === 'running') detail = dryChecked + '/' + dryTotal + ' checked.';
    else if (dryState === 'idle' && !detail) detail = 'Dry run is idle.';
    status.textContent = dryLabel() + (detail ? ' — ' + detail : '');
    status.style.color = DRY_COLORS[dryState] || '#0f766e';
    const panel = $('ocr_dry_panel');
    if (panel) panel.style.borderLeftColor = status.style.color;
    const blocked = $('ocr_dry_blocked');
    blocked.textContent = dryBlocked;
    blocked.style.color = dryBlocked ? '#b45309' : '';
    blocked.style.fontWeight = dryBlocked ? 'bold' : '';
    renderDryProgress();
  }
  function renderLive() {
    const status = $('ocr_live_status');
    if (!status) return;
    let detail = liveStatus;
    if (liveState === 'running') {
      detail = (liveMode === 'active' ? 'ACTIVE' : 'draft') + ': ' + queue.i + '/' + queue.items.length + ' done · ' + liveRunCount + ' saved this run.';
    } else if (liveState === 'idle' && !detail) {
      detail = savedForBatch(savedLog, queue.batchId).length ? 'Idle.' : 'Auto-save is idle.';
    }
    status.textContent = liveLabel() + (detail ? ' — ' + detail : '');
    status.style.color = LIVE_COLORS[liveState] || '#6b7280';
    const panel = $('ocr_live_panel');
    if (panel) panel.style.borderLeftColor = status.style.color;
    const blocked = $('ocr_live_blocked');
    const missing = missingTextItem();
    const blockedText = liveBlocked || (missing ? 'Cannot auto-save: ' + missingTextDetail(missing) : '');
    blocked.textContent = blockedText;
    blocked.style.color = blockedText ? '#b00020' : '';
    blocked.style.fontWeight = blockedText ? 'bold' : '';
    renderLiveProgress();
  }
  function renderAuto() {
    if (!isCurrentGen() || !$('ocr_live_status')) return;
    const modeBox = $('ocr_active_mode');
    if (modeBox) {
      modeBox.disabled = anyRunning();
      modeBox.checked = activeMode;
    }
    renderBatchConfirm();
    const marker = (() => { try { return store.get('ocrSaving'); } catch (e) { return null; } })();
    const disabled = anyRunning() || saveFlight.isBusy()
      || !confirmTicked || (activeMode && !activeConfirmed) || Boolean(marker)
      || !queue.items[queue.i] || Boolean(missingTextItem()) || imageGateBlockers().length > 0;
    $('ocr_auto_start').disabled = disabled;
    $('ocr_auto_stop').disabled = !liveRunning;
    $('ocr_auto_dry').disabled = anyRunning();
    $('ocr_auto_dry_stop').disabled = !dryRunning;
    renderDry();
    renderLive();
    renderSaved();
    renderBatchHistory();
    renderPaused();
  }
  function syncLiveStateFromStorage() {
    const derived = deriveLiveState(queue, savedLog);
    liveBlocked = '';
    liveRunCount = 0;
    if (derived === 'complete') {
      liveState = 'complete';
      liveStatus = 'Batch complete: ' + batchLabel() + ' · ' + savedForBatch(savedLog, queue.batchId).length + ' saved.';
    } else if (derived === 'incomplete') {
      liveState = 'incomplete';
      liveStatus = 'queue resumed at ' + (queue.i + 1) + ' of ' + queue.items.length;
    } else {
      liveState = 'idle';
      liveStatus = '';
    }
  }
  function invalidateDry(reason) {
    if (dryRunning) {
      dryStop = true;
      dryState = 'stale';
      dryStatus = reason || '';
      dryBlocked = '';
      return;
    }
    if (dryState !== 'idle') {
      dryState = 'stale';
      dryStatus = reason || '';
      dryBlocked = '';
    }
  }
  function scheduleAutoDry() {
    const token = ++loadToken;
    const attempt = () => {
      if (token !== loadToken) return;
      if (!queue.items.length) return;
      if (anyRunning()) { setTimeout(attempt, 100); return; }
      runDry();
    };
    setTimeout(attempt, 0);
  }
  function resetConfirm() {
    confirmTicked = true;
    confirmedMeta = null;
    activeMode = true;
    activeConfirmed = true;
    const modeBox = $('ocr_active_mode');
    if (modeBox) modeBox.checked = true;
  }
  function clearConfirm() {
    confirmTicked = false;
    confirmedMeta = null;
    activeConfirmed = false;
  }
  function showLiveBlocked(blocker) {
    liveBlocked = blockerText(blocker);
    liveState = 'blocked';
  }
  function setResult(text, danger, diag) {
    if (!isCurrentGen()) return;
    const r = $('ans_res');
    if (!r) return;
    r.textContent = text;
    r.style.color = danger ? '#b00020' : '#1769aa';
    let d = $('ans_diag');
    if (!d && diag) {
      d = document.createElement('div');
      d.id = 'ans_diag';
      d.className = 'admin-note';
      d.style.color = '#b00020';
      d.style.wordBreak = 'break-word';
      if (r.insertAdjacentElement) r.insertAdjacentElement('afterend', d);
    }
    if (d) {
      d.textContent = diag || '';
      d.hidden = !diag;
    }
  }
  function busySaving() {
    if (!saveFlight.isBusy()) return false;
    if (liveRunning) { liveStop = true; if (liveState === 'running') liveState = 'stopping'; }
    if (dryRunning) { dryStop = true; if (dryState === 'running') dryState = 'stopping'; }
    liveBlocked = busyNotice;
    renderAuto();
    return true;
  }
  function markLiveComplete() {
    const savedCount = savedForBatch(savedLog, queue.batchId).length;
    liveState = 'complete';
    liveStatus = 'Batch complete: ' + batchLabel() + ' · ' + savedCount + ' saved.';
    liveBlocked = '';
  }
  function markLiveStopped() {
    if (liveState !== 'paused' && liveState !== 'paused-image' && liveState !== 'needs-check' && liveState !== 'blocked') {
      liveState = 'stopped';
      liveStatus = 'Stopped.';
    }
  }
  const saveFlight = createStimulusSaveFlight({
    form,
    owner,
    store,
    $,
    isPlainObject,
    currentMeta,
    selectedText,
    getQueue: () => queue,
    setQueue: next => { queue = next; },
    getSavedLog: () => savedLog,
    setSavedLog: next => { savedLog = next; },
    getLast: () => last,
    setLast: next => { last = next; },
    cur: () => cur(),
    planRowFor,
    invalidateDry,
    recordBatchHistory,
    showOCR: auto => showOCR(auto),
    tick: ask => tick(ask),
    renderAuto,
    saveMeta,
    syncSharedState: adoptStoredProgress,
    logHasSaved: (log, batchId, num) => savedForBatch(log, batchId).some(entry => entry && entry.num === num),
    setResult,
    setLiveBlocked: msg => { liveBlocked = msg; },
    setLiveState: st => { liveState = st; },
    setLiveStop: flag => { liveStop = flag; },
    getUnverifiedStreak: () => unverifiedStreak,
    setUnverifiedStreak: next => { unverifiedStreak = next; },
    clearBusyNotice: () => { if (liveBlocked === busyNotice) liveBlocked = ''; },
    busyNotice
  });
  function renderOCR() {
    if (!isCurrentGen()) return;
    const q = queue.items[queue.i];
    const active = queue.items.length > 0;
    $('ocr_input').hidden = q !== undefined;
    $('ocr_goto').hidden = !active;
    $('ocr_skip').hidden = !q;
    $('ocr_reset').hidden = !active;
    $('ocr_save_flag').hidden = !(q && q.flags.length);
    $('ocr_save_flag').textContent = q && q.flags.length ? `Check this one: ${q.flags.join(', ')}` : '';
    $('ocr_status').innerHTML = !active ? '' : !q ? `All ${queue.items.length} questions done.` : `Question ${queue.i + 1} of ${queue.items.length} (book number ${q.num ?? '?'})` + (q.flags.length ? `<div class="admin-alert admin-error">Check this one: ${q.flags.join(', ')}</div>` : '');
    renderImagePlan();
    renderAuto();
  }
  function showOCR(auto) {
    if (!isCurrentGen()) return;
    const q = queue.items[queue.i];
    if (q) fillForm(q, auto);
    // BLOCK-43: a finished list has no current item, so the last saved question
    // must not stay in the form ready to be posted again.
    else if (queue.items.length) clearItemFields();
    renderOCR();
  }
  function copyText(text) {
    const done = () => {
      if (!isCurrentGen()) return;
      if (liveState === 'idle') liveStatus = 'Saved list copied.';
      renderAuto();
    };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove();
      done();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }
  async function runDry() {
    if (anyRunning()) return;
    dryRunning = true;
    dryStop = false;
    dryState = 'running';
    dryStatus = '';
    dryBlocked = '';
    dryChecked = 0;
    dryImageCount = 0;
    const dq = { items: queue.items.slice(), i: queue.i, batchId: queue.batchId };
    dryTotal = Math.max(0, dq.items.length - dq.i);
    renderAuto();
    while (true) {
      if (!isCurrentGen()) { dryRunning = false; return; }
      const q = dq.items[dq.i];
      if (!q) break;
      if (dryStop) {
        if (dryState !== 'stale') {
          dryState = 'stopped';
          dryStatus = 'stopped at ' + dryChecked + '/' + dryTotal + '.';
        }
        break;
      }
      const st = gateState(dq);
      st.confirmed = true;
      st.activeConfirmed = true;
      st.runMode = st.mode;
      st.form = null;
      st.savingMarker = null;
      st.lock = null;
      st.visible = true;
      st.saveInProgress = false;
      st.stopRequested = false;
      const k = st.key && st.key[q.num];
      st.radioLetter = ['A', 'B', 'C', 'D'].includes(k) ? k : null;
      const blockers = autosaveBlockers(st);
      if (blockers.length) {
        dryState = 'blocked';
        dryBlocked = blockerText(blockers[0]);
        dryStatus = dryChecked + ' of ' + dryTotal + ' checked; stops at #' + (q.num == null ? '?' : q.num) + '.';
        break;
      }
      if (questionImagePauseReason(q)) {
        dryState = 'paused';
        dryStatus = 'would pause at #' + (q.num == null ? '?' : q.num) + ' for an image; ' + dryChecked + ' of ' + dryTotal + ' checked.';
        break;
      }
      if (planRowFor(q.num)) dryImageCount++;
      dq.i++;
      dryChecked++;
      renderAuto();
      await sleep(0);
    }
    if (dryState === 'running' || dryState === 'stopping') {
      if (dryState === 'stopping' || dryStop) {
        dryState = 'stopped';
        dryStatus = 'stopped at ' + dryChecked + '/' + dryTotal + '.';
      } else if (!dryTotal) {
        dryState = 'complete';
        dryStatus = 'Nothing to dry-run.';
      } else {
        dryState = 'complete';
        dryStatus = 'all ' + dryTotal + ' would save as ' + (activeMode ? 'ACTIVE' : 'draft')
          + (dryImageCount ? '; ' + dryImageCount + ' with image attached' : '') + '.';
      }
    }
    dryRunning = false;
    dryStop = false;
    if (!isCurrentGen()) return;
    dryStamp = dryState === 'stale' ? null : JSON.stringify({
      batchId: queue.batchId || '',
      i: queue.i,
      subject: currentMeta().subject,
      category: currentMeta().category,
      year: currentMeta().year,
      key: JSON.stringify(key),
      activeMode: activeMode
    });
    renderAuto();
  }
  async function runAuto() {
    if (anyRunning()) return;
    const runToken = ++liveToken;
    liveStop = false;
    liveRunCount = 0;
    unverifiedStreak = 0;
    liveBlocked = '';
    liveStatus = '';
    liveMode = activeMode ? 'active' : 'draft';
    const initial = autosaveBlockers(gateState());
    if (initial.length) { showLiveBlocked(initial[0]); renderAuto(); return; }
    if (!acquireLock()) { showLiveBlocked({ code: 'lock', detail: 'Another tab is auto-saving.' }); renderAuto(); return; }
    liveRunning = true;
    liveState = 'running';
    renderAuto();
    try {
      while (true) {
        if (runToken !== liveToken) return;
        if (!queue.items[queue.i]) { markLiveComplete(); break; }
        if (liveStop) { markLiveStopped(); break; }
        const blockers = autosaveBlockers(gateState());
        if (blockers.length) { showLiveBlocked(blockers[0]); break; }
        const current = queue.items[queue.i];
        const pauseReason = questionImagePauseReason(current);
        if (pauseReason) {
          liveState = 'paused-image';
          liveStatus = 'Paused at question ' + (current.num == null ? '?' : current.num)
            + ': ' + pauseReason + '. Save it by hand, then press Start again.';
          liveBlocked = '';
          break;
        }
        const result = await saveFlight.saveCurrentQuestion({ auto: true, active: liveMode === 'active' });
        if (runToken !== liveToken) return;
        if (result.kind !== 'saved') {
          if (result.message) liveBlocked = result.message;
          if (result.kind === 'ambiguous') liveState = 'needs-check';
          else liveState = 'blocked';
          break;
        }
        liveRunCount++;
        renderAuto();
        if (result.failed || liveState === 'needs-check') break;
        if (!queue.items[queue.i]) { markLiveComplete(); break; }
        if (liveStop) { markLiveStopped(); break; }
        await sleep(1500);
      }
    } finally {
      liveRunning = false;
      releaseLock();
      if (!isCurrentGen()) return;
      if (runToken === liveToken && (liveState === 'running' || liveState === 'stopping')) {
        liveState = 'blocked';
        liveBlocked = 'The run stopped after an unexpected error. Check the list before starting again.';
      }
      renderAuto();
    }
  }
  $('ocr_load').onclick = () => {
    if (busySaving()) return;
    if (liveRunning) { liveStop = true; if (liveState === 'running') liveState = 'stopping'; liveStatus = 'Stopping for a new Load.'; }
    if (dryRunning) { dryStop = true; if (dryState === 'running') dryState = 'stopping'; }
    const raw = $('ocr_text').value;
    const parsed = parsePaste(raw);
    const parts = parsed.sections || { questions: '', answers: '', how: 'none', boundary: '' };
    const items = parsed.items || [];
    const newKey = parsed.key || {};
    const salvaged = Boolean(parsed.sectionEvidence && parsed.sectionEvidence.salvaged);
    const salvageInserts = (parsed.sectionEvidence && parsed.sectionEvidence.inserts) || 0;
    const hasKey = Object.keys(newKey).length > 0;
    if (!items.length) {
      if (hasKey) {
        clearConfirm();
        key = newKey;
        keyConflicts = parsed.keyConflicts || [];
        store.set('ansKey', key);
        store.set('ansKeyConflicts', keyConflicts);
        if (queue.batchId) {
          store.set('ansKeyBatch', queue.batchId);
        } else {
          store.del('ansKeyBatch');
          if (queue.items.length) {
            queue.how = 'key-paste';
            saveQ();
          }
        }
        if (queue.items[queue.i]) fillForm(queue.items[queue.i]);
        if (applyHeaderInfo(parts.boundary || '', parts.answers || '')) saveMeta();
        tick(true);
        if (keyAppliesForQueue()) $('ans_msg').textContent += ' (' + Object.keys(key).length + ' answers in key.)';
        invalidateDry('the answer key changed');
        renderOCR();
        $('ocr_status').innerHTML += ' Answer key only (' + Object.keys(key).length + ' entries, ' + (parts.how || 'none') + '). Question queue left unchanged.';
        scheduleAutoDry();
        return;
      }
      resetConfirm();
      renderAuto();
      return alert('No questions found in that text.');
    }
    applyHeaderInfo(parts.questions || raw, parts.boundary || '', parts.answers || '');
    saveMeta();
    key = hasKey ? newKey : {};
    keyConflicts = hasKey ? (parsed.keyConflicts || []) : [];
    resetConfirm();
    const batchId = newBatchId();
    if (hasKey) {
      store.set('ansKey', key);
      store.set('ansKeyConflicts', keyConflicts);
      store.set('ansKeyBatch', batchId);
    } else {
      store.del('ansKey');
      store.del('ansKeyConflicts');
      store.del('ansKeyBatch');
    }
    queue = { items, i: 0, batchId };
    clearImagePlan();
    saveQ();
    liveToken++;
    liveState = 'idle';
    liveStatus = '';
    liveBlocked = '';
    liveRunCount = 0;
    liveMode = null;
    invalidateDry('a new batch was loaded');
    showOCR();
    if (salvaged) {
      $('ocr_status').innerHTML += '<div class="admin-note">OCR boundaries repaired (' + salvageInserts + ' inserts); verify the split.</div>';
    }
    if (hasKey) {
      tick();
      if (keyAppliesForQueue()) $('ans_msg').textContent += ' (' + Object.keys(key).length + ' answers in key.)';
      $('ocr_status').innerHTML += ' Answer key: ' + Object.keys(key).length + ' entries (' + (parts.how || 'none') + ').';
    } else {
      $('ans_msg').textContent = 'No answer key section detected. Any earlier key was cleared.';
      $('ocr_status').innerHTML += '<div class="admin-note">No answer-key section detected. Questions loaded with no key. Add a divider like <code>=== ANSWER KEY ===</code> on its own line if the key was missed.</div>';
    }
    scheduleAutoDry();
  };
  $('ocr_paste_clipboard').onclick = async () => {
    const ta = $('ocr_text');
    try {
      if (!navigator.clipboard || !navigator.clipboard.readText) throw new Error('unsupported');
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        ta.focus();
        return alert('Clipboard is empty.');
      }
      ta.value = text;
      ta.focus();
    } catch (e) {
      ta.focus();
      alert('Could not read the clipboard. Long-press the box and paste.');
    }
  };
  $('ocr_clear_text').onclick = () => { $('ocr_text').value = ''; };
  $('ocr_goto').onclick = () => {
    if (busySaving()) return;
    if (liveRunning) { liveStop = true; if (liveState === 'running') liveState = 'stopping'; }
    if (dryRunning) { dryStop = true; if (dryState === 'running') dryState = 'stopping'; }
    const curQ = queue.items[queue.i];
    const ans = prompt('Go to book question number:', curQ && curQ.num != null ? String(curQ.num) : '');
    if (ans === null) return;
    const n = parseInt(ans, 10);
    if (!(n > 0)) return;
    let idx = queue.items.findIndex(x => x.num === n);
    if (idx < 0 && n <= queue.items.length) idx = n - 1;
    if (idx < 0) {
      alert('No loaded question with book number ' + n + ' (or list position ' + n + ').');
      return;
    }
    queue.i = idx;
    saveQ();
    invalidateDry('the queue position changed');
    showOCR();
  };
  $('ocr_skip').onclick = () => {
    if (busySaving()) return;
    if (liveRunning) { liveStop = true; if (liveState === 'running') liveState = 'stopping'; }
    if (dryRunning) { dryStop = true; if (dryState === 'running') dryState = 'stopping'; }
    queue.i++;
    saveQ();
    invalidateDry('the queue position changed');
    showOCR();
  };
  $('ocr_reset').onclick = () => {
    if (busySaving()) return;
    if (liveRunning) { liveStop = true; if (liveState === 'running') liveState = 'stopping'; }
    if (dryRunning) { dryStop = true; if (dryState === 'running') dryState = 'stopping'; }
    resetConfirm();
    queue = { items: [], i: 0 };
    clearImagePlan();
    saveQ();
    key = {};
    keyConflicts = [];
    store.del('ansKey');
    store.del('ansKeyBatch');
    store.del('ansKeyConflicts');
    invalidateDry('the queue was reset');
    liveToken++;
    liveState = 'idle';
    liveStatus = '';
    liveBlocked = '';
    liveRunCount = 0;
    liveMode = null;
    $('ans_msg').textContent = 'Queue and key cleared.';
    $('ocr_input').hidden = false;
    renderOCR();
  };
  $('ocr_show').onclick = () => { $('ocr_input').hidden = false; $('ocr_text').focus(); };
  $('ocr_auto_start').onclick = () => runAuto();
  $('ocr_active_mode').onchange = () => {
    if (anyRunning()) { $('ocr_active_mode').checked = activeMode; return; }
    activeMode = $('ocr_active_mode').checked;
    clearConfirm();
    invalidateDry('the save mode changed');
    renderAuto();
  };
  $('ocr_auto_stop').onclick = () => {
    if (!liveRunning) return;
    liveStop = true;
    liveState = 'stopping';
    liveStatus = 'Stopping after the current save.';
    renderAuto();
  };
  $('ocr_auto_dry').onclick = () => runDry();
  $('ocr_auto_dry_stop').onclick = () => {
    if (!dryRunning) return;
    dryStop = true;
    dryState = 'stopping';
    dryStatus = 'Stopping.';
    renderAuto();
  };
  $('ocr_saved_copy').onclick = () => copyText(savedCopyText());
  $('ocr_paused_clear').onclick = () => { store.del('ocrSaving'); liveBlocked = ''; renderAuto(); };
  const onVisibilityChange = () => {
    if (document.hidden && liveRunning) {
      liveStop = true;
      liveState = 'paused';
      liveStatus = 'Paused because the tab was hidden. Start again when ready.';
      renderAuto();
      return;
    }
    if (!document.hidden) {
      // BLOCK-26 & BLOCK-27: a tab brought forward shows what the shared state
      // now says, not the batch it left behind.
      adoptStoredProgress();
      renderAuto();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);
  const fieldCleanups = [];
  FIELDS.forEach(id => {
    const el = $(id);
    if (!el) return;
    const onFieldChange = () => {
      if (liveRunning) { liveStop = true; if (liveState === 'running') liveState = 'stopping'; }
      if (dryRunning) { dryStop = true; if (dryState === 'running') dryState = 'stopping'; }
      clearConfirm();
      invalidateDry('the metadata changed');
      renderAuto();
    };
    el.addEventListener('change', onFieldChange);
    fieldCleanups.push(() => { if (typeof el.removeEventListener === 'function') el.removeEventListener('change', onFieldChange); });
  });
  const storedKey = store.get('ansKey');
  let key = isPlainObject(storedKey) ? storedKey : {};
  if (storedKey !== null && storedKey !== undefined && !isPlainObject(storedKey)) store.del('ansKey');
  const storedConflicts = store.get('ansKeyConflicts');
  let keyConflicts = Array.isArray(storedConflicts) ? storedConflicts : [];
  function cur() {
    const q = store.get('ocrQueue');
    return isPlainObject(q) && Array.isArray(q.items) && q.items[q.i]
      ? { i: q.i, n: q.items[q.i].num, q: q.items[q.i] }
      : { i: -1, n: null };
  }
  function tick(ask) {
    const m = $('ans_msg');
    if (!Object.keys(key).length) {
      m.textContent = 'No key saved yet.';
      return;
    }
    if (!keyAppliesForQueue()) {
      m.textContent = 'Stored key (' + Object.keys(key).length + ' answers) belongs to another list and was not applied.';
      return;
    }
    const c = cur();
    let n = c.n;
    if (n == null && ask && c.i < 0) {
      n = parseInt(prompt('Book question number?'), 10);
    }
    if (!n) {
      m.textContent = 'No question number. Pick the answer yourself.';
      return;
    }
    const a = key[n];
    if (!a) {
      m.textContent = 'No answer for number ' + n + ' in the key. Pick it yourself.';
      return;
    }
    let idx = 'ABCD'.indexOf(a), note = '';
    if (idx < 0) {
      if (!(c.q && c.q[a.toLowerCase()])) {
        m.textContent = 'Key says ' + a + ' for number ' + n + ', but no Option ' + a + ' text is loaded. Pick the answer yourself.';
        return;
      }
      idx = 3;
      note = ' (Option ' + a + ' was placed in Option D)';
    }
    const radio = document.querySelector(`input[name="correct_option"][value="${idx}"]`);
    if (radio) radio.checked = true;
    m.textContent = 'Question ' + n + ': ticked Option ' + 'ABCD'[idx] + ' from the answer key' + note + '. Check it before saving.';
  }
  $('ans_clear').onclick = () => {
    if (busySaving()) return;
    if (liveRunning) { liveStop = true; if (liveState === 'running') liveState = 'stopping'; }
    if (dryRunning) { dryStop = true; if (dryState === 'running') dryState = 'stopping'; }
    clearConfirm();
    key = {};
    keyConflicts = [];
    store.del('ansKey');
    store.del('ansKeyBatch');
    store.del('ansKeyConflicts');
    if (!queue.batchId && queue.how) {
      delete queue.how;
      saveQ();
    }
    invalidateDry('the answer key changed');
    $('ans_msg').textContent = 'Key cleared.';
    renderAuto();
  };
  function onFormSubmit(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!queue.items.length) saveMeta();
    const b = form.querySelector('button[type=submit]');
    if (saveFlight.isBusy()) {
      setResult(busyNotice, false);
      return;
    }
    const marker = store.get('ocrSaving');
    if (marker) {
      setResult("An earlier save is unconfirmed. Check the list, then tap 'I checked. Clear warning.'", true);
      return;
    }
    if (liveRunning) { liveStop = true; if (liveState === 'running') liveState = 'stopping'; }
    if (b) b.disabled = true;
    setResult('Saving...', false);
    saveFlight.saveCurrentQuestion({ auto: false }).then(() => {
      if (!isCurrentGen()) return;
      if (b && !saveFlight.isBusy()) b.disabled = false;
      renderAuto();
    }).catch(() => {
      if (!isCurrentGen()) return;
      if (b && !saveFlight.isBusy()) b.disabled = false;
      renderAuto();
    });
  }
  // BLOCK-43: a finished list has no current item. Native validation would
  // silently swallow the click on the cleared required fields, so the refusal
  // is stated before it and no request is made.
  const submitButton = form.querySelector('button[type=submit]');
  const onSaveClick = e => {
    if (!queue.items.length || queue.items[queue.i]) return;
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    setResult('Every question in this list is done. Load a new paste or Reset Queue to add another.', true);
  };
  if (submitButton && typeof submitButton.addEventListener === 'function') {
    submitButton.addEventListener('click', onSaveClick, true);
    fieldCleanups.push(() => {
      if (typeof submitButton.removeEventListener === 'function') submitButton.removeEventListener('click', onSaveClick, true);
    });
  }
  form.addEventListener('submit', onFormSubmit, true);
  const pollId = setInterval(() => {
    const c = cur().i;
    if (c !== last) {
      last = c;
      tick();
    }
  }, 600);
  form.__ocrStimulusCleanup = () => {
    owner.gen++;
    loadToken++;
    liveToken++;
    liveStop = true;
    dryStop = true;
    clearInterval(pollId);
    if (autoHeartbeat) { clearTimeout(autoHeartbeat); autoHeartbeat = null; }
    if (typeof document.removeEventListener === 'function') document.removeEventListener('visibilitychange', onVisibilityChange);
    if (typeof form.removeEventListener === 'function') form.removeEventListener('submit', onFormSubmit, true);
    fieldCleanups.forEach(fn => fn());
  };
  syncLiveStateFromStorage();
  hadServerError ? renderOCR() : showOCR();
  tick();
  const adopted = saveFlight.attachObserver(sb, myGen, outcome => {
    if (!isCurrentGen()) return;
    queue = normalizeStoredQueue(store.get('ocrQueue'));
    const nextLog = store.get('ocrSavedLog');
    savedLog = Array.isArray(nextLog) ? nextLog : [];
    const nextHist = store.get('ocrBatchHistory');
    batchHistory = Array.isArray(nextHist) ? nextHist : [];
    syncLiveStateFromStorage();
    clearConfirm();
    if (outcome && outcome.clearFields) {
      saveFlight.clearFormTransientFields();
      saveMeta();
      invalidateDry('a save advanced the queue');
      showOCR(outcome.auto);
      last = cur().i;
      if (last > -1) tick();
      else {
        form.reset();
        if ($('constant_text')) $('constant_text').value = '';
      }
    } else {
      showOCR();
      last = cur().i;
      if (last > -1) tick();
    }
    if (outcome && outcome.resultText) {
      setResult(outcome.resultText, Boolean(outcome.danger), outcome.diag || '');
    }
    renderAuto();
  });
  if (adopted) {
    clearConfirm();
    renderAuto();
  } else if (reactivated && queue.items.length) {
    clearConfirm();
    renderAuto();
  }
}
