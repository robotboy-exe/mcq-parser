# LF01 — Parser Robustness: `regressedBug.txt` & Parenthetical Option References

- **Status:** `not started`
- **Cycle:** `live-fixes-2026-12` (Phase 1)
- **Package base:** `5e39d69` (`owner-tool-integration` latest; cycle integration line `scratch/live-fixes-cycle`)
- **Implementation branch:** short-lived `scratch/lf01-parser-robustness`
- **Depends on:** docs-only cycle setup over `5e39d69`
- **Blocks:** `LF02`
- **Review level:** rigorous
- **External gate:** none; parser and real-surface executable evidence
- **Intent:** [`../../../INTENT.md`](../../../INTENT.md)

## Goal

Fix the two deferred parser regressions from `parser-convergence-2026-11` at their architectural root causes in `src/parser/core.js`:

1. **`regressedBug.txt` Q8–11 & region/stimulus classification robustness:** Ensure governed shared-stimulus items—such as Roman-numeral list entries (`I. HIV/AIDS` … `VII. Fundamental human right`) inside `"Carefully study the following list of civic education terms I to VII below and use them to answer questions 8 to 11."`—are not misclassified as `sectionInstruction` and instead route cleanly into `q.constantText` (with the lead-in instruction line dropped by `stripStimulusIntro`).
2. **PC03 `BLOCK-3` residual & parenthetical option references:** Ensure parenthetical option-letter cross-references such as `(see C.)` (and `(see A.)`, `(see B.)`, `(see D.)`, etc.) inside stems or options do not prematurely split options when real option boundaries exist.

## Scope

- Reproduce both defects failing-first in `tests/` / `fixtures/`:
  - `tests/fixtures/regressed-bug-civic.txt` (exact copy of `$HOME/tmp/regressedBug.txt`) Q8–11 (`I. HIV/AIDS` currently placed in `sectionInstruction` instead of `constantText`, plus leading whitespace in `II.`–`VII.`).
  - `1. This happened in A. D.\nA. 70 (see C.)\nB. 80\nC. 90\nD. 100` and related parenthetical option-reference cases (`(see A.)`–`(see D.)`).
- Address the underlying structural causes in `src/parser/core.js` rather than single-string special cases:
  - Region classification vs. stimulus-range ownership so governed list/body lines inside an active stimulus range cannot be stolen by section-heading heuristics (`sectionInstruction`).
  - General parenthetical option-reference filtering/selection (`(see X.)`, etc.) in option-boundary selection. **Owner decision (`B2`):** `LF01` intentionally supersedes the four truncated `(see ...)` assertions in `tests/unit.js:225-264` (`Kennedy (see`, `two (see`, `Rich in B. vitamins (see`, `70 (see`) from `BLOCK-1`/`BLOCK-3`; update those assertions so parenthetical option-letter references stay inside their option text and the real A–D boundaries win, while keeping non-parenthetical `A. D.`, `C. I. F.`, `Vitamin C.`, `(option A. wrong)`, and D-91 controls intact.
- Preserve exact parsing for `tests/fixtures/regressed-bug-civic.txt` Q1–11 (Q3 text stimulus body in `constantText` with intro dropped; Q5–6 `[diagram]` `needsImage: true` with `constantText` empty and intro/`[diagram]` dropped; Q1–11 questions, options, and answer key accurate).
- Rebuild `src/bookmarklet.js`, rotate `src/parser/core.js` / `ocr_helper.js` version & `?v=` tokens as required if core/helper bytes change, and check live-origin additions on `deployed/admin_questions.php` (+99/−88 vs `archive/live-sources/admin_questions-2026-10-31.php`) at Gate 1 before adding any token bump.

## Non-goals

- Do not add comprehension/cloze `constantText` mapping (`LF02`).
- Do not add `ansKey` or `#constant_text` filling to `ocr_helper.js` (`LF03`).
- Do not change Math Tool targeting, field previews, or `deployed/cbt.php` (`LF04`).
- No `release-workspace` packaging, deployment, live write, or `main` merge.

## Acceptance

| Check | Expected |
|---|---|
| Failing first | Both `tests/fixtures/regressed-bug-civic.txt` Q8–11 (`sectionInstruction` steal of `I. HIV/AIDS`) and `(see C.)` / parenthetical option-reference split reproduce failing-first on package base `5e39d69` before any production fix |
| `regressedBug.txt` Q1–11 | Q8–11 `sectionInstruction` is the civic section heading (or absent of `I. HIV/AIDS`), `constantText` contains the full `I. HIV/AIDS` … `VII. Fundamental human right` list cleanly with intro dropped; Q3 has its write-up body in `constantText`; Q5–6 keep `needsImage: true` with empty `constantText` |
| Parenthetical option references | `1. This happened in A. D.\nA. 70 (see C.)\nB. 80\nC. 90\nD. 100`, `tests/unit.js:225-264` updated `(see ...)` vectors, and `(see A.)`–`(see D.)` references keep the reference inside its option/stem and split cleanly on the real A–D boundaries |
| Controls & existing fixtures | All 86 existing `tests/runner.js` fixtures, D-91 repeat/spacing matrices, PC03 `A. D.`/`C. I. F.`/`(option A. wrong)` controls, and `bank`/`anomaly` expectations remain unchanged or strictly improved |
| Surfaces & build | `src/parser/core.js`, `ocr_helper.js`, and rebuilt `src/bookmarklet.js` pass parity checks (`tests/single-source.js`, `node src/build/build.js --check`) |
| Baseline & live-origin cap | Full Node baseline (`runner`, `unit`, `ocr-helper`, `underline-toolbar`, `question-preview`, `math-tool`, `render-markup`, `extract-bank --check`, `build.js --check`) passes (PHP checks run if `php` is available, not required for this JS-only phase); live-origin caps verified/approved at Gate 1 |
| Safety | Work happens on `scratch/lf01-parser-robustness` (or a sandbox-provisioned branch from that exact commit); no deploy, live action, or real-branch edit |

## Handoff

*Pending implementation.*
