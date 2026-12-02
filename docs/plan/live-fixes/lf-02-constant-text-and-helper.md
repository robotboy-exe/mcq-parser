# LF02 — Passage/Cloze `constant_text` & Deployed Helper Answer Key

- **Status:** `done` — integrated into `scratch/live-fixes-cycle` at `fe23734` (2026-12-01 [re-review 8](../reviews/live-fixes-2026-12-phase-2-re-review-8.md) of `67d212b` returned `PASS`, closing `BLOCK-15`/`BLOCK-16`; `BLOCK-1`–`BLOCK-14` previously closed). The cycle-wide `BLOCK-18` follow-up was closed by the [cycle re-review](../reviews/live-fixes-2026-12-cycle-re-review.md) at `1009533` (`PASS WITH ACCEPTED FINDINGS`); its fix and record are integrated at `1009533`. No open `BLOCK`/`FIX`.
- **Cycle:** `live-fixes-2026-12` (Phase 2)
- **Package base:** `scratch/live-fixes-cycle` tip after `LF01` integration and cycle condensation
- **Implementation branch:** `scratch/lf02-constant-text-and-helper`; the owner-authorized ownership redesign is on `scratch/lf02-passage-boundary` from `005c898`.
- **Depends on:** `LF01` done and rigorous review settled
- **Blocks:** `LF03`
- **Review level:** rigorous
- **External gate:** disposable SQLite/Chromium staging check of both the stimulus bookmarklet and deployed `ocr_helper.js` on `admin_questions.php`
- **Intent:** [`../../../INTENT.md`](../../../INTENT.md)

## Goal

Condense the parser/bookmarklet `constant_text` convergence and deployed helper upgrade into one cohesive package:

1. **Passage & cloze `constant_text` convergence (`core.js` + bookmarklet):** Populate `q.constantText` from linked comprehension passages (`OCRComprehension`) and cloze tables (`OCRCloze`) with **just the passage body** (`context.text`, excluding the heading/title and intro instruction line), so `src/ui/ui.js` and `src/bookmarklets/stimulus/autosave.js` fill, clear, and verify `#constant_text` on passage and cloze batches.
2. **Deployed manual helper Answer Key & `constant_text` (`ocr_helper.js`):** Switch `ocr_helper.js` to `core.parsePaste`, add Answer Key support (combined + key-only paste, `ansKey` / `ansKeyBatch` / `ansKeyConflicts`, E/F→D tick, `#ans_msg`, `#ans_clear`), and fill `#constant_text` from `q.constantText || ''`—while keeping `ocr_helper.js` strictly manual-submit only with **zero** stimulus-blocking or automation features.

## Scope

### Part A — Passage & cloze `constantText` in `src/parser/core.js` & bookmarklet
- Authority: `D-116` (`INTENT.md` and `docs/SPEC.md` §1 / §3.5 amended).
- Reproduce failing-first: `core.parsePaste` on comprehension passages and cloze tables leaves `item.constantText` empty/undefined on linked items, so bookmarklet Load leaves `#constant_text` empty. Also verify inputs where an instruction line sits **below** the `PASSAGE ...` heading (e.g., `PASSAGE I\nRead the passage below...\n<body>`), where `OCRComprehension`'s `context.text` currently retains that intro line.
- Strip any leading instruction/intro line (whether above or below the passage heading) and map **only the passage body** onto `item.constantText` for linked comprehension (`OCRComprehension`) and cloze (`OCRCloze`) items in `src/parser/core.js`, while preserving `parsed.contexts`, `contextRef`, `contextPosition`, existing `fixtures/expected/` expectations, and existing `applyStimulusFlags` behavior.
- Verify `src/ui/ui.js` (`fillForm`) fills `#constant_text` with the passage body on comprehension/cloze items and clears `#constant_text` to `''` on standalone or diagram-only items, and verify `src/bookmarklets/stimulus/autosave.js` (`formMatchesQuestion`, `constant-long` 60,000-byte guard) matches end-to-end.
- Rebuild `src/bookmarklet.js`.

