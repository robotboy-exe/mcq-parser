# LF02 — Passage/Cloze `constant_text` & Deployed Helper Answer Key

- **Status:** `not started`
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
  - The 100-addition live-origin cap does **not** apply to `ocr_helper.js` (`D-116`), so implement Part B cleanly inside `ocr_helper.js` without adding an extra `<script>` file/include.
  - `deployed/admin_questions.php` sits at `+99/−88` vs `archive/live-sources/admin_questions-2026-10-31.php` (1 addition remaining under 100): rotating `?v=` script tokens (`src/parser/core.js`, `ocr_helper.js`) lands at `+101/−90` (`+1` over the 100-addition PHP cap, zero structural/HTML/PHP logic changes). **Owner Gate 1 approval recorded (2026-11-30):** approved `+101/−90` (`+1` token-line excess) on `deployed/admin_questions.php` for `?v=` script token rotation only.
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

*Pending implementation.*
