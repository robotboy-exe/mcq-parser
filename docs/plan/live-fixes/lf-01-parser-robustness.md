# LF01 — Parser Robustness: `regressedBug.txt` & Parenthetical Option References

- **Status:** `done` (implementation; rigorous review pending)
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

**2026-11-29 · implemented on `scratch/lf01-parser-robustness` · package base
`e7fe12b` (unblock commit over cycle base `2b2e2ab`) · owner `go` at Gate 2.**

Gate 1 blockers were resolved by
[`lf-01-gate1-unblock.md`](lf-01-gate1-unblock.md): the owner's raw sample is
tracked at `tests/fixtures/regressed-bug-civic.txt` (SHA-256
`e5596565801341951aa7865cf66e39b3ee79467aec10e77fb1bd6daca2c561bf`), LF01
supersedes the frozen `(see ...)` truncation expectations, branch provisioning
is approved, and PHP suites are deferred to Termux/review (no `php` binary in
this environment).

**Root causes fixed in `src/parser/core.js` (not a live-origin file; no cap).**

1. Region/stimulus ownership: `splitRegions` now refuses to promote a governed
   enumerator (`stimulusListEntry`, `I.`–`VII.`) to a pending section heading
   while a stimulus intro owns the following body, and `stripStimulusIntro`
   drops OCR line indentation from stimulus body text. The list therefore stays
   in the intro stimulus and lands in `q.constantText` instead of
   `sectionInstruction`.
2. Parenthetical option references: `optionLabelMatches` drops a label that sits
   in a same-line reference parenthesis (`see`, `see also`, `refer to`,
   `compare`, `cf.`) only when the same letter has a real non-reference label
   (`parentheticalReference`), so `(see A.)`–`(see D.)` stay inside their stem or
   option and the real A–D boundaries win.

**Files (from package base).**

| File | Result |
|---|---|
| `src/parser/core.js` | 2,486 L / 94,394 B, `06cc113b6227e51ae5beef09ce0e15239761ab720f989dc036120d3f90476f35`, version `2.5.12`, `+39/−4` |
| `ocr_helper.js` | 131 L / 5,221 B, `8985410c4df17e9ac4a704495f6e49c55f47b547d3f1c46f705797e91e507d45`, pin `2.5.12`, `+1/−1` |
| `deployed/admin_questions.php` | 1,057 L / 62,985 B, `8dbe7551dfbb968020bf647686f271948cf80c66db0a2a45e8afe8311fcf9fd0`, `src/parser/core.js?v=2.5.12`, `+1/−1`; cumulative live-origin `+99/−88` (cap 100, no exception) |
| `src/bookmarklet.js` | regenerated artifact, 1 L / 182,707 B, `93c7dc37df869924ead2d69af7e4fc3ea2aaf44c26ddc34cf9d7d801bcc65cd4` |
| `tests/unit.js` | 216 checks; LF01 vectors added and the four owner-superseded `(see ...)` assertions updated |
| `tests/ocr-helper.js` | 48 vectors; two real `helper.parseAll` Load vectors added |
| `fixtures/expected/regressed-bug-civic.json` | new, `user_sample`, transcribes Q1–11 from the owner's file |

**Failing first (package base, before any production edit):**
`tests/runner.js` 1 fixture failed (`regions count` 2 vs 1 and Q8–11
`section_instruction` `I. HIV/AIDS`); `tests/unit.js` 2 checks failed — the
`(see B.)` vector returned `a:"70 (see"`, `b:"80 C. 90"`, `c:")"` and Q8–11
had `constantText` `"II. Law and order…"` without `I. HIV/AIDS`.

**Acceptance evidence.** `node tests/runner.js` 87 PASS / 0 FAIL (86 existing +
`regressed-bug-civic`); `node tests/unit.js` 216 PASS; `node tests/ocr-helper.js`
48 PASS (real `helper.parseAll`); underline-toolbar 10; question-preview 7;
math-tool 26; render-markup 69; single-source 10; `extract-bank --check` 7
hashes OK; `build.js --check` current; rebuilt body passes `node --check` and
`wc -l` prints 1. Q1–11 parse with their transcribed options and the exact
answer key; Q3 keeps its write-up in `constantText` with the intro dropped;
Q5–6 keep `needsImage: true` with empty `constantText`; the `A. D.`, `C. I. F.`,
`Vitamin C.`, `(option A. wrong)` and D-91 spacing/repeat matrices are unchanged.

**Open items.** Rigorous review of this pushed ref is required before any merge.
`php tests/php-render.php`, `php tests/admin-question-store.php`,
`php tests/cbt-question-order.php`, and `php -l` were not run here (owner-approved
Node-only evidence; no PHP runtime in this sandbox). No deploy, live write, or
real-branch edit.

**Commit:** included in this session's package-branch commit (explicit owner
request at Gate 2); not merged into the scratch cycle line.