### Part B — Deployed `ocr_helper.js` Answer Key & `constant_text` filling
- Switch `ocr_helper.js` parsing from `splitQuestions` to `core.parsePaste` (`window.OCRParser.parsePaste`).
- **Answer Key support** (matching the bookmarklet's combined + key-only paste model):
  - Combined paste (`questions + === ANSWER KEY ===` or auto-detected key section) loads the queue plus `ansKey`, `ansKeyBatch`, and `ansKeyConflicts` in `localStorage`.
  - Key-only paste (when no questions are parsed but a key is detected) updates `ansKey` for the active queue without wiping the queue.
  - `fillForm(q)` ticks `correct_option` from `ansKey` when the stored key matches the active queue (including E/F→D collapse when the key picks E or F), renders `#ans_msg` status feedback, and clears `correct_option` when no entry applies.
  - Provide a `Clear saved key` button (`#ans_clear`) clearing `ansKey`, `ansKeyBatch`, and `ansKeyConflicts` and updating `#ans_msg`.
- **`#constant_text` fill/clear:**
  - `fillForm(q)` sets `#constant_text` to `q.constantText || ''` — filling **only** the text body of comprehension passages, cloze passages, and text-only shared write-ups/lists, and clearing `#constant_text` to `''` on standalone or diagram-only items.
  - Lead-in/intro lines, passage/cloze titles, section headings/instructions, dividers, and diagram/image-only blocks (`[diagram]`) remain dropped and never enter `#constant_text`, `#question_text`, or `#option_a`–`#option_d`.
- **Manual-only boundary (strictly excluded from `ocr_helper.js`):**
  - Zero `needsImage` diagram prompt/blocking, zero image plan UI, zero dry run, zero auto-save, zero in-place `fetch` save, zero batch history, and zero bookmarklet title/overlay. Manual form submit (`ocrSubmitted`) stays as-is.
- **Externalize-first, tests & docs:**
  - The live-origin cap does **not** apply to `ocr_helper.js` (`D-116`), so implement Part B cleanly inside `ocr_helper.js` without adding an extra `<script>` file/include.
  - `deployed/admin_questions.php` sits at `+11` net lines (`+99/−88` vs frozen `archive/live-sources/admin_questions-2026-10-31.php`, cap `≤ +20` net): rotating `?v=` script tokens (`src/parser/core.js`, `ocr_helper.js`) adds `0` net lines (stays `+11` net, well inside the `+20` net cap—no exception needed).
  - Update `tests/ocr-helper.js` (replacing pre-`D-116` policy assertions that prohibited `ansKey`, `parsePaste`, and `constant_text` with real-module + DOM Load checks covering combined paste, key-only paste, E/F→D tick, clear key, `constant_text` fill/clear, and absence of autosave/blocking).
  - Reconcile `docs/DEPLOYMENT.md` (rotated `?v=` tokens and 20 manifest rows) and `docs/SPEC.md` if implementation details refine anything further.

## Non-goals

- Do not include passage/cloze titles (such as `PASSAGE I` or `Cloze passage`) in `constantText`; use only the passage body.
- Do not add a separate answer-key textarea box.
- Do not add `needsImage` save-blocking, dry run, autosave, in-place save, image plan, or batch history to `ocr_helper.js`.
- Do not modify `src/math-tool.js`, `src/question-preview.js`, or `deployed/cbt.php` (`LF03`).
- No `release-workspace` packaging, deployment, live write, or `main` merge.

## Acceptance

| Check | Expected |
|---|---|
| Failing first | Comprehension and cloze fixtures demonstrate missing `item.constantText` / empty `#constant_text` on the package base before the fix |
| Passage & cloze `constantText` | Linked comprehension and cloze items carry `q.constantText === context.text` (passage body only, no title/intro); bookmarklet and `ocr_helper.js` both fill `#constant_text` with that exact body and clear it on standalone/diagram items |
| Autosave verification | Bookmarklet `autosave.js` `formMatchesQuestion` accepts filled `#constant_text` for comprehension/cloze items and rejects mismatches or `>60000` bytes; no unintended `needsImage` regression |
| Helper Answer Key | `ocr_helper.js` parses combined `questions + key` batches and key-only pastes against an active queue (`ansKey`, `ansKeyBatch`, `ansKeyConflicts`), ticks `correct_option` (including E/F→D), displays `#ans_msg`, and clears key via `#ans_clear` |
| Drops & manual-only boundary | Lead-in/intro lines, passage titles, `sectionInstruction`, dividers, and `[diagram]` markers never enter any form field; `ocr_helper.js` contains no `needsImage` blocking, dry run, autosave, `fetch(` save, image plan, or batch history; manual `ocrSubmitted` flow preserved |
| Staging / browser check | Disposable SQLite/Chromium staging tests real `ocr_helper.js` and regenerated `src/bookmarklet.js` on comprehension, cloze, `regressedBug.txt`, and key-only pastes (verifying `#constant_text` fill/clear, radio tick, and autosave/manual isolation) |
| Baseline & live-origin cap | Full Node baseline (`tests/ocr-helper.js` updated, `tests/single-source.js`, `build.js --check`) passes (PHP checks run if `php` is available, not required for JS-only logic); `AGENTS.md` / `docs/SPEC.md` / `docs/DEPLOYMENT.md` updated; live-origin caps verified/approved at Gate 1 |
| Safety | Work happens on `scratch/lf02-constant-text-and-helper` (or a sandbox-provisioned branch from that exact commit); no deploy, live action, or real-branch edit |

## Handoff

**2026-11-30 · implemented on `freebuff/8be05ec679d6aa86fcf29593` (sandbox
provisioning of `scratch/lf02-constant-text-and-helper`) · package base `521a22b`
(LF01-integrated scratch tip) · owner `go` at Gate 2, then an explicit commit/push
request.**

**Root causes fixed.**

1. `src/parser/core.js` linked comprehension items and cloze items never received
   `constantText` from `context.text`, so the bookmarklet and deployed helper
   loaded linked items with an empty `#constant_text`. A passage intro line placed
   below the heading (`PASSAGE I` / `Read the passage below...` / body) also stayed
   in the body because the broad stimulus-intro matcher was not applied to
   passage regions. A dedicated `PASSAGE_INTRO_LINE` recognizer
   (`read|study|use|refer to|the following/below/above … passage/extract/
   comprehension`) now strips only leading intro lines from both comprehension
   and cloze bodies; `contexts`, `contextRef`, `contextPosition`, and
   `applyStimulusFlags` are unchanged, and marker-only (`[diagram]`) bodies become
   empty and drop the context with the existing warning.
2. The deployed `ocr_helper.js` parsed with `splitQuestions` only, so a mixed
   comprehension/cloze paste lost the four cloze gaps (2 items instead of 4) and
   had no answer key, `#constant_text` fill, key status, or key clear. It now
   calls `core.parsePaste`, exports `parsePaste`/`parseBatch` (keeping `parseAll`
   for the existing real-module tests), loads combined and key-only pastes into
   `ansKey`/`ansKeyBatch`/`ansKeyConflicts`, ticks `correct_option` with the E/F→D
   collapse, renders `#ans_msg`, provides `#ans_clear`, and fills
   `#constant_text` from `q.constantText || ''`. It remains manual-submit only:
   no `needsImage` blocking, dry run, autosave, in-place `fetch(` save, image
   plan, batch history, or bookmarklet title.

**Files (from package base `521a22b`).**

| File | Result |
|---|---|
| `src/parser/core.js` | 2,657 L / 103,028 B, `3dad7b1bf5ac1111608685ea7a354d38aa4bb548266452e5d101a8663e1c3047`, version `2.5.17`, `+28/−8` |
| `ocr_helper.js` | 258 L / 9,514 B, `913201972191bc1354ec8ecbdc95ec9b5ade236856c32f300e905f6a11ce9b71`, pin `2.5.17`, `+141/−14` |
| `deployed/admin_questions.php` | 1,057 L / 62,985 B, `f8709ebf9bed56cc35e9a6d8182843fc2a6c4029c35dbb1fb150bc25bda5942e`, `src/parser/core.js?v=2.5.17` then `ocr_helper.js?v=2.4.19`, `+2/−2`; cumulative live-origin `+99/−88` (`+11` net, cap `+20` net) |
| `src/bookmarklet.js` | regenerated artifact, 1 L / 187,211 B, `24c7d88093c59db3b453c8fc55f541e8eea4726d46ec1b94ba2176792c1d98f9`, `+1/−1` |
| `tests/unit.js` | 230 checks; four LF02 `parsePaste` vectors added (`+67`) |
| `tests/ocr-helper.js` | 61 checks; the pre-`D-116` policy assertions that prohibited `ansKey`, `parsePaste`, and `constant_text` were replaced, plus three real Load vectors (`+98/−11`) |
| `docs/DEPLOYMENT.md` | manifest reconciled 20/20 (`+7/−7`), tokens and core/helper rows updated |

**Failing first (package base, before any production edit).** The base core
(`2.5.16`) returned `constantText === undefined` for comprehension Q21/Q22 and
cloze Q11/Q12/Q81/Q82, and the base helper's real `parseAll` returned only 2
comprehension items (missing the 2 cloze items) for `sample-cloze-mixed.txt`
with no `constantText`. The base suites were 226 unit and 58 helper checks.

**Acceptance evidence.** Node v24.22.1: `tests/runner.js` 87 PASS / 0 FAIL,
`tests/unit.js` 230 PASS, `tests/ocr-helper.js` 61 PASS, underline-toolbar 10,
question-preview 7, math-tool 26, render-markup 69, single-source 10, seven bank
hashes OK, `build.js --check` current, rebuilt body `node --check`, and
`git diff --check` clean. Static PHP 8.3.23: `php -l
deployed/admin_questions.php` clean, 33 renderer vectors, 8 store checks, 14
ordering checks.

Disposable SQLite/Chromium staging (`tools/start-phone-staging.sh` on the
reserved preview port, real `deployed/admin_questions.php` + `src/parser/core.js
?v=2.5.17` + `ocr_helper.js?v=2.4.19`, logged-in Add page in Chromium):

- Comprehension + key (`sample-comprehension-key.txt`): `#constant_text` held
exactly the body (`Rice is grown in paddy fields...`) with `PASSAGE VI` dropped;
`#question_text` and options matched; `#correct_option` ticked B for 21 and C for
22 from `ansKey`, with the `#ans_msg` tick message.
- Cloze (`sample-cloze-mixed.txt`): comprehension 11/12 filled the body only
(`SECTION 9` and the instruction dropped); gaps 81/82 loaded the synthetic
`Choose the option that best fills gap N.` stem with the `[[gap:N]]` passage in
`#constant_text`; no key means no radio tick.
- `regressedBug.txt` (`tests/fixtures/regressed-bug-civic.txt`): Q1/Q5/Q7 cleared
`#constant_text`; Q3 and Q8–Q11 filled the body/enumerator list only; Q5 kept
`needsImage` without any helper blocking, and every keyed answer ticked its
mapped radio (A, C, B, D as expected).
- Key-only paste (`8. A` / `9. B`) applied to the active queue without changing
its 11 items, index, or batch identity, and reticked the current Q8 to A;
`#ans_clear` removed `ansKey`, `ansKeyBatch`, and `ansKeyConflicts`, unticked the
radio, and showed `Key cleared.`. No `ocrSubmitted` flag was written; the helper
panel showed only Manual load, Skip, Clear list, and Clear saved key.
- Regenerated `src/bookmarklet.js` injected into the same staging page: Load of
  the keyed comprehension, cloze, and `regressedBug.txt` pastes filled/cleared
  `#constant_text` identically, ticked the same answers, and left `ocrSavedLog`
  empty and auto-save `IDLE` (`ui.js` scheduled dry checks on Load while live
  auto-save remained `IDLE` and zero question POSTs occurred). Direct gate and
  POST evidence in the review record exercises `formMatchesQuestion` and
  `autosaveBlockers` in `src/bookmarklets/stimulus/autosave.js`.

**Open items.** Rigorous review of the pushed ref is required before any merge.
No deploy, live write, `main` merge, or `release-workspace` packaging was done.
The staged disposable SQLite database and browser session were local only.

**Commit:** committed and pushed to the session branch on the owner's explicit
request (`249062b`, also pushed to `scratch/lf02-constant-text-and-helper`); not
merged into `scratch/live-fixes-cycle`.

### Phase-2 Fix Note (`BLOCK-1`–`BLOCK-6`, `D1` approved)

**2026-11-30 · branch `scratch/lf02-constant-text-and-helper` · target `37ef1a0`
(reviewed candidate `8ed02bf` + `docs/plan/reviews/live-fixes-2026-12-phase-2.md`) ·
package base `521a22b` · Gate 1 `go, approve D1`.**

**Failing-first reproductions on unfixed `37ef1a0` (recorded before any product edit):**
- `BLOCK-1`: `node tests/ocr-helper.js` threw `TypeError: result.field(...).onclick is not a function at tests/ocr-helper.js:1170` (`#ocr_show` absent while `#ocr_input.hidden === true`).
- `BLOCK-2`: `node tests/unit.js` `[FAIL] LF02 BLOCK-2` — comprehension returned `'It keeps the air cleaner.'` instead of `'Use public transport whenever you can.\nIt keeps the air cleaner.'`; modified cloze returned `{ contexts: 0, items: [{ num: 81, q: 'took measured checked wrote', a: '', ct: undefined }, { num: 82, q: 'called informed warned saw', a: '', ct: undefined }], warnings: ['SECTION 9 cloze table for 81-82 has no numbered gaps in the passage; read as ordinary questions.'] }`.
- `BLOCK-3`: `node tests/unit.js` `[FAIL] LF02 BLOCK-3` — wrapped comprehension rubric returned `'the questions that follow.\nThe body only line.'` instead of `'The body only line.'`; `SECTION A` comprehension returned `'SECTION A\nThe body only line.'`; cloze divider returned `"========\nThe nurse [[gap:81]] the patient's temperature and [[gap:82]] the doctor immediately."`.
- `BLOCK-4`: `node tests/unit.js` `[FAIL] LF02 BLOCK-4` — `Q11 stem` returned `'First linked question? (a) One (b) Two (c) Three (d) Four'` instead of `'First linked question?'`.
- `BLOCK-5`: Node `vm` probe on `ocr_helper.js` — active Q2 edits wiped on `#ans_clear` (`{ year: '', q: 'Second?', checked: [false, false, false, false] }`); after `#ocr_clear` + `#ans_clear`, radio C stayed checked (`{ checked: [false, false, true, false], msg: 'Key cleared.' }`).
- `BLOCK-6`: Node `vm` probe on `ocr_helper.js` — after updating `ansKey` to `{1:'D',2:'C'}` in shared storage, `#ocr_skip` ticked stale Option B (`{ checked: [false, true, false, false], msg: 'Question 2: ticked Option B from the answer key. Check it before saving.' }`).

**Closure mapping:**
1. `BLOCK-1` (`D1` approved): `ocr_helper.js` adds `#ocr_show` (**Show paste box**), hidden when no active item (`!q`) and visible when an item is active (`q !== undefined`). Clicking it opens `#ocr_input` and focuses `#ocr_text`, keeping `items`, `batchId`, `i`, and `ocrMeta` intact while loading key-only pastes into `ansKey`/`ansKeyBatch`/`ansKeyConflicts` and ticking the active/skipped item.
2. `BLOCK-2`: `src/parser/core.js` replaces bare-verb `PASSAGE_INTRO_LINE` with `PASSAGE_INTRO_CUE` / `passageIntroEnd` requiring passage/extract/comprehension or question-answering cues (excluding `STIMULUS_IMAGE_NOUN` without a passage cue and lines with cloze gaps), keeping leading prose (`Use public transport...` and `Use this tool because the nurse...`).
3. `BLOCK-3`: `src/parser/core.js` `stripPassageIntro` filters `PASSAGE_DIVIDER_LINE` (`={3,}`) and `STIMULUS_MARKER_LINE`, skips leading `isPassageHeadingLine` (`SECTION`/`PART`/`PAPER`), and consumes wrapped rubric continuations (`passageIntroEnd`) across single sentence wraps without swallowing unrelated prose.
4. `BLOCK-4`: `src/parser/core.js` `OCRComprehension.scanContexts` removes heading/marker lines (`removeFrom..start`) when a multi-question `PASSAGE` block has empty stripped body text and no image-stimulus intro, keeping `contexts` empty and `constantText` undefined without triggering `unlinkedPassage` so inline `(a)`–`(d)` options parse normally.
5. `BLOCK-5`: `ocr_helper.js` `#ans_clear` deletes `ansKey`, `ansKeyBatch`, `ansKeyConflicts` (and unbatched `queue.how`), clears all `[name=correct_option]` radios directly without calling `fillForm`, runs `render()`, and sets `#ans_msg` to `'Key cleared.'` — preserving unsaved edits when active and clearing the radio after `Clear list`.
6. `BLOCK-6`: `ocr_helper.js` adds `syncKeyFromStorage()` called at startup, inside `fillForm(q)`, and in `render()` when `!q`, re-reading `ansKey`, `ansKeyConflicts`, and unbatched `ocrQueue.how` from `localStorage` so a same-batch key correction in another tab ticks on **Skip this question** while unbatched/different-batch keys stay inert.

**Files from original package base `521a22b`:**
- `src/parser/core.js` (canonical pure parser, version `2.5.18`): 2,637 L / 102,091 B → 2,698 L / 105,221 B, `+69/−8` from `521a22b`, SHA-256 `88c4d59cd37bcc0ee3f3c8d834c40bca27eea0477115ea79fd554914be969876`. Direct evidence: `tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`, and Chromium staging Loads on both products.
- `ocr_helper.js` (site-root manual adapter, pin `2.5.18`): 131 L / 5,221 B → 287 L / 10,384 B, `+170/−14` from `521a22b` (`+211/−47` vs `archive/live-sources/ocr_helper-2026-11-01.js`, exempt per `D-116`), SHA-256 `49f40f0402b35c6190646738e65edf0da50b72ce03e0306764295faac3f7ccb7`. Direct evidence: `tests/ocr-helper.js` (65 checks) and Chromium staging replay (`BLOCK-1`, `BLOCK-2`–`BLOCK-6` at desktop & 390px).
- `deployed/admin_questions.php` (site-root entry point, `?v=2.5.18` / `?v=2.4.20`): 1,057 L / 62,985 B → 1,057 L / 62,985 B, `+2/−2` from `521a22b` (live-origin `+99/−88` = **`+11` net**, cap ≤ +20 net), SHA-256 `595989a6824dad8c7452cd157f35005850c9a75deaba461dc3ca86c46b2f83eb`. Direct evidence: `php -l` (PHP 8.5.12 & 8.3.32) and staging HTTP asset loading.
- **Excluded artifacts:** generated `src/bookmarklet.js` (1 L / 189,244 B, `+1/−1` from `521a22b`, SHA-256 `7a6cc93e93399afed0c7297a43929176d7b9a2a8221830c0b760a3e846bf6457`; `build.js --check` & `node --check` pass), `tests/unit.js` (`+168/−0`), `tests/ocr-helper.js` (`+263/−11`), and reconciled docs (`docs/DEPLOYMENT.md` 20/20, `docs/STATUS.md`, `docs/plan/README.md`, this handoff, and `NOTE-1` reconciled).

**Verification after final edits:**
- Node v26.13.0: `tests/runner.js` 87/87 PASS, `tests/unit.js` 233 PASS / 0 FAIL, `tests/ocr-helper.js` 65 PASS, `underline-toolbar.js` 10, `question-preview.js` 7, `math-tool.js` 26, `render-markup.js` 69, `single-source.js` 10, `extract-bank.js --check` OK, `build.js --check` OK, `node --check` on bookmarklet body OK.
- PHP 8.5.12 & static PHP 8.3.32: `php-render.php` 33 PASS, `admin-question-store.php` 8 PASS, `cbt-question-order.php` 14 PASS, `php -l deployed/*.php` 7/7 clean.
- Disposable SQLite/Chromium staging (`127.0.0.1:18120`, authenticated Add page, zero POSTs, zero console errors): verified `core.js?v=2.5.18` + `ocr_helper.js?v=2.4.20`, `BLOCK-1` (keyless & keyed, desktop + 390px), `BLOCK-2`/`BLOCK-3`/`BLOCK-4` on both native helper and injected `src/bookmarklet.js` (plus governed image pause `PAUSED (IMAGE)` with 0 POSTs), `BLOCK-5` (edits preserved + `FormData` radio cleared), and `BLOCK-6` (two-tab native helper + bookmarklet key-only correction replay).
- **Commit: deferred** (independent re-review required; nothing committed, merged, deployed, or written live).

### Phase-2 Re-review Fix Note (`BLOCK-7`, `BLOCK-8`, `D1` approved)

**2026-11-30 · branch `scratch/lf02-constant-text-and-helper` · target `e9eb197`
(re-reviewed candidate `7f243a8` + published
`docs/plan/reviews/live-fixes-2026-12-phase-2-re-review.md`) · package base
`521a22b` · Gate 1 `go, approve D1`.**

**Failing-first reproductions on the unfixed candidate (`2.5.18`):**
- `BLOCK-7` core: the additive `tests/unit.js` regression
  `LF02 BLOCK-7: keeps ordinary passage prose that starts with Section A`
  returned `'The other halls stayed open.'` instead of the two-line body
  `'Section A was closed after the storm.\nThe other halls stayed open.'`.
- `BLOCK-7` helper: the additive `tests/ocr-helper.js` regression
  `LF02 BLOCK-7: manual Load keeps prose that starts with Section A` threw
  `AssertionError [ERR_ASSERTION]: Q11 body keeps both lines`, actual
  `'The other halls stayed open.'`.
- `BLOCK-8` helper: the additive `tests/ocr-helper.js` regression
  `LF02 BLOCK-8: legacy attachment ignores another batch key on Skip` threw
  `AssertionError [ERR_ASSERTION]: B's C is not ticked`; the radios were
  `[false, false, true, false]` (stale Option C ticked from another list's key).
- Staging before (`core.js?v=2.5.18` / `ocr_helper.js?v=2.4.20`): the exact
  `BLOCK-7` paste lost the first prose line in both the native helper and the
  injected generated bookmarklet (`#constant_text === 'The other halls stayed
  open.'`); the two-tab `BLOCK-8` replay ticked C on the unreloaded legacy tab
  (`Question 2: ticked Option C from the answer key.`).

**Closure mapping:**
1. `BLOCK-7`: `src/parser/core.js` `PASSAGE_SECTION_LINE` now captures the
   remainder after `SECTION <letter>`, and `isPassageHeadingLine` returns true
   only when that remainder is empty, separator-led (`[:.\-–—]`), or all-caps
   with no lowercase letters. `SECTION A` alone still drops as a heading;
   `SECTION A was closed after the storm.` stays passage prose. No arbitrary
   heading grammar was added.
2. `BLOCK-8`: `ocr_helper.js` `keyAppliesForQueue` keeps the legacy branch but
   rejects a persisted `ansKeyBatch` string:
   `return Boolean(queue.how === 'key-paste') && !(typeof kb === 'string' && kb);`.
   An unreloaded legacy tab with an old unbatched queue therefore does not tick
   the replacement `{1:D,2:C}`, shows
   `Stored key (2 answers) belongs to another list and was not applied.`, and
   leaves `ansKey` and `ansKeyBatch` intact. No queue-pointer redesign,
   storage-shape change, or simultaneous-save policy was added.
3. `D1` rotation: `src/parser/core.js` version `2.5.19`; `ocr_helper.js`
   `EXPECTED_CORE_VERSION` `2.5.19`; `deployed/admin_questions.php` loads
   `src/parser/core.js?v=2.5.19` and `ocr_helper.js?v=2.4.21`;
   `docs/DEPLOYMENT.md` reconciles the bytes, hashes, tokens, and pin.

**Closure-to-evidence matrix:**
- `BLOCK-7` new-prose body: unit + helper regressions pass; staging after-fix
  native helper Q11/Q12 and injected bookmarklet `#constant_text` both hold
  `Section A was closed after the storm.\nThe other halls stayed open.`, with
  the stems and options intact and `contextPosition` `1`/`2`.
- `BLOCK-7` genuine-heading control: `PASSAGE I\nSECTION A\nThe body only line.`
  still yields `#constant_text === 'The body only line.'` on both products; the
  combined `SECTION A` heading + rubric + prose paste yields only the two prose
  lines (heading and rubric dropped).
- `BLOCK-8` bug path: before-fix two-tab replay ticked C on the unreloaded legacy
  tab; after-fix the same replay leaves all four radios unticked, shows the
  another-list message, preserves `ansKey` `{1:D,2:C}` and B's `ansKeyBatch`,
  and records zero POSTs. B's replacement Q1 still ticks D and keeps its batch.
- `BLOCK-6` controls: same-batch A/B→D/C still ticks D while keeping the batch
  identity; a legacy unattached queue stays keyless until a deliberate key-only
  Load, which then ticks A. Both pass on the native helper and the generated
  bookmarklet.
- No `ocrSubmitted` write, no save POST, and no console error beyond a
  `favicon.ico` 404 occurred during the replay.

**Files from original package base `521a22b`:**
- `src/parser/core.js` (canonical pure parser, version `2.5.19`): 2,637 L /
  102,091 B → 2,701 L / 105,374 B, `+72/−8`, SHA-256
  `06a80e0c8b5eff967268617a18c2342c964aa75ff56990c64c7c2464be9cedbe`.
  Direct evidence: `tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`,
  and Chromium Loads on both products.
- `ocr_helper.js` (site-root manual adapter, pin `2.5.19`): 131 L / 5,221 B →
  287 L / 10,419 B, `+170/−14` from `521a22b` (`+211/−47` vs
  `archive/live-sources/ocr_helper-2026-11-01.js`, exempt per `D-116`), SHA-256
  `0f0042c88493ed0c2566beffdb3c096d107323ea7f0548be7bdfafc656f71597`.
  Direct evidence: `tests/ocr-helper.js` (67 checks) and the two-tab Chromium
  replay.
- `deployed/admin_questions.php` (site-root entry point, `?v=2.5.19` /
  `?v=2.4.21`): 1,057 L / 62,985 B, `+2/−2` from `521a22b` (live-origin
  `+99/−88` = **`+11` net**, cap ≤ +20 net), SHA-256
  `4f29fc97b33360c251fb32c138bfbbae609358c043c9f3e88045842284b0fad3`.
  Direct evidence: `php -l` (PHP 8.5.12 & 8.3.32) and staging HTTP loading.
- **Excluded artifacts:** generated `src/bookmarklet.js` (1 L / 189,391 B,
  `+1/−1` from `521a22b`, SHA-256
  `536666528d7db3b45285a39d8c63e3ab8cb296fda500c2d0cd9871aa32836366`;
  `build.js --check` and `node --check` pass), `tests/unit.js` (`+208/−0`,
  234 checks), `tests/ocr-helper.js` (`+325/−11`, 67 checks), and reconciled
  docs (`docs/DEPLOYMENT.md` 20/20, `docs/STATUS.md`, `docs/plan/README.md`,
  this handoff). No `fixtures/`, `tests/fixtures/`, `archive/`,
  `release-workspace/`, or PHP product change beyond the token rotation.

**Verification after final edits:**
- Node v26.13.0: `tests/runner.js` 87/87 PASS, `tests/unit.js` 234 PASS / 0
  FAIL, `tests/ocr-helper.js` 67 PASS, `underline-toolbar.js` 10,
  `question-preview.js` 7, `math-tool.js` 26, `render-markup.js` 69,
  `single-source.js` 10, `extract-bank.js --check` OK, `build.js --check` OK,
  `node --check` on the bookmarklet body OK, and `git diff --check` clean.
- PHP 8.5.12 & static PHP 8.3.32: `php-render.php` 33 PASS,
  `admin-question-store.php` 8 PASS, `cbt-question-order.php` 14 PASS, and
  `php -l deployed/*.php` 7/7 clean.
- Disposable SQLite/Chromium staging (`127.0.0.1:18141` after,
  `127.0.0.1:18142` before, authenticated Add page): served core/helper/
  bookmarklet bytes matched Git; the exact `BLOCK-7` paste passed on both
  products after the fix and reproduced the loss before; the genuine
  `SECTION A` and combined-rubric controls passed; the `BLOCK-8` two-tab replay
  reproduced the wrong tick before and passed after; the `BLOCK-6` controls
  passed on both products; zero POSTs and zero product console errors.

**Open items.** A separate explicit owner request must commit and push this
fix to `scratch/lf02-constant-text-and-helper` before the next independent
re-review of that exact candidate. No merge, deploy, live write, or
`release-workspace` packaging was done.

**Commit:** deferred.

NEXT COMMAND: @docs/plan/prompts/review-session.md re-review phase 2 BLOCK-7 BLOCK-8


### Phase-2 Re-review 2 Fix Note (`BLOCK-9`, `D1` approved)

**2026-11-30 · branch `scratch/lf02-constant-text-and-helper` · target `c43b23e`
(reviewed candidate `2a34aa9` + published
`docs/plan/reviews/live-fixes-2026-12-phase-2-re-review-2.md`) · package base
`521a22b` · Gate 1 `go, approve D1`.**

**Failing-first reproductions on the unfixed candidate (`2.5.19`):**
- `BLOCK-9` core: the additive `tests/unit.js` regression
  `LF02 BLOCK-9: titled section heading and its rubric stay out of Constant Text`
  failed on `titled heading and rubric dropped`, actual
  `'SECTION A Comprehension\nRead the passage below and answer questions 11 and 12.\nThe body only line.'`,
  expected `'The body only line.'`.
- `BLOCK-9` helper: the additive `tests/ocr-helper.js` regression
  `LF02 BLOCK-9: manual Load drops a titled section heading and its rubric`
  threw `AssertionError [ERR_ASSERTION]: Q11 body only`, actual the same
  three-line leak and expected `'The body only line.'`.
- Staging before (`core.js?v=2.5.19` / `ocr_helper.js?v=2.4.21`, port `18151`):
  the exact vector leaked `SECTION A Comprehension` and its rubric into
  `#constant_text`/`constantText` on both the native helper and the injected
  generated bookmarklet for both Q11 and Q12. The colon, all-caps, bare-heading,
  `BLOCK-7` prose, and combined wrapped-rubric controls already passed.

**Closure mapping:**
1. `BLOCK-9`: `src/parser/core.js` `isPassageHeadingLine` now also treats a
   title-shaped remainder after `SECTION <letter>` as a heading:
   `|| /^[A-Z][^.!?]*$/.test(rest)`. `SECTION A Comprehension` drops, while
   `SECTION A was closed after the storm.` (lowercase start and terminal
   punctuation) stays passage prose, so the `BLOCK-7` vector is unchanged. The
   `SECTION A: Comprehension` and `SECTION A COMPREHENSION` controls continue to
   drop through the separator-led and all-caps branches.
2. `D1` rotation: `src/parser/core.js` version `2.5.20`; `ocr_helper.js`
   `EXPECTED_CORE_VERSION` `2.5.20`; `deployed/admin_questions.php` loads
   `src/parser/core.js?v=2.5.20` and `ocr_helper.js?v=2.4.22`;
   `docs/DEPLOYMENT.md` reconciles the bytes, hashes, tokens, and pin.

**Closure-to-evidence matrix:**
- Exact titled vector: core and real-helper assertions pass; before/after
  Chromium staging on both products (ports `18151`/`18152`) returns
  `The body only line.` for Q11 and Q12, with both stems,
  `One/Two/Three/Four`, positions `1`/`2`, and `flags: []` intact and the
  title/rubric absent. Before the fix the same replay leaked the title and
  rubric on both products.
- Controls: colon `SECTION A: Comprehension`, all-caps
  `SECTION A COMPREHENSION`, bare `SECTION A`, the `BLOCK-7`
  `Section A was closed after the storm.` prose, and the combined
  `SECTION A` + wrapped rubric + `Use public transport...` paste all returned
  body only on the native helper and the generated bookmarklet.
- Safety: zero question POSTs during the Load/Skip replays on both products;
  the only console/network error was the existing `favicon.ico` 404.

**Files from original package base `521a22b`:**
- `src/parser/core.js` (canonical pure parser, version `2.5.20`): 2,637 L /
  102,091 B → 2,701 L / 105,405 B, `+72/−8`, SHA-256
  `03fd8c00c4953bfc9ab46dd7fff9878988b69297dc0f704cddbbad01f6967770`.
  Direct evidence: `tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js`,
  and Chromium Loads on both products.
- `ocr_helper.js` (site-root manual adapter, pin `2.5.20`): 131 L / 5,221 B →
  287 L / 10,419 B, `+170/−14` from `521a22b` (`+211/−47` vs
  `archive/live-sources/ocr_helper-2026-11-01.js`, exempt per `D-116`), SHA-256
  `7add224d2c1c9a7da5254c9145d7766fad64aa3a8aac5c6feab1d7e737d88743`.
  Direct evidence: `tests/ocr-helper.js` (68 checks) and the native Chromium
  Load/Skip replay.
- `deployed/admin_questions.php` (site-root entry point, `?v=2.5.20` /
  `?v=2.4.22`): 1,057 L / 62,985 B, `+2/−2` from `521a22b` (live-origin
  `+99/−88` = **`+11` net**, cap ≤ +20 net), SHA-256
  `a6895b4902542642f63cdd800a0cad5186d285f55f700ca58fc5e5ba281517c4`.
  Direct evidence: `php -l` (PHP 8.5.12 & 8.3.32) and staging HTTP loading.
- **Excluded artifacts:** generated `src/bookmarklet.js` (1 L / 189,422 B,
  `+1/−1` from `521a22b`, SHA-256
  `30cc5a1ead9d9ef6c110ebf7d8ddb21e6ca2d5233382df68928ccc7129d74db9`;
  `build.js --check` and `node --check` pass), `tests/unit.js` (`+261/−0`,
  235 checks; `+53/−0` this round), `tests/ocr-helper.js` (`+358/−11`,
  68 checks; `+33/−0` this round), and reconciled docs
  (`docs/DEPLOYMENT.md` 20/20, `docs/STATUS.md`, `docs/plan/README.md`, this
  handoff). No `fixtures/`, `tests/fixtures/`, `archive/`, `release-workspace/`,
  or PHP product change beyond the token rotation.

**Verification after final edits:**
- Node v26.13.0: `tests/runner.js` 87/87 PASS, `tests/unit.js` 235 PASS / 0
  FAIL, `tests/ocr-helper.js` 68 PASS, `underline-toolbar.js` 10,
  `question-preview.js` 7, `math-tool.js` 26, `render-markup.js` 69,
  `single-source.js` 10, `extract-bank.js --check` OK, `build.js --check` OK,
  `node --check` on the bookmarklet body OK.
- PHP 8.5.12 & static PHP 8.3.32: `php-render.php` 33 PASS,
  `admin-question-store.php` 8 PASS, `cbt-question-order.php` 14 PASS, and
  `php -l deployed/*.php` 7/7 clean.
- Disposable SQLite/Chromium staging (`127.0.0.1:18151` before,
  `127.0.0.1:18152` after, authenticated Add page): served core/helper/
  bookmarklet bytes matched Git; the exact `BLOCK-9` vector leaked before and
  passed after on both products; all named controls passed; zero question POSTs.

**Open items.** A separate explicit owner request must commit and push this fix
to `scratch/lf02-constant-text-and-helper` before the next independent
re-review of that exact candidate. No merge, deploy, live write, or
`release-workspace` packaging was done.

**Commit:** deferred.

NEXT COMMAND: @docs/plan/prompts/review-session.md re-review phase 2 BLOCK-9

### Phase-2 Re-review 3 Fix Note

**2026-11-30 · `BLOCK-10` · `scratch/lf02-constant-text-and-helper` · package base
`521a22b` · target `115d4c7` = `bf4d4ba` plus [published re-review 3](../reviews/live-fixes-2026-12-phase-2-re-review-3.md#L25-L48) ·
Gate 1 `go, approve D1 D2, decline D3`.**

**Failing first.** With only the additive tests applied over the reviewed
`bf4d4ba` product bytes, `node tests/unit.js` exited 1 at `[FAIL] LF02 BLOCK-10`
(`wrapped body kept`) and `node tests/ocr-helper.js` exited 1 with
`AssertionError [ERR_ASSERTION]: Q11 wrapped body kept`. Both gave this exact diff:

```diff
+ 'to the other halls after the storm.'
- 'Section A English classes were moved\nto the other halls after the storm.'
```

**Fix.** In `src/parser/core.js`, the completed rubric anchors the start of
comprehension prose. An immediately following title-shaped guess with a
lowercase OCR continuation is kept as body, unless the continuation is itself a
recognized rubric. The initial blanket stop after the rubric leaked genuine
`SECTION A` and `SECTION A Comprehension` headings in an after-rubric probe
that the reviewed parser handled correctly. The final rule keeps those headings
out on the same probe and leaves the original paragraph break handling, cloze
cleanup/recognition, and rubric-less heading rules in place. The helper and
bookmarklet consume the exact linked body through their existing fill paths.

| Frozen criterion | Implementation and evidence |
|---|---|
| Exact wrapped paste and the unwrapped control | `stripPassageIntro` → `OCRComprehension.scanContexts` → `linkComprehension`. The new `tests/unit.js` vector verifies one comprehension context targeting `[11,12]`, the exact two lines (one line for the control), both item values, a common context reference, positions `'1'`/`'2'`, both stems, `One/Two/Three/Four`, and empty flags and warnings. Exact text equality excludes both headings and the rubric. |
| Both real Load/Skip paths on the authenticated Add page | The new `tests/ocr-helper.js` vector exercises the actual adapter handlers. Chromium exercised the page-loaded adapter and regenerated bookmarklet at 1280px and 390px; Q11 on Load and Q12 on Skip had the exact queue value, native textarea, and `FormData.get('constant_text')`, plus the expected question fields and linkage. The wrapped text kept the newline after `moved`; the unwrapped text kept the space there. |
| `BLOCK-9` exact and all five frozen controls | Both products and widths passed the mixed-case title plus rubric, colon-title, all-caps title, bare `SECTION A`, `BLOCK-7` prose, and bare heading plus wrapped rubric and `Use` prose. The composed mixed-case title + wrapped rubric + `BLOCK-7` prose and both genuine-heading-after-rubric preservation checks also passed. |
| Zero question POSTs | Playwright observed zero POSTs after staging login and zero product errors during the matrix. A read-only SQLite query verified the sole question is still seed ID `101`. |

**Package acceptance replay.** Chromium `157.0.8103.38` with Playwright against
`tools/start-phone-staging.sh` on disposable SQLite at `127.0.0.1:18310` checked
15 pastes/49 item displays per product and viewport (196 total). In addition to
the 11 passage vectors in the matrix, it walked `sample-cloze-mixed` (4 items),
`sample-cloze-section6` (10), `sample-comprehension-key` (2), and
`regressed-bug-civic` (11), from the committed inputs and expected data. Both
cloze fixtures kept exact gap-marked bodies, row numbers, and options. The civic
diagram items Q5/Q6 retained `needsImage` and empty Constant Text, and standalone
items cleared the field. Both products ticked the combined key and applied
`21. D` / `22. A` at Q22 without changing the queue or metadata; native Clear
saved key cleared the three key values and radio and preserved the body. The
manual panel had no dry/live/image-plan controls; E/F→D and the manual submit
marker contract passed in the existing helper suite. The bookmarklet live state
stayed `IDLE` with no save-log entries. HTTP bytes for core, helper and bookmarklet
matched the working tree; the actual page requested `src/parser/core.js?v=2.5.21`
before `ocr_helper.js?v=2.4.23` in all four runs. Staging and Chromium were stopped.

The package-base `521a22b` core again returned undefined `constantText` for
rice Q21 and mixed cloze Q81. On the corrected parsed items, direct calls to the
real `formMatchesQuestion` and `autosaveBlockers` accepted matching values and
60,000 UTF-8 bytes, returned `form-edited` for changed text, and returned
`constant-long` at 60,001 bytes in each family.

**Production files, from original package base `521a22b`.** D1 rotated the
parser version/helper pin to `2.5.21` and the page tokens to `2.5.21`/`2.4.23`.
The passage-boundary rule stays in the shared pure core; the existing consumers
and include boundary require no new module.

| File | Base → final (LF lines / bytes); package, round +/− | SHA-256 | Responsibility, deployment and direct evidence |
|---|---|---|---|
| `src/parser/core.js` | 2,637 / 102,091 → 2,712 / 105,975; +83/−8, +20/−9 | `7f28d630ee7a484702576b84cfd0d3a9982fdbea9f778df609d2393551cb19bb` | Pure comprehension body boundary and existing parser linkage. Site-root `src/parser/core.js`; also inlined in the bookmarklet. Fixture/unit tests and both real Loads/Skips. |
| `ocr_helper.js` | 131 / 5,221 → 287 / 10,419; +170/−14, +1/−1 | `493b2a54067c38335ebed037b55870a002e17802514d4b6394b94036ac7eb9a3` | Site-root manual adapter; pin only in this round. Real helper suite and Chrome Load/Skip. D-116 cap exemption; +211/−47 vs live-origin snapshot. |
| `deployed/admin_questions.php` | 1,057 / 62,985 → 1,057 / 62,985; +2/−2, +2/−2 | `d2bdeba5884a806921d4b7684bc66a6f92adf2689a105165ba7cd6cfb63b5719` | Site-root `admin_questions.php`; two asset tokens only. Both PHP lints and actual HTTP script requests. Live-origin +99/−88 = +11 net (cap +20). |

Other live-origin caps verified: `deployed/cbt.php` +78/−37 = +41 (cap +60),
`deployed/answer_details.php` +21/−3 = +18 (cap +30). `docs/DEPLOYMENT.md` is
reconciled 20/20, including the current tokens and smoke checks.

**Excluded artifacts.** Generated `src/bookmarklet.js` is 1 line /
189,785 bytes (base 186,445 bytes; +1/−1 package and round), SHA-256
`cb23af865929afd7b3d04563f3d3b527e4502de273bd09ad553c8135b99070cb`. It is the
bookmark install artifact, outside the 20-row server manifest. Tests this round
are additive only: `tests/unit.js` +35/−0 (+296/−0 from base),
`tests/ocr-helper.js` +32/−0 (+390/−11 from base, including the historical
D-116 replacements). Fixture inputs and expected specs, the archived/supplied
live snapshots, and published review records are unedited by this fix. The
Playwright evidence runner under `.playwright-mcp/` is local and ignored.

**Baseline.** Node v26.13.0: runner 87/87 (zero pending), unit 236/236, helper
69/69, underline 10, preview 7, math 26, JS marker 69, single-source 10, seven
bank hashes, `build.js --check`, and bookmarklet syntax/one-line/no-`%HH`
checks passed. PHP 8.5.12 and 8.3.32 each passed 33 renderer vectors, 8
store checks, 14 ordering checks and 7/7 `deployed/*.php` lints.

**Continuation.** A separate explicit owner request is required to commit and
push on `scratch/lf02-constant-text-and-helper`. Independently re-review the
exact pushed ref against the frozen `BLOCK-10` matrix before integrating LF02.

**Commit:** deferred.

NEXT COMMAND: @docs/plan/prompts/review-session.md re-review phase 2 BLOCK-10

### Phase-2 BLOCK-11 Fix Note

**2026-12-01 · `BLOCK-11` · `scratch/lf02-constant-text-and-helper` · package base
`521a22b` · target `d5a72b2` = `affde69` product plus [published re-review 4](../reviews/live-fixes-2026-12-phase-2-re-review-4.md#L26-L56) ·
Gate 1 `go, approve D1` after the one-off design review returned `READY`.**

**Design review.** Three `REVISE` rounds settled before `READY`: (1) preserve
the earlier wrap `Section A English` / `classes were moved …`; (2) preserve it
with **no** heading above the rubric, which retired the `sawHeading` draft;
(3) anchor the section-role match to the whole remainder so
`Section A Comprehension scores rose` is not truncated. The final review ran 25
pastes through the real core and exported helper and returned `READY` on plan
SHA-256 `b57085e6…2756`; the only later edit was its own optional one-word
wording fix (`keeps` → `drops`), so the plan is now `cf1b51e1…fdbd`.

**Failing first.** With only the additive tests applied over the reviewed
`d5a72b2` product bytes, `node tests/unit.js` exited 1 at
`[FAIL] LF02 BLOCK-11: an after-rubric title drops without losing prose`
(`BLOCK-11 exact context body`) and `node tests/ocr-helper.js` exited 1 with
`AssertionError [ERR_ASSERTION]: BLOCK-11 exact Q11 constantText`. Both gave:

```diff
+ 'SECTION A Comprehension\nthe body starts lowercase.'
- 'the body starts lowercase.'
```

Chromium on the frozen `d5a72b2` helper and its built bookmarklet likewise
returned `SECTION A Comprehension\nthe body starts lowercase.` in both linked
items, both textareas, and both `FormData.get('constant_text')` values at Q11
Load and Q12 Skip.

**Fix.** In `src/parser/core.js`, `stripPassageIntro` keeps the after-rubric
continuation fallback but now drops a title-guess line only when its **entire
trimmed remainder** equals `Comprehension` (`/^comprehension$/i`, via
`isPassageComprehensionTitle`). A prefix match (`\b`) was rejected because it
truncated `Section A Comprehension scores rose`. Every other title-shaped guess
(`English`, `English classes were moved`, `Comprehension scores rose`) remains
prose through the existing lowercase-continuation rule, with or without a
pre-rubric heading. Explicit/colon/all-caps/bare headings and the cloze default
path are unchanged. The helper and bookmarklet consume the body through their
existing fill paths; the helper and version pins rotate under D1.

| Frozen criterion | Implementation and evidence |
|---|---|
| One comprehension context `[11,12]` with exactly `the body starts lowercase.` | `parsePaste` → `scanContexts` → `stripPassageIntro` → `context.text`; new `tests/unit.js` vector asserts exact equality and would fail on `d5a72b2`. |
| Both linked items, common `contextRef`, positions `'1'`/`'2'`, empty flags/warnings | `linkComprehension` (`core.js:2510-2546`); the same unit vector asserts item numbers, stems, A–D, positions, refs, flags and warnings. |
| Deployed-helper real Load/Skip fills the same value | New `tests/ocr-helper.js` vector runs the actual handlers; Chromium on the staged page at 1280px and 390px checked Q11 Load and Q12 Skip item values, textareas, and `FormData`. |
| Regenerated bookmarklet real Load/Skip fills the same value | `node src/build/build.js`; Chromium evaluated the built `javascript:` artifact in the authenticated Add page at 1280px and 390px with the same Q11/Q12 checks. |
| Isolation controls retained | Bare `SECTION A`+lowercase, `SECTION A Comprehension`+capital body, titled heading above rubric, colon title after rubric, and mixed title+wrapped rubric+`BLOCK-7` prose all passed on core and both products. |
| Earlier wrap preserved (design reviews 1–2) | `Section A English` / `classes were moved …` passed with and without the colon heading on core, both items, both textareas, and both `FormData` values. |
| Sentence start preserved (design review 3) | `Section A Comprehension scores rose` / `after the new reading programme.` and `Section A Comprehension-based classes began` / `on Monday.` passed, including the colon-heading variant. |
| `BLOCK-10`/`BLOCK-9`/`BLOCK-7` and cloze baseline retained | The wrapped and unwrapped `BLOCK-10` cases, exact `BLOCK-9`, and `BLOCK-7` prose passed on core and both products; `node tests/runner.js` (87/87) includes the existing cloze/stimulus fixtures. |
| Zero question POSTs | No Save was clicked; the disposable SQLite still holds only seed ID `101`. |

**Browser replay.** Chromium via `chromium-cdp` against
`tools/start-phone-staging.sh` on disposable SQLite at `127.0.0.1:8080` ran 15
pastes per product and viewport (helper and regenerated bookmarklet at 1280px
and 390px; 60 vector runs). Each run asserted the active item, both queue
`constantText` values, exact `#constant_text` and `FormData.get('constant_text')`
at Q11 and Q12, stems `First/Second linked question?`, options
`One/Two/Three/Four`, shared ref, positions `'1'`/`'2'`, and empty flags; all
passed. The `d5a72b2` helper (`2.5.21`) and its built artifact reproduced the
exact heading leak before the fix; after restore, `window.OCRParser.version`
reported `2.5.22` and the exact vector returned the body only. Staging and
Chromium were stopped.

**Production files, from original package base `521a22b`.** D1 rotates the
parser version/helper pin to `2.5.22` and the page tokens to `2.5.22`/`2.4.24`.
The boundary change stays in the shared pure core; no new module or include.

| File | Base → final (LF lines / bytes); package, round +/− | SHA-256 | Responsibility, deployment and direct evidence |
|---|---|---|---|
| `src/parser/core.js` | 2,637 / 102,091 → 2,721 / 106,390; +92/−8, +14/−5 | `97e3fff9da1a442d2fac22df788fe43bcdba32a63ab1871f94dc75aa775efbb9` | Pure comprehension body boundary and existing linkage. Site-root `src/parser/core.js`; also inlined in the bookmarklet. Unit vectors plus both real Loads/Skips, before and after. |
| `ocr_helper.js` | 131 / 5,221 → 287 / 10,419; +170/−14, +1/−1 | `e248d2905cf357d109a489aeb7f03d0c17126ca1324aa4511fb26695c9339817` | Site-root manual adapter; pin only this round. Real helper suite and Chromium Load/Skip. D-116 cap exemption; +211/−47 vs live-origin snapshot. |
| `deployed/admin_questions.php` | 1,057 / 62,985 → 1,057 / 62,985; +2/−2, +2/−2 | `bfbc9c0001a725d72c4214d7e313dcb3622993340c1e946634a7f96f606004f7` | Site-root `admin_questions.php`; two asset tokens only. Both PHP lints and actual HTTP script requests. Live-origin +99/−88 = +11 net (cap +20). |

Other live-origin caps are unchanged this round: `deployed/cbt.php` +41
(cap +60), `deployed/answer_details.php` +18 (cap +30). This round claimed
`docs/DEPLOYMENT.md` stayed reconciled 20/20; re-review 5's independent audit
observed **17/20** on the pushed `6f235a7` (three stale rows), so that claim was
wrong. The re-review 5 fix note below records the reconciliation and the
recomputed 20/20.

**Excluded artifacts.** Generated `src/bookmarklet.js` is 1 line / 190,090 bytes
(base 186,445; round +1/−1, +305 bytes), SHA-256
`206a893bb69db5d835eb87d4614ea20cb37bc410861bd88cf7716bcb15f23d9e`. It is the
bookmark install artifact, outside the 20-row server manifest. Tests this round
are additive only: `tests/unit.js` +54/−0 (+350/−0 from base) and
`tests/ocr-helper.js` +45/−0 (+435/−11 from base, including the historical
D-116 replacements). Fixtures, expected specs, archived snapshots, and review
records are unedited.

**Baseline.** Node v26.13.0: runner 87/87 (zero pending), unit 237/237, helper
70/70, underline 10, preview 7, math 26, JS marker 69, single-source 10,
`extract-bank --check`, `build.js --check`, bookmarklet one-line/syntax, and
`node --check` on core and helper passed. PHP 8.5.12 and 8.3.32 each passed 33
renderer vectors, 8 store checks, 14 ordering checks, and `php -l` on
`deployed/admin_questions.php`.

**Continuation.** A separate explicit owner request is required to commit and
push on `scratch/lf02-constant-text-and-helper`. Independently re-review the
exact pushed ref against the frozen `BLOCK-11` matrix before integrating LF02.

**Commit:** deferred.

NEXT COMMAND: @docs/plan/prompts/review-session.md re-review phase 2 BLOCK-11

### Phase-2 Re-review 5 Fix Note (`BLOCK-12`, `BLOCK-13`, `D1` approved)

**2026-12-01 · `BLOCK-12`, `BLOCK-13` · `scratch/lf02-constant-text-and-helper` ·
package base `521a22b` · target `6f235a7` = `afb3542` product plus
[published re-review 5](../reviews/live-fixes-2026-12-phase-2-re-review-5.md) ·
Gate 1 `go, approve D1` included the owner-added `PART I Reading Skills`
vector.**

**Failing first.** With only the additive tests applied over `6f235a7`,
`node tests/unit.js` exited 1 at
`[FAIL] LF02 BLOCK-12: a consumed title keeps the following wrapped prose and still drops a stacked heading`
(`BLOCK-12 exact context body`), and `node tests/ocr-helper.js` exited 1 with
`AssertionError [ERR_ASSERTION]: BLOCK-12 exact Q11 constantText`. Both gave:

```diff
+ 'to the other halls after the storm.'
- 'section A English classes were moved\nto the other halls after the storm.'
```

**Fix.** `stripPassageIntro` gains `afterTitle`. After a consumed title, a
title-shaped line whose first word starts lowercase is treated as prose only
when its section keyword itself is lowercase (`section|part|paper`); a
capitalized keyword still marks a stacked heading. The after-rubric rule is
unchanged, so `SECTION A Comprehension` plus a following `PART I Reading Skills`
keeps `the body starts lowercase.` (owner check), and the same stack followed by
the lowercase wrapped body keeps both body lines.

**Frozen criteria.**

| Criterion | Evidence |
|---|---|
| One context `[11,12]`, text exactly `section A English classes were moved\nto the other halls after the storm.` | New `tests/unit.js` vector fails on `6f235a7`, passes on the fix; asserts context, both item `constantText`s, stems, A–D, positions `'1'`/`'2'`, refs, empty flags/warnings. |
| Real helper Load/Skip fills the same value | New `tests/ocr-helper.js` vector through the actual handlers; 71/71 helper vectors pass. |
| No-title lowercase control | Core, helper, and both browser products return the complete two-line body. |
| Exact `BLOCK-11` body and `BLOCK-11` + `PART I Reading Skills` | `the body starts lowercase.` through core, helper, and both products. |
| Exact `BLOCK-10` wrapped/unwrapped | `Section A English classes were moved\nto the other halls after the storm.` and the one-line form both retained. |
| Zero question POSTs | No Save clicked; both before and after runs recorded zero `admin_questions.php` POSTs. |

**Before/after Chromium evidence.** Disposable SQLite staging
(`tools/start-phone-staging.sh`, `127.0.0.1:18462`) at 1280px and 390px. Before
the fix, the served helper and the built bookmarklet returned
`to the other halls after the storm.` for Q11 Load and Q12 Skip in both
`#constant_text` and `FormData.get('constant_text')`, with zero POSTs. After the
fix, 28/28 runs passed (7 vectors × 2 products × 2 widths): exact `BLOCK-12`,
no-title control, `BLOCK-11`, `BLOCK-11` + `PART`, `BLOCK-12` + `PART`, and
`BLOCK-10` wrapped/unwrapped, with stems `First/Second linked question?` and
zero POSTs. The authenticated page requested `src/parser/core.js?v=2.5.23`
then `ocr_helper.js?v=2.4.25`, both 200, in that order. Staging and Chromium
were stopped.

**`BLOCK-13` reconciliation.** The manifest's three stale rows now carry the
fixed bytes and versions; `docs/DEPLOYMENT.md` token instructions (cache,
smoke row retired ranges, stop condition) name `2.5.23`/`2.4.25`. A Python audit
of all 20 rows (LF count, LF-normalized bytes, SHA-256) against the working tree
returned **20/20**. The actual PHP tags, core export, helper pin, and staging
request order agree on the `2.5.23`/`2.4.25` pair.

```text
deployed/admin_questions.php: 1057 / 62985 / 6057fb2ede42 OK
deployed/admin_question_store.php: 113 / 4918 / ff93f0c92415 OK
deployed/cbt.php: 1085 / 47093 / 29d734ba18e0 OK
deployed/cbt_question_order.php: 56 / 1444 / 5c0a9b8c125b OK
deployed/subject_display.php: 12 / 386 / 3f8ce0e86787 OK
deployed/answer_details.php: 268 / 13672 / f8b812f278c2 OK
deployed/render.php: 311 / 10208 / 3deed214787b OK
ocr_helper.js: 287 / 10419 / de46b59e680c OK
src/parser/core.js: 2729 / 106800 / 1f6b55f84cbc OK
src/underline-toolbar.js: 136 / 4288 / 55f3d7f4953e OK
src/question-preview.js: 104 / 3759 / 472c69fedda6 OK
src/question-preview.css: 117 / 2070 / dbc136ea6bd2 OK
src/math-tool.js: 660 / 21427 / 1cd92542ee44 OK
src/math-tool.css: 255 / 4118 / fb87dbd9b065 OK
src/owner-tool/render.js: 449 / 15377 / d930aab35a4f OK
deployed/sql/01-constant-text.sql: 49 / 1719 / 7c3666af857f OK
deployed/sql/02-constant-text-rollback.sql: 38 / 1169 / 09b4293d88f8 OK
deployed/sql/03-english-lexis-structure.sql: 82 / 2728 / b7653537170f OK
deployed/sql/04-english-lexis-structure-rollback.sql: 69 / 2204 / 519021bc96c8 OK
deployed/sql/README.md: 125 / 5103 / 1f731a668bbd OK
```

**Production files, from package base `521a22b`.** `D1` rotates parser/helper
to `2.5.23` and page tokens to `2.5.23`/`2.4.25`.

| File | Base → final (LF lines / bytes); package, round +/− | SHA-256 | Responsibility |
|---|---|---|---|
| `src/parser/core.js` | 2,637 / 102,091 → 2,729 / 106,800; +100/−8, +13/−5 | `1f6b55f84cbcf6faa1cfbcc414b14ccc5d17efa7b06d3fbb3e7e0d03b0f68d68` | Title/prose boundary; version `2.5.23` |
| `ocr_helper.js` | 131 / 5,221 → 287 / 10,419; +170/−14, +1/−1 | `de46b59e680c0a025a453b1f7c431bda22ab86bab8cafe672c5c33523faf0130` | Pin `2.5.23`; exempt per `D-116` |
| `deployed/admin_questions.php` | 1,057 / 62,985 → 1,057 / 62,985; +2/−2, +2/−2 | `6057fb2ede4220ce387af3f07fccf2d8e6626dd5fd8c00356f56c8593ef912ad` | Tokens only; live-origin +99/−88 = +11 net (cap +20) |
| `docs/DEPLOYMENT.md` | 20-row manifest and token instructions | — | Three rows reconciled, recomputed audit 20/20 |

`deployed/cbt.php` +41 (cap +60) and `deployed/answer_details.php` +18
(cap +30) are unchanged. `src/bookmarklet.js` is the excluded generated
artifact: 1 L / 190,317 B, SHA-256
`73756fa9b2781e49affd3517a0ee6a301e76777db3542aa1989f998b4dea6ec2`;
`build.js --check` and one-line `node --check` pass. This round's tests are
additive: `tests/unit.js` +34/−0 (238 checks) and `tests/ocr-helper.js` +34/−0
(71 checks).

**Baseline.** Node v26.13.0: runner 87/87 (zero pending), unit 238, helper 71,
single-source 10, underline 10, preview 7, math 26, JS render-markup 69,
`build.js --check`, and one-line `node --check`. PHP 8.3.32: 33 renderer,
14 ordering, 8 store, and `php -l deployed/admin_questions.php`; PHP 8.5.12
lint passed every `deployed/*.php`. No commit, push, deploy, or live write was
made.

**Continuation.** A separate explicit owner request is required to commit and
push on `scratch/lf02-constant-text-and-helper`. Independently re-review the
exact pushed ref against the frozen `BLOCK-12` and `BLOCK-13` contracts before
integrating LF02.

**Commit:** deferred.

NEXT COMMAND: @docs/plan/prompts/review-session.md re-review phase 2

### Phase-2 BLOCK-14 fix note

**2026-12-01 · `scratch/lf02-passage-boundary` · package base `521a22b` ·
before `005c898` (reviewed product `5cdfcba` plus the published review record).**
The owner authorized replacing the brittle parser rule and working on a
separate scratch branch. The [re-review 6 contract](../reviews/live-fixes-2026-12-phase-2-re-review-6.md#block-14--casing-misclassifies-a-heading-and-wrapped-prose-after-a-consumed-title)
remains the closure checklist.

**Definitive cause.** The paragraph was already correctly bounded by the
comprehension scanner. `stripPassageIntro` then discarded lines based on
heading shape before any question was linked. Replaying Git blobs isolated the
chain: `7f243a8` matched the `Section A` prefix of ordinary prose; `2a34aa9`
protected prose but leaked a real mixed-case title; `bf4d4ba` restored that
title using an uppercase-start/no-sentence-punctuation guess, which also
matched an unfinished OCR line. `d5a72b2` used the next line's lowercase start
after a rubric to keep the wrap; `6f235a7` fixed the consequent title leak but
reset that protection once a title was stripped. `5cdfcba` introduced the
post-title casing test: the lowercase `part` leaks, while the capitalized
`Section` still causes the sentence's first line to be discarded. Context
linking, native Load, and bookmarklet Load all copy the same wrong body.

**Failing first.** The additive core assertions failed on both exact vectors
and on the section-case matrix and cloze opener. The helper assertion failed
on `Q11 Constant Text on Load`. Chromium reproduced both body mismatches on
both products at 1280px and 390px, in both linked items, textareas, and native
`FormData` values on Load and Skip. The unwrapped control already passed.

| Exact vector | Before | Expected and observed after |
|---|---|---|
| `BLOCK-14` A | `part I Reading Skills\nthe body starts lowercase.` | `the body starts lowercase.` |
| `BLOCK-14` B | `to the other halls after the storm.` | `Section A English classes were moved\nto the other halls after the storm.` |

**Fix.** One preamble boundary now serves comprehension and cloze. A bare
section label, explicit title separator, whole supported role title, or a
free-form title corroborated by a following answer-questions rubric gives
positive evidence. Heading ownership is independent of typography and of what
was stripped previously. The first uncorroborated line starts the body; OCR
wraps and paragraphs stay intact. Rubric lookahead leaves a section-shaped
line to this same ownership decision. As with the governed civic list, structural
syntax is considered inside its detected block; it cannot take text based on a
surface resemblance alone. This also fixes a verified cloze case whose opener
looked like a heading and whose first gap occurred on the next line. A novel,
undelimited title without rubric evidence is retained rather than risking
silent loss of real prose. See [SPEC §4](../../SPEC.md#stage-3c--comprehension-contexts-detect--parsepaste).

**Closure and preservation.** The two original cases and B's one-line
control are transcribed in `tests/fixtures/lf02-passage-boundary.json`.
`tests/unit.js` checks one comprehension context for `[11,12]`, exact body and
linkage, unchanged stems/choices, positions `'1'`/`'2'`, and empty flags and
warnings; the real helper handlers assert Load and Skip. The unit matrix adds
36 casing, rubric-placement, and wrap combinations, plus a corroborated
free-form title, undotted rubric, and the cloze opener with literal gap and
cell expectations. Compared complete `parsePaste` output from the old and new
cores on 93 existing distinct paste files: every result is identical after
excluding the parser version. Existing fixtures and assertions are intact.

**Browser evidence.** Disposable loopback SQLite staging at port 18479,
Chromium 157.0.8103.38. Before: 3 vectors per product and width (A, B, B's
one-line control). After: **92/92** (`23 × 2 products × 2 widths`), including
the seven frozen re-review controls, earlier wrapped/unwrapped prose,
wrapped rubric, uppercase prose, a corroborated free-form title, marker-only
options, and the cloze opener. The authenticated page served the core and
helper at `2.5.24` / `2.4.26` in that tag order with both 200; the two served
script bytes and actual regenerated bookmarklet bytes match the working tree.
The exact source rice, mixed cloze, Section 6, and civic pastes also passed all
27 displayed items per product/width (108 total), including civic's list and
image flags, exact `FormData`, and answer-key radios. Key-only on Q22 changed
the radio without replacing the batch. Zero question POSTs; the disposable
database still contains only seed question `101`.

**Production file measurements.** Counts are LF lines / bytes, against
package base `521a22b` and round base `005c898`:

| File | Package base → final; package, round +/− | SHA-256 | Responsibility and direct evidence |
|---|---|---|---|
| `src/parser/core.js` | 2,637 / 102,091 → 2,870 / 112,869; +434/−220, +408/−267 | `1862f7c3b1d678bcd88a20bda13aa4256600ad9c27c9c28c4168edcc87b89ce7` | Pure parser; the site-root asset and the bookmarklet's bundled core. Executed by Node fixtures, unit vectors and both real browser Loads. |
| `ocr_helper.js` | 131 / 5,221 → 287 / 10,419; +170/−14, +1/−1 | `bd1e801070f63a94c831025ece04243373a16d9602ff5bce36b964eec6020626` | Site-root manual adapter; core version pin only this round. Real helper Load/Skip tests and Chromium. D-116 cap exemption. |
| `deployed/admin_questions.php` | 1,057 / 62,985 → 1,057 / 62,985; +2/−2, +2/−2 | `03213f5073e521e9ef4b4f5a6db41a8b17a52e96fbc55b9da4d7af46f25e0e62` | Site-root Add page; rotates two cache tokens. Actual authenticated script tags and fetches, and PHP lint. Live-origin +99/−88 = +11 net (cap +20). |

**Excluded build and test artifacts.** `src/bookmarklet.js` was rebuilt from
the canonical sources: 1 line / 197,771 bytes,
`5fb93711a7a400c78c030fda8df3b7bf0280063e83550a2192eff01915cdc6e4`,
round +1/−1 and 7,954 bytes larger. It is the bookmark install artifact outside
the server manifest. The additive regression evidence is `tests/unit.js`
(+128), `tests/ocr-helper.js` (+41), and the two-case JSON files. Archived
snapshots and the disposable staging DB, logs, and browser harness are outside
the product diff. Manifest audit: **20/20** LF count, byte count and SHA-256.

**Baseline.** Node 26.13.0: 87 parser fixtures, 255 unit, 75 helper, 10
single-source, 10 underline, 7 preview, 26 math, 69 renderer; seven verified
bank hashes, fresh one-line build, clean JS syntax and diff checks. PHP 8.3.32
and 8.5.12: 33 renderer, 8 store, 14 ordering and 7/7 deployed PHP lints.

**Continuation.** After the owner authorizes publishing the scratch fix,
independently re-review that exact pushed ref against the `BLOCK-14` contract
and the shared-text ownership matrix before integrating LF02. **Commit: deferred.**

NEXT COMMAND: @docs/plan/prompts/review-session.md re-review phase 2

## Phase 2 `BLOCK-15` / `BLOCK-16` fix note (2026-12-01)

**Target.** `88268c0` = reviewed `558ef9e` (core `2.5.25`) plus the published
[re-review 7](../reviews/live-fixes-2026-12-phase-2-re-review-7.md). Both
findings were open in their first review round, so that record authorized the
fix. Package base is still `521a22b`; neither frozen contract was broadened, and
`sandbox` work ran on `scratch/lf02-passage-boundary` only.

**Reproduced failing-first on `558ef9e`.** `node tests/unit.js` failed all five
new registrations (255 PASS / 5 FAIL) and `node tests/ocr-helper.js` failed the
real helper Load/Skip matrix on the first `BLOCK-15` vector, with the exact
output re-review 7 recorded: L kept one `[1,2]` span and fed
`M\n\nUse the information below to answer questions 2 and 3.\nR` to Q1/Q2 with
Q3 blank; I shifted the same leak; V1 kept context `[1,2]` but with the late
diagram directive inside the body and no `needsImage`; V2 dropped the context
entirely and left the prose in the `[3,4]` marker's metadata.

**Cause and fix (`src/parser/core.js`).**

1. `BLOCK-15`: `readRangedStimulus` only ended a span at a later anchor whose
   numbers were all outside the current range, so an overlapping second
   directive was absorbed as body prose. `startsSeparateStimulusScope` now ends
   the current span at any later printed directive that reads as its own scope,
   while a repeat of the same declared range or a directive with no body of its
   own is still absorbed. Two independently resolved ranged spans then project
   in source order, which is why Q2 — the shared target — carries `M\n\nR`.
2. `BLOCK-16`: a comprehension interval owned every line before its first stem,
   which masked both the late diagram directive and its marker. `scan` now
   carves `governedImageSpans` (resolved with the existing `readRangedStimulus`
   image rules, plus a ranged marker line) out of the passage body and out of
   its claims, so the evidence reaches the projection unchanged and the body is
   the passage prose only. `passageImagePreamble` no longer converts a passage
   into visual-only when the governed marker's declared range excludes the
   passage's own rubric targets, which is exactly V2's layout.

**Frozen closure mapping.**

| ID | Criterion | Implementation | Evidence |
|---|---|---|---|
| `BLOCK-15` | Exact L displays `M`, `M\n\nR`, `R`; I displays blank, `M`, `M\n\nR`, `R`; both directives stay out of Constant Text, stems and choices; exact numbers/A–D, empty flags and warnings, no comprehension context | `startsSeparateStimulusScope` + the unchanged single-writer projection | 5 new unit registrations, the real helper matrix, and 4 browser walks |
| `BLOCK-15` preserved controls | Disjoint leading control, Q1-separated overlap control, same-paragraph quoted fixture | no change to non-overlapping anchors; identical-range repeats remain absorbed | `tests/fixtures/shared-ownership.json` quoted and disjoint cases stay green, plus the new stem-separated control |
| `BLOCK-16` | V1 and V2 each keep one context `[1,2]` with body exactly `M`, references `'1'`/`'2'`, Q3/Q4 with no body and one visual stimulus `[3,4]` marked `needsImage`; no rubric/heading/marker in a form field | `governedImageSpans` carving plus the disjoint-marker rule in `passageImagePreamble` | 5 new unit registrations, real helper Load/Skip, regenerated bookmarklet, keyed V1 dry run |
| `BLOCK-16` preserved controls | Diagram-after-Q2, pure passage, pure diagram under a printed `PASSAGE` label | the intersection case still returns the visual-only preamble | the `shared-ownership.json` diagram and passage cases stay green |

**Additive tests only.** `tests/unit.js` (260 checks) and `tests/ocr-helper.js`
(76 checks) each gained one loop over the new
[`tests/fixtures/lf02-shared-ownership-2.json`](../../../tests/fixtures/lf02-shared-ownership-2.json)
(5 hand-transcribed vectors: L, I, the stem-separated control, V1, V2). No
existing assertion, fixture or expected output was edited.

**Production file measurements.** LF lines / bytes, from package base `521a22b`
and round base `558ef9e`:

| File | Package base → final; package, round +/− | SHA-256 | Responsibility and direct evidence |
|---|---|---|---|
| `src/parser/core.js` | 2,637 / 102,091 → 2,928 / 115,485; **+511/−220**, +65/−7 | `99ee2829f52c6cc94a58d80ad13955a7e5e77d87b71e5cd71c6ff6cf1a2832a9` | Canonical ownership/body projection parser; site-root asset, also inlined into the bookmarklet. Executed by fixtures, new unit vectors and both real browser products. |
| `ocr_helper.js` | 131 / 5,221 → 287 / 10,419; +170/−14, +1/−1 | `c6d1582605ea72ff3cc6f8b387b02f065c3e1c43abb56057ea444d43ca628dc3` | Site-root manual adapter; this round rotates the core pin to `2.5.26`. Real adapter suite and Chromium Load/Skip. D-116 cap exemption. |
| `deployed/admin_questions.php` | 1,057 / 62,985 → 1,057 / 62,985; +2/−2, +2/−2 | `247dc10dd7424985d0af4ed631b72ee05c9d5d0cf72a452fc039fca8abdfffa0` | Site-root entry point; tokens `src/parser/core.js?v=2.5.26` and `ocr_helper.js?v=2.4.28`. Live-origin `+99/−88` = **+11** net (cap +20). |
| `src/bookmarklet.js` (excluded artifact) | 1 line; 186,445 → 199,635 bytes; +1/−1 | `31453fca269e4aaa2a964930c541aa459f7aba3ae8566f965124de353193a687` | Regenerated install artifact outside the 20-row server manifest; exercised by the browser walks. |

**Browser evidence.** Disposable loopback SQLite staging (`tools/start-phone-staging.sh`,
port 18481) with Chrome for Testing 158.0.8127.88 headless: 4 walks (helper and
regenerated bookmarklet at 1280px and 390px), 18 displayed items each (72
total), native `FormData` per item, signed-in admin page. All five vectors
matched bodies, stems, A–D and image flags in both products at both widths. The
keyed V1 dry run reported `PAUSED — would pause at #3 for an image; 2 of 4
checked.` at both widths. The page requested exactly
`src/parser/core.js?v=2.5.26` then `ocr_helper.js?v=2.4.28` (both 200), no stale
token, `pageErrors: []`, and **zero** question POSTs. Staging and Chromium were
stopped by their recorded PIDs.

**Baseline.** Node v24.22.1: 87 parser fixtures, 260 unit, 76 helper, 10
underline, 7 preview, 26 math-tool, 69 render-markup, 10 single-source, seven
bank hashes, `build.js --check` current, rebuilt one-line artifact body passes
`node --check`, `git diff --check` clean. PHP 8.3.23: 33 renderer vectors, 8
store checks, 14 ordering checks and 7/7 deployed-file lints. Manifest audit
**20/20** (lines, bytes and SHA-256).

**Continuation.** The owner authorized the commit and push of this fix to
`scratch/lf02-passage-boundary`. Independently re-review that exact pushed ref
against the frozen `BLOCK-15` / `BLOCK-16` matrix before any integration.

**Settlement & integration (2026-12-01).** [Re-review 8](../reviews/live-fixes-2026-12-phase-2-re-review-8.md)
of `67d212b` returned `PASS`, closing `BLOCK-15`/`BLOCK-16` with no open
`BLOCK` or `FIX`. `LF02` is `done` and fast-forward integrated into
`scratch/live-fixes-cycle` at `fe23734`.

## Cycle review scope decision (D-117)

**2026-12-01 · owner clarification after the [cycle review of
`000a638`](../reviews/live-fixes-2026-12-cycle-review.md).** Valid exam pastes
alternate each shared context with its questions. The replays for the two
findings below are synthetic and outside production acceptance under
[D-117](../../DECISIONS.md#d-117--shared-context-paste-order-and-synthetic-cases).
This is an explicit scope decision, not an escalation or a rewrite of the
review evidence.

- **`BLOCK-17` — rejected, out of scope.** All four versions stack the Q1–2
  passage and Q3–4 diagram before Q1. The combined example does too. The owner
  declined any fix round for these layouts; remove them from fix/re-review
  routing. The already-verified `passage → Q1–2 → diagram → Q3–4` control is
  in scope and passed on the reviewed build.
- **`BLOCK-18` — one planned fix attempt.** The owner will try the four
  existing separate `Use the passage between the wards …` opener examples
  once: wrapped and unwrapped comprehension and cloze. The stacked combined
  example is outside this round. If still unresolved, defer it indefinitely
  without a new package, retry, or re-review requirement for that synthetic
  case. If there is a product patch, review its effect on supported pastes as
  usual.

These findings no longer gate cycle close. The LF02 phase settlement above and
existing test evidence stay in history. After publication of this decision and
the cycle review to the reviewed scratch history, the single `BLOCK-18` fix
round was executed below.

### Cycle review `BLOCK-18` fix note

**2026-12-01 · branch `scratch/live-fixes-block-18` · target `144e296` (reviewed
cycle candidate `000a638` + published [cycle review](../reviews/live-fixes-2026-12-cycle-review.md#L48-L66)
and `D-117`) · Gate 1 `go, approve D1 D2` (`D1`: provision `scratch/live-fixes-block-18`;
`D2`: rotate `core.js?v=2.5.27`, `ocr_helper.js?v=2.4.30`, and update `tests/math-tool.js`
token checks).**

- **Failing-first reproductions on unfixed `144e296` (before editing `src/parser/core.js`):**
  - `node tests/unit.js` exited `1` (`260 PASS, 2 FAIL`):
    - `[FAIL] BLOCK-18: prose openers with passage cues survive across comprehension and cloze`
      (`comp unwrapped context`: returned `'The doctor waited by the door.'` instead of `'Use the passage between the wards to reach the waiting room.\nThe doctor waited by the door.'`).
    - `[FAIL] UI BLOCK-18: built artifact Load and Skip keep prose openers across comprehension and cloze`
      (`comp unwrapped Q1 constant_text`: actual `'The doctor waited by the door.'`).
  - `node tests/ocr-helper.js` exited `1` at `tests/ocr-helper.js:1479` (`comp unwrapped Q1 Constant Text`: actual `'The doctor waited by the door.'` vs `'Use the passage between the wards to reach the waiting room.\nThe doctor waited by the door.'`).
  - Also reproduced failing on `144e296` in Node: wrapped comprehension (`'between the wards to reach the waiting room.\nThe doctor waited by the door.'`), unwrapped cloze (`"The nurse [[gap:81]]..."`), wrapped cloze (`"between the wards to reach the waiting room.\nThe nurse [[gap:81]]..."`), rubric-less `PASSAGE I\nUse the passage...`, and supported-order `passage → Q1–2 → diagram → Q3–4`.

- **Frozen closure mapping:**

| Criterion | Implementation (`src/parser/core.js`) | Verification |
|---|---|---|
| Comp unwrapped & wrapped (`Use the passage ...` + exact LF kept; `PASSAGE I`/rubric out; Q1/Q2 stems, `(a)`–`(d)`, key `1. A`/`2. B`, positions `1`/`2`, `flags: []`, `warnings: []`) | Tightened `PASSAGE_INTRO_CUE` to require an `answer ... questions?` / `questions? (\d\|that follow\|below\|on it)` directive; added `PASSAGE_DEICTIC_RUBRIC` (`read\|study\|consider\|refer to` + closed `following passage/extract` or `passage/extract below/above` without lowercase continuation if undotted); extended `PASSAGE_RUBRIC_TAIL` for wrapped `below and answer` / `to answer`; updated `readPassageBody` to stop consuming `passageIntroEnd` after an answer/ranged rubric is consumed (`sawRubric`), while preserving post-rubric `explicitSectionHeading`. | `tests/unit.js` (`BLOCK-18`, `UI BLOCK-18`), `tests/ocr-helper.js` (`BLOCK-18`), and Chromium staging (`1280×800` & `390×844`) on both products (`FormData`, previews, radios, 0 POSTs). |
| Cloze unwrapped & wrapped (over unmodified `sample-cloze-mixed.txt` table; exact LF + `[[gap:81]]`/`[[gap:82]]` kept; Q11/Q12, cells, positions `1`/`2`, `flags: []`, `warnings: []`) | Same `readPassageBody` fix, with `OCRCloze.readTable` calling `readPassageBody(passage.raw, true)` because the cloze instruction line was already matched. | Same unit, built-artifact, manual-helper, and Chromium staging runs on both widths/products. |
| Preserved controls (`supported-order` `passage → Q1–2 → diagram → Q3–4`, rubric-less `PASSAGE I`, wrapped/undotted/above rubrics, `Use public transport...`, `Use this tool...`, `Section A...`, `lf02-passage-boundary.json`, `shared-ownership.json`, `lf02-shared-ownership-2.json`, unmodified cloze, LF01/LF03 baselines) | No changes to `OCRComprehension` boundary rules, `readRangedStimulus`, `governedImageSpans`, `REGION_INSTRUCTION`, cloze gap/table rules, or LF03 preview/math/CBT code. | Additive control assertions + full Node (`87/262/77/10/9/30/70/10`, bank/build checks) & PHP `8.5.12`/`8.3.32` (`33/8/14/7` lint, `cbt-staging` 7/7) + Chromium staging (`PAUSED — would pause at #3 for an image; 2 of 4 checked.` on bookmarklet dry run at both widths). |
| Excluded synthetic layouts (`D-117`) | Left untouched (`BLOCK-17` and stacked `BLOCK-17`/`BLOCK-18` `V1` combined layout remain rejected per `D-117`). | — |

- **Production file measurements (LF lines / bytes):**

| File | LF02 base `521a22b` → final | Round `144e296` → final | Cycle `5e39d69` → final | SHA-256 (LF) | Responsibility, deployment & direct evidence |
|---|---|---|---|---|---|
| `src/parser/core.js` | `2,637 / 102,091 → 2,939 / 116,200` (`+522/−220`) | `+19/−8` | `+611/−123` | `58f8ce5a0802e48a7099187d4df23c3e1d59c74eea10a22ae346726d3be83523` | Canonical parser (`2.5.27`); site root `src/parser/core.js` & inlined in `src/bookmarklet.js`; `runner.js`, `unit.js`, `ocr-helper.js`, `single-source.js`, staging Loads. |
| `ocr_helper.js` | `131 / 5,221 → 294 / 10,733` (`+177/−14`) | `+1/−1` | `+177/−14` (`+217/−46` vs live `ocr_helper-2026-11-01.js`, `D-116` exempt) | `fe37cb3bfc1d9bcfc254f7440870392d0fdbe1fdb7c47f130d6ebc278949813a` | Manual adapter (`EXPECTED_CORE_VERSION` `'2.5.27'` via `D2`); site root; `tests/ocr-helper.js`, `tests/single-source.js`, staging Load/Skip. |
| `deployed/admin_questions.php` | `1,057 / 62,985 → 1,057 / 62,993` (`+6/−6`) | `+2/−2` | `+6/−6` (live-origin `+99/−88` = **`+11` net** ≤ `+20` cap) | `8d15285e173594da2c8baab76adae11609ffd7a3b5486276b264c38de3726bf9` | Site-root admin entry (`?v=2.5.27`, `?v=2.4.30` via `D2`); `tests/math-tool.js`, `php -l`, staging HTTP requests. |

- **Unchanged live-origin caps:** `deployed/cbt.php` (`+79/−38` = `+41` net ≤ `+60`), `deployed/answer_details.php` (`+21/−3` = `+18` net ≤ `+30`).
- **Excluded artifacts:** Rebuilt `src/bookmarklet.js` (`1` L / `200,721` B with LF / `200,720` B reported by `build.js --check`, round `+1/−1`, SHA-256 `2bb7075f922c8ebd9ea7f350d045a1b70d4bc09d92c7ce453de7d2931bb20bc3`; `wc -l` = `1`, `node --check` & `build.js --check` pass), additive `tests/unit.js` (`+144/−0`), additive `tests/ocr-helper.js` (`+74/−0`), `D2` token assertion update in `tests/math-tool.js` (`+2/−1`), and reconciled docs (`docs/DEPLOYMENT.md` 20/20 manifest, `docs/STATUS.md`, `docs/plan/README.md`, this handoff). Review records and archived snapshots are untouched.
- **Verification after final edits:**
  - Node `v26.13.0`: `tests/runner.js` 87/87 PASS, `tests/unit.js` 262/262 PASS, `tests/ocr-helper.js` 77/77 PASS, `tests/underline-toolbar.js` 10/10 PASS, `tests/question-preview.js` 9/9 PASS, `tests/math-tool.js` 30/30 PASS, `tests/render-markup.js` 70/70 PASS, `tests/single-source.js` 10/10 PASS, `tools/extract-bank.js --check` OK, `src/build/build.js --check` current, `node --check` on bookmarklet body OK.
  - PHP `8.5.12` and `8.3.32`: `tests/php-render.php` 33/33 PASS, `tests/admin-question-store.php` 8/8 PASS, `tests/cbt-question-order.php` 14/14 PASS, `php -l deployed/*.php` 7/7 clean on both runtimes; `php tests/cbt-staging.php` 7/7 PASS against disposable staging (`127.0.0.1:8197`).
  - Disposable SQLite/Chromium (`HeadlessChrome/157.0.0.0`, `1280×800` & `390×844`): verified `src/parser/core.js?v=2.5.27` then `ocr_helper.js?v=2.4.30` loaded 200 OK; walked 36 runs (9 cases × 2 products × 2 viewports: all 4 `BLOCK-18` variants plus `supported-order`, `Use public transport...`, wrapped rubric, `lf02-passage-boundary` wrapped prose, unmodified `sample-cloze-mixed.txt`) verifying exact textarea/`FormData`, key ticks, and inline/panel previews, plus bookmarklet dry-run pause (`PAUSED — would pause at #3 for an image; 2 of 4 checked.`) at both widths, with **0** question POSTs and **0** `pageErrors`.
- **Settlement (2026-12-01):** the fix was committed and pushed as `f7e605f`. The [independent cycle re-review](../reviews/live-fixes-2026-12-cycle-re-review.md) of that exact ref, published at `1009533`, returned `PASS WITH ACCEPTED FINDINGS` and closed `BLOCK-18` on the four authorized separate-opener examples. The fix and record were fast-forward integrated into `scratch/live-fixes-cycle` at `1009533`; `BLOCK-17` remains rejected under D-117. No open `BLOCK` or `FIX`.
- **Commit:** `f7e605f` (fix) and `1009533` (published review).
