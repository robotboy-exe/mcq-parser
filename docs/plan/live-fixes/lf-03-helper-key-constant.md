# LF03 — Deployed Helper Answer Key & `constant_text` Filling

- **Status:** `not started`
- **Cycle:** `live-fixes-2026-12` (Phase 3)
- **Package base:** reviewed `scratch/live-fixes-cycle` tip after `LF02` settles
- **Implementation branch:** short-lived `scratch/lf03-helper-key-constant`
- **Depends on:** `LF02` done and rigorous review settled
- **Blocks:** `LF04`
- **Review level:** rigorous
- **External gate:** disposable SQLite/Chromium staging check of deployed `ocr_helper.js` on `admin_questions.php`
- **Intent:** [`../../../INTENT.md`](../../../INTENT.md)

## Goal

Add Answer Key support and `#constant_text` filling to the deployed manual helper (`ocr_helper.js`) using the canonical `core.parsePaste` pipeline, while keeping `ocr_helper.js` strictly manual-submit only with **zero** stimulus-blocking or automation features.

## Scope

- Switch `ocr_helper.js` parsing from `splitQuestions` to `core.parsePaste` (`window.OCRParser.parsePaste`).
- **Answer Key in `ocr_helper.js`** (matching the bookmarklet's combined + key-only paste model):
  - Combined paste (`questions + === ANSWER KEY ===` or auto-detected key section) loads the queue plus `ansKey`, `ansKeyBatch`, and `ansKeyConflicts` in `localStorage`.
  - Key-only paste (when no questions are parsed but a key is detected) updates `ansKey` for the active queue without wiping the queue.
  - `fillForm(q)` ticks `correct_option` from `ansKey` when the stored key matches the active queue (including E/F→D collapse when the key picks E or F), renders `#ans_msg` status feedback, and clears `correct_option` when no entry applies.
  - Provide a `Clear saved key` button (`#ans_clear`) clearing `ansKey`, `ansKeyBatch`, and `ansKeyConflicts` and updating `#ans_msg`.
- **`#constant_text` in `ocr_helper.js`:**
  - `fillForm(q)` sets `#constant_text` to `q.constantText || ''` — filling **only** the text body of comprehension passages, cloze passages, and text-only shared write-ups/lists, and clearing `#constant_text` to `''` on standalone or diagram-only items.
  - Lead-in/intro lines, passage/cloze titles, section headings/instructions, dividers, and diagram/image-only blocks (`[diagram]`) remain dropped and never enter `#constant_text`, `#question_text`, or `#option_a`–`#option_d`.
- **Manual-only boundary (strictly excluded from `ocr_helper.js`):**
  - Zero `needsImage` diagram blocking, zero image plan UI, zero dry run, zero auto-save, zero in-place `fetch` save, zero batch history, and zero bookmarklet title/overlay. Manual form submit (`ocrSubmitted`) stays as-is.
- **Externalize-first & tests/docs:**
  - Check `ocr_helper.js` cumulative additions against `archive/live-sources/ocr_helper-2026-11-01.js` (+55 baseline) and `deployed/admin_questions.php` (+99 baseline) at Gate 1; keep within cap, extract a cohesive included helper if needed, or obtain explicit Gate 1 approval for any measured excess.
  - Update `tests/ocr-helper.js` (replacing the pre-LF03 assertions that prohibited `ansKey`, `parsePaste`, and `constant_text` with real-module + DOM Load checks covering combined paste, key-only paste, E/F→D tick, clear key, `constant_text` fill/clear, and absence of autosave/blocking).
  - Update `AGENTS.md`, `docs/SPEC.md`, and `docs/DEPLOYMENT.md` to reflect the owner-approved `ocr_helper.js` contract and updated `?v=` token in `deployed/admin_questions.php`.

## Non-goals

- Do not add a separate answer-key textarea box.
- Do not add `needsImage` save-blocking, dry run, autosave, in-place save, image plan, or batch history to `ocr_helper.js`.
- Do not modify `src/math-tool.js`, `src/question-preview.js`, or `deployed/cbt.php` (`LF04`).
- No `release-workspace` packaging, deployment, live write, or `main` merge.

## Acceptance

| Check | Expected |
|---|---|
| Combined & key-only paste | `ocr_helper.js` parses combined `questions + key` batches and key-only pastes against an active queue (`ansKey`, `ansKeyBatch`, `ansKeyConflicts`), ticks `correct_option` (including E/F→D), displays `#ans_msg`, and clears key via `#ans_clear` |
| `constant_text` fill & clear | `fillForm` fills `#constant_text` with `q.constantText` for comprehension passages, cloze passages, and text-only shared write-ups/lists, and clears `#constant_text` to `''` on standalone and diagram-only questions |
| Drops preserved | Lead-in/intro lines, passage titles, `sectionInstruction`, dividers, and `[diagram]` markers never enter any form field |
| Manual-only boundary | `ocr_helper.js` contains no `needsImage` blocking, dry run, autosave, `fetch(` in-place save, image plan, or batch history; normal manual form submit (`ocrSubmitted`) continues to advance/hold queue |
| Staging / browser check | Real `ocr_helper.js` on disposable staging loads `regressedBug.txt`, comprehension, cloze, and key-only pastes, fills/clears `#constant_text`, ticks `correct_option`, and submits manually |
| Baseline & live-origin cap | Full Node baseline (`tests/ocr-helper.js` updated and green) passes (PHP checks run if `php` is available, not required for this JS-only phase); `AGENTS.md` / `docs/SPEC.md` / `docs/DEPLOYMENT.md` updated; live-origin caps verified/approved at Gate 1 |
| Safety | Work happens on `scratch/lf03-helper-key-constant` (or a sandbox-provisioned branch from that exact commit); no deploy, live action, or real-branch edit |

## Handoff

*Pending implementation.*
