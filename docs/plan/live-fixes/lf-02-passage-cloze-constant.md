# LF02 — Bookmarklet Passage & Cloze `constant_text` Convergence

- **Status:** `not started`
- **Cycle:** `live-fixes-2026-12` (Phase 2)
- **Package base:** reviewed `scratch/live-fixes-cycle` tip after `LF01` settles
- **Implementation branch:** short-lived `scratch/lf02-passage-cloze-constant`
- **Depends on:** `LF01` done and rigorous review settled
- **Blocks:** `LF03`
- **Review level:** rigorous
- **External gate:** disposable SQLite/Chromium staging check of bookmarklet Load, `#constant_text` fill/clear, and `autosave.js` verification
- **Intent:** [`../../../INTENT.md`](../../../INTENT.md)

## Goal

Close the gap between `core.parsePaste` (`parsed.contexts`) and question items so linked comprehension passages (`OCRComprehension`) and cloze passages (`OCRCloze`) populate `q.constantText` with **just the passage body** (`context.text`, excluding the heading/title and intro instruction line), enabling the stimulus bookmarklet (`src/ui/ui.js` and `src/bookmarklets/stimulus/autosave.js`) to fill, clear, and verify `#constant_text` on passage and cloze batches.

## Scope

- Reproduce failing-first: `core.parsePaste` on comprehension passages and cloze tables leaves `item.constantText` empty/undefined on linked items, so bookmarklet Load leaves `#constant_text` empty.
- Map `context.text` (passage body only, without title/heading) onto linked items' `constantText` in `src/parser/core.js` (`parsePaste` / `linkComprehension` / cloze merge) while preserving `parsed.contexts`, `contextRef`, `contextPosition`, and existing inline-stimulus behavior (`applyStimulusFlags`).
- Verify `src/ui/ui.js` (`fillForm`) fills `#constant_text` with the passage body on comprehension/cloze items and clears `#constant_text` to `''` on standalone or diagram-only items, and verify `src/bookmarklets/stimulus/autosave.js` (`formMatchesQuestion`, `constant-long` 60,000-byte guard) matches end-to-end.
- Rebuild `src/bookmarklet.js`; rotate core/helper tokens if core bytes change, honoring the live-origin cap on `deployed/admin_questions.php`.

## Non-goals

- Do not include passage/cloze titles (such as `PASSAGE I` or `Cloze passage`) in `constantText`; use only the passage body.
- Do not change `ocr_helper.js` behavior (`LF03`).
- Do not change Math Tool targeting, field previews, or `deployed/cbt.php` (`LF04`).
- No `release-workspace` packaging, deployment, live write, or `main` merge.

## Acceptance

| Check | Expected |
|---|---|
| Failing first | Comprehension and cloze fixtures demonstrate missing `item.constantText` / empty `#constant_text` on the package base before the fix |
| Comprehension passages | Linked comprehension items carry `q.constantText === context.text` (passage body only, no title/intro); bookmarklet `fillForm` sets `#constant_text` to that exact body and clears it on following standalone/diagram items |
| Cloze passages | Linked cloze-table items carry `q.constantText === context.text` (passage body only, no title/intro); bookmarklet `fillForm` sets `#constant_text` to that exact body |
| Autosave verification | `autosave.js` `formMatchesQuestion` accepts filled `#constant_text` for comprehension/cloze items and rejects mismatches or `>60000` bytes; no unintended `needsImage` regression |
| Staging / browser check | Real generated `src/bookmarklet.js` on disposable staging loads comprehension and cloze pastes, fills/clears `#constant_text`, and holds/completes save verification cleanly |
| Baseline & parity | Full Node baseline, `tests/single-source.js`, and `node src/build/build.js --check` pass (PHP checks run if `php` is available, not required for this JS-only phase); live-origin caps verified/approved at Gate 1 |
| Safety | Work happens on `scratch/lf02-passage-cloze-constant` (or a sandbox-provisioned branch from that exact commit); no deploy, live action, or real-branch edit |

## Handoff

*Pending implementation.*
