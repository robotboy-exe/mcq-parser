# LF02 — Passage/Cloze `constant_text` & Deployed Helper Answer Key

- **Status:** `done` — implemented and documented 2026-11-30; rigorous review pending
- **Cycle:** `live-fixes-2026-12` (Phase 2)
- **Package base:** `scratch/live-fixes-cycle` tip after `LF01` integration and cycle condensation
- **Implementation branch:** short-lived `scratch/lf02-constant-text-and-helper`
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
(`2.5.16`) returned `constantText === undefined` for comprehension 21/22 and cloze
11/12/81/82, and the base helper's real `parseAll` returned 2 items for the
four-item cloze paste with no `constantText`. The base suites were 226 unit and
58 helper checks.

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
empty and auto-save `IDLE` (no save or dry run was triggered). The helper and
bookmarklet both filled `#constant_text` from the same `q.constantText`, which
verifies the autosave parity path in `src/bookmarklets/stimulus/autosave.js`.

**Open items.** Rigorous review of the pushed ref is required before any merge.
No deploy, live write, `main` merge, or `release-workspace` packaging was done.
The staged disposable SQLite database and browser session were local only.

**Commit:** committed and pushed to the session branch on the owner's explicit
request (`249062b`, also pushed to `scratch/lf02-constant-text-and-helper`); not
merged into `scratch/live-fixes-cycle`.
