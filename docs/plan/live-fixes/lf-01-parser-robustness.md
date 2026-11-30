# LF01 — Parser Robustness: `regressedBug.txt` & Parenthetical Option References

- **Status:** `done` — integrated into `scratch/live-fixes-cycle` at `f4613b0` (2026-11-30 [re-review 4](../reviews/live-fixes-2026-12-phase-1-re-review-4.md) of `0a91cfb` returned `PASS WITH ACCEPTED FINDINGS`, closing `BLOCK-12`; `BLOCK-1`–`BLOCK-11` and `FIX-1` previously closed; non-blocking `NOTE-5` reconciled below)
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

## Fix note — phase-1 review findings (`BLOCK-1`–`BLOCK-5`, `FIX-1`)

**2026-11-29 · Gate 1 `go, approve D1` · branch `scratch/lf01-parser-robustness` ·
review target [`live-fixes-2026-12-phase-1.md`](../reviews/live-fixes-2026-12-phase-1.md).**
`NOTE-1` is outside the requested ID list and remains non-blocking; no review
record was edited.

**Failing first on the unfixed reviewed candidate `2407dfb`** (core `parseQuestion`
and the real exported `helper.parseAll`, exact review vectors):

| Finding | Observed before the fix |
|---|---|
| `BLOCK-1` | Manual helper Q11-D = `I and II 1. A 2. C 3. C 4. A 5. B 6. B 7. D 8. D 9. C 10. D 11. A`. |
| `BLOCK-2` | `a:"Vitamin"`, `b:"Rich in B. vitamins (see D.) C. other"`, `c:""`, `d:"none"`, flags `["option C missing"]`. |
| `BLOCK-3` | P1/P2 `a:"one (see"`, `b:"two c. three"`, `c:")"`, `d:"four"`; P3 the same with `b:"two C. three"`; P4 question `"The best alternative (see"` and `c:") is"`. |
| `BLOCK-4` | S1 `sectionInstruction:"II. LAW AND ORDER"` and the II. entry missing from `constantText`; S2 `sectionInstruction:"CIVIC EDUCATION TERMS\nI. HIV/AIDS"` and the caption missing from `constantText`; S3 `sectionInstruction` held the intro plus `I. HIV/AIDS`. |
| `BLOCK-5` | Real Add page served `src/parser/core.js?v=2.5.12` with the stale `ocr_helper.js?v=2.4.14`; replaying `e7fe12b:ocr_helper.js` (`e5ba62b4…`) under that URL disabled Load. |
| `FIX-1` | Exactly the three production rows (`deployed/admin_questions.php`, `ocr_helper.js`, `src/parser/core.js`) mismatched their line/byte/SHA-256 values; the other 17 matched. |

**Implementation (canonical core; no new modules).** `withoutManualFooter` now
drops a compact trailing answer-key run (`keyRunLine`, pairs only) so the manual
chunk never carries the footer (`BLOCK-1`). `dropReferenceLabels` compares
letters case-insensitively and `parentheticalReference` accepts one folded OCR
wrap between the reference word and its label, and the inline fallback now
applies the same filter, so `(see C.)` stays inside its option/stem on P1–P4
(`BLOCK-3`). `bestOptionCandidate` prefers a complete increasing A–D chain when
one exists, so the real `C.` line beats the mid-line `C.` in `Vitamin C.`, while
incomplete or out-of-order sets keep the historical first-match rule (`BLOCK-2`).
`splitRegions` keeps a governed list body across a blank line whose next content
is still an enumerator, keeps a caption owned by an active stimulus intro, and
`headRegionGroups` treats a leading stimulus intro plus its governed list as
passage text rather than heading/instruction regions (`BLOCK-4`). Core is
`2.5.13`; the helper pin is `2.5.13` and the admin page loads
`src/parser/core.js?v=2.5.13` then `ocr_helper.js?v=2.4.15` (`BLOCK-5`).

**Owner decision applied.** `D1` corrected the existing `tests/unit.js`
assertions that froze the `BLOCK-2` defect (`Vitamin C.` A–D and the related
`Rich in B. vitamins` vector, whose stale `option D missing` flag also went
away); both are inside the owner-superseded B2 set. No other existing assertion
changed; every other new case is additive.

**Files (from package base `e7fe12b`).**

| File | Result |
|---|---|
| `src/parser/core.js` | 2,552 L / 97,682 B, `9bf1434acb0a62cf9a56412523b9088c3cfc7777d82c77179a9192deb9b8fb13`, version `2.5.13`, `+114/−13` (not live-origin; no cap) |
| `ocr_helper.js` | 131 L / 5,221 B, `325c114e62db73a2ef8035271bc5316868617b8b390ed7944b73add70e92d19b`, pin `2.5.13`, `+1/−1`; live-origin `+55/−47` |
| `deployed/admin_questions.php` | 1,057 L / 62,985 B, `1d91be682cd62dfa92dfa6296907eea81399a4bc22a4d1daf248960ffa3c739f`, `?v=2.5.13` / `?v=2.4.15`, `+2/−2`; live-origin `+99/−88` (cap 100, no exception) |
| `src/bookmarklet.js` | regenerated artifact, 1 L / 184,375 B, `bcae1d7a16a2288afeb6d0c01704536064b9234dcb428ee1760cc2c93154a19e` (excluded) |
| `tests/unit.js` | 219 checks; BLOCK-1–BLOCK-4 regressions added, two frozen B2 assertions corrected under `D1` |
| `tests/ocr-helper.js` | 51 vectors; real `helper.parseAll` regressions for BLOCK-1–BLOCK-4 |
| `docs/DEPLOYMENT.md` | three manifest rows and every load-order/token reference reconciled (`FIX-1`) |

**Evidence.** Node v24.22.1: 87 runner, 219 unit, 51 helper, 10 underline, 7
preview, 26 math-tool, 69 render-markup, 10 single-source, 7 bank hashes,
`build.js --check` current, rebuilt body `node --check` OK and one line. PHP
8.3.32 (static build): 33 renderer, 8 store, 14 ordering (0 fail), 7/7
`php -l` on `deployed/*.php`. Manifest: 20/20 rows match, zero mismatches.

Real surface (disposable SQLite staging, `tools/start-phone-staging.sh`, real
Chromium through the chat's preview origin):

- Manual Load of the unchanged civic file walked Q1–11: every stem and A–D
  correct, Q11-D `I and II`, hand-entered Constant Text sentinel unchanged, no
  radio ticked. `BLOCK-1` closes.
- Manual Load vectors: `BLOCK-2` `Vitamin C.` / `Rich in B. vitamins (see D.)` /
  `other` / `none` (only the short-stem advisory); P1/P2/P3/P4 exact with no
  flags; S1 keeps `I. HIV/AIDS\n\nII. LAW AND ORDER` and the heading-only
  `sectionInstruction`; S2 keeps `CIVIC EDUCATION TERMS` in `constantText`;
  S3 starts at the intro and gets the list with no `sectionInstruction`; Q7-D
  `Fair play` and Q11-D `I and II` throughout.
- Real generated `src/bookmarklet.js` Load: the same B2/P1/P3/P4 values, civic
  Q11-D `I and II`, and the exact 11-entry key (`1 A, 2 C, 3 C, 4 A, 5 B, 6 B,
  7 D, 8 D, 9 C, 10 D, 11 A`).
- `BLOCK-5`: the page requested only `src/parser/core.js?v=2.5.13` then
  `ocr_helper.js?v=2.4.15`; a route that served the old `e7fe12b` helper bytes
  at `?v=2.4.14` was never requested, core version equals the helper pin, and
  the fresh Load mounted and filled with no `#ocr_error`.

**Open items.** Independent re-review of the frozen matrix is required before
LF01 is review-settled or merge-ready. No deployment, live write, real-branch
edit, or cycle-line merge was performed. Commit and push targeted only
`scratch/lf01-parser-robustness` on the explicit owner request.

## Fix note 2 — phase-1 re-review findings (`BLOCK-6`, `BLOCK-7`, `BLOCK-8`)

**2026-11-29 · Gate 1 `go` with no owner decisions · branch
`scratch/lf01-parser-robustness` · target `df72a07` (reviewed `6d60700` plus its
published review record) · review
[`live-fixes-2026-12-phase-1-re-review.md`](../reviews/live-fixes-2026-12-phase-1-re-review.md).**
`NOTE-2` is outside the requested ID list and remains non-blocking; no review
record was edited, and no existing test, assertion, fixture or expected output
was changed (every new case is additive).

**Failing first on `df72a07`** through the real production paths
(`core.splitQuestions` + `core.parseQuestion` for the manual adapter,
`core.parsePaste` for the bookmarklet):

| Finding | Observed before the fix |
|---|---|
| `BLOCK-6` | Manual Q19 D = `The sum:` at EOF and before the exact Q20; the wrapped `3 a + 2 b = 7` line was dropped. `parsePaste` kept the full D, which is why only the manual surface regressed. |
| `BLOCK-7` | L1 B=`two (see`, C=`) c. three`; L2 B=`two (see`, C=`) C. three`; L3 Question=`Pick the correct answer (see`, A=`) here a. one`; flags `[]`. |
| `BLOCK-8` | The inserted `OBJECTIVE QUESTIONS` was appended to all four `constantText` values, the region list stayed one heading covering Q1–11, and `sectionInstruction` stayed the original two-line heading. |

Unit 222 FAIL / helper exits on the first assertion at `BLOCK-6` on that
unfixed code (quoted values as above); runner 87 PASS, so the frozen fixtures
were already green.

**Implementation (canonical core; no new modules).** `keyRunLine` now accepts a
line only when the characters left after removing number/letter pairs are
separators alone, so a wrapped expression line can no longer be mistaken for a
compact answer key (`BLOCK-6`). `parentheticalReference` locates the label
letter case-insensitively in the original raw span, so a lowercase `(see c.)` or
`(see a.)` is recognised as a reference and dropped only when a real label for
that letter exists (`BLOCK-7`). `splitRegions` tracks whether a governed list
entry has been owned by the active stimulus body and stops treating a following
heading as a stimulus caption once the list has started, so an after-list
`OBJECTIVE QUESTIONS` becomes the Q8–11 `sectionInstruction` region instead of
Constant Text (`BLOCK-8`).

**Frozen closure matrix.**

| ID | Criterion | Implementation | Evidence |
|---|---|---|---|
| `BLOCK-6` | Wrapped paste at EOF and before the exact Q20 keeps Q19 A–D with D=`The sum: 3 a + 2 b = 7`; single-line control; Q20 unchanged; same vectors on the bookmarklet; frozen `BLOCK-1` civic/footer controls. | `keyRunLine` separator-only remainder | `tests/unit.js` manual-path test, `tests/ocr-helper.js` real `parseAll`, real native Load/Skip, real bookmarklet Load, civic walk below |
| `BLOCK-7` | L1/L2/L3 exact fields with the other options unchanged, L2 folded wrap, flags `[]`; uppercase controls, frozen P1–P4 and D-91 baseline green. | `parentheticalReference` case-insensitive letter scan | `tests/unit.js` (`parsePaste`), `tests/ocr-helper.js` (`parseAll`), real native Load, real bookmarklet Load; existing P1–P4/uppercase/D-91 assertions unchanged and green |
| `BLOCK-8` | Q8–11 exact seven-entry Constant Text with neither intro nor added heading, `sectionInstruction` exactly `OBJECTIVE QUESTIONS`, heading a separate 8–11 region; Q7-D `Fair play`, Q11-D `I and II`, key unchanged, manual isolation. | `splitRegions` `listStarted` ownership state | `tests/unit.js` metadata/region/key assertions, `tests/ocr-helper.js` `parseAll`, real native queue metadata, real bookmarklet `#constant_text` and queue metadata; frozen S1–S3, uppercase II and `SECTION B` controls still green |

**Files (cumulative from package base `e7fe12b`; this session in brackets).**

| File | Result |
|---|---|
| `src/parser/core.js` | 2,572 L / 98,765 B, `667cdba7a931339bb884f779e94dfbbaadd777a3511b6ecbdc40c3b2daffac5c`, version `2.5.14`, `+134/−13` [`+25/−5`]; not live-origin, no cap |
| `ocr_helper.js` | 131 L / 5,221 B, `eda80318d8c345217a6dfaab3e5afe0e792a95a684b699b340fba12db7b55ebb`, pin `2.5.14`, `+1/−1` [`+1/−1`]; live-origin `+55/−47` unchanged |
| `deployed/admin_questions.php` | 1,057 L / 62,985 B, `91f59c2e4d9b9a089e63df883ef4dd9b20f43bce0288c87af0713bb30afe0745`, `?v=2.5.14` / `?v=2.4.16`, `+2/−2` [`+2/−2`]; live-origin `+99/−88` unchanged (cap 100, no exception) |
| `src/bookmarklet.js` | regenerated artifact, 1 L / 184,604 B, `1ccc4a42aed84662679f0bb63dbb7ab73581b20543d42e0fd2b4bfdf2bec1945` (excluded) |
| `tests/unit.js` | 222 checks, `+61/−0` this session (additive) |
| `tests/ocr-helper.js` | 54 vectors, `+59/−0` this session (additive) |
| `docs/DEPLOYMENT.md` | 20/20 manifest rows plus load-order, token and stop text reconciled |

**Evidence.** Node v24.22.1: 87 runner, 222 unit, 54 helper, 10 underline, 7
preview, 26 math-tool, 69 render-markup, 10 single-source, 7 bank hashes,
`build.js --check` current, rebuilt body `node --check` OK and one line. PHP
8.3.32 (static CLI with `pdo_sqlite`): 33 renderer, 8 store, 14 ordering
(0 fail), 7/7 `php -l` on `deployed/*.php`. Manifest recheck: 20 rows, 0
mismatches. `git diff --check` exit 0.

Real surface (disposable SQLite staging on PHP 8.3.32, real Chromium through
this chat's preview origin, served `src/parser/core.js?v=2.5.14` then
`ocr_helper.js?v=2.4.16`, core reported `2.5.14`):

- Native Load, `BLOCK-6`: Q19 D=`The sum: 3 a + 2 b = 7` at EOF and in the
  Q19/Q20 paste; Skip gave Q20 `first/second/third/fourth`; the single-line D
  control matched. A hand-typed `SENTINEL` Constant Text stayed untouched.
- Native Load, `BLOCK-7`: L1 and L2 gave `Pick the correct answer` with
  `one` / `two (see c.)` / `three` / `four`; L3 gave
  `Pick the correct answer (see a.) here` with `one/two/three/four`.
- Native Load, `BLOCK-8`: the one-line insertion produced 11 items; Q8–11 each
  carried exactly the seven-entry list and `sectionInstruction`
  `OBJECTIVE QUESTIONS`; Q7-D `Fair play`, Q11-D `I and II`, Q3 body intact,
  Q5 `needsImage` with no Constant Text; the manual sentinel stayed.
- Regenerated bookmarklet (served artifact body, only `javascript:` removed):
  L1/L2/L3, `BLOCK-6` and its single-line control matched; the `BLOCK-8` civic
  insertion gave Q8 and Q11 exactly the seven-entry `#constant_text`, Q11-D
  `I and II`, and the unchanged 11-entry key; queue metadata carried
  `sectionInstruction` `OBJECTIVE QUESTIONS` for Q8–11.
- Frozen controls rechecked on those surfaces: `BLOCK-1` civic Q11-D stays
  `I and II` with the footer excluded, and no key, radio tick or Constant Text
  write appeared on the native path.

**Excluded artifacts.** `src/bookmarklet.js` is generated and reported above;
`src/bookmarklet.min.js` was not used. `archive/`, `release-workspace/`,
`deployed/sql/`, `tools/` and the fixtures are unchanged by this session.

**Open items.** Independent re-review of this frozen matrix is required before
LF01 is review-settled or merge-ready. No commit, push, merge, deployment, live
write or real-branch edit was performed. **Commit: deferred.**

## Fix note 3 — phase-1 re-review 2 findings (`BLOCK-9`, `BLOCK-10`, `BLOCK-11`)

**2026-11-30 · Gate 1 `go` with no owner decisions · branch
`scratch/lf01-parser-robustness` · target `8e34ba1` (reviewed `2b62ce9` plus its
published record) · review
[`live-fixes-2026-12-phase-1-re-review-2.md`](../reviews/live-fixes-2026-12-phase-1-re-review-2.md).**
`NOTE-1`–`NOTE-3` are outside the requested ID list and remain non-blocking; no
review record was edited, and no existing test, assertion, fixture or expected
output was changed (every new case is additive). `NOTE-4`'s stale header comment
was corrected by the required version bump and is not claimed as a fixed finding.

**Failing first on `8e34ba1`** through the real production paths
(`core.splitQuestions` + `core.parseQuestion` for the manual adapter,
`core.parsePaste` for the bookmarklet, exported `helper.parseAll`):

| Finding | Observed before the fix |
|---|---|
| `BLOCK-9` | `1. Pick the correct answer A. one B. two (see C.) c. three D. four` gave stem `Pick the correct answer`, A `one`, B `two (see`, C `) c. three`, D `four`, flags `[]` on all three paths. |
| `BLOCK-10` | The civic sample with `II. LAW\n    AND ORDER` gave Q8–11 Constant Text `…II. LAW\nIII. Political apathy…` and `sectionInstruction` `AND ORDER` on `parsePaste` and the manual queue. |
| `BLOCK-11` | The `BLOCK-8` insertion plus the S3 partial paste gave Q8–11 Constant Text ending `…VII. Fundamental human right\nOBJECTIVE QUESTIONS`, no `sectionInstruction`, and a leading `passage` region for the heading at 8–11. |

**Implementation (canonical core; no new modules).** `parseQuestion` now re-runs
the real inline label scan when a selected token is a parenthetical reference,
so the lowercase real `c.` replaces the uppercase `(see C.)` boundary and
`dropReferenceLabels` keeps the reference inside Option B (`BLOCK-9`).
`splitRegions` treats a heading-shaped line that sits between two governed list
entries as a wrapped continuation of the previous entry, so `AND ORDER` stays
in entry II (`BLOCK-10`). `headRegionGroups` ends leading caption ownership once
the leading stimulus has owned a governed list entry, and
`extractLeadingStimuli` drops a trailing heading from that body via
`trimLeadingListHeading`, so the after-list heading becomes the Q8–11
`sectionInstruction` and its own heading region (`BLOCK-11`). Core is `2.5.15`;
the helper pin is `2.5.15` and the admin page loads
`src/parser/core.js?v=2.5.15` then `ocr_helper.js?v=2.4.17`.

**Frozen closure matrix.**

| ID | Criterion | Implementation | Evidence |
|---|---|---|---|
| `BLOCK-9` | Literal paste gives B `two (see C.)`, C `three`, flags `[]` on core, helper, native Load and generated Load; the 16 real spellings × two reference cases are 32/32; typed reference preserved. | complete-set reference re-scan in `parseQuestion` | `tests/unit.js` (`splitQuestions` + `parsePaste` + 32-cell matrix), `tests/ocr-helper.js` `parseAll`, real native Load, real generated Load; existing P1–P4, L1–L3, uppercase references and D-91 unchanged and green |
| `BLOCK-10` | Q8–11 Constant Text keeps `II. LAW` **and** `AND ORDER`; no `AND ORDER` heading/instruction region; the original civic heading governs 8–11; unwrapped control unchanged. | between-entries continuation in `splitRegions` | `tests/unit.js` regions/constantText, `tests/ocr-helper.js` `parseAll`, real native queue metadata, real generated `#constant_text` on Q8–11 |
| `BLOCK-11` | Leading S3 paste plus the heading: seven list lines only, no intro or trailing heading, `sectionInstruction` `OBJECTIVE QUESTIONS`, heading its own 8–11 region; S3 without the heading unchanged. | leading `listStarted` ownership, trailing-heading trim | `tests/unit.js` regions/constantText/key, `tests/ocr-helper.js` `parseAll`, real native queue metadata, all four generated `#constant_text` fields |

**Files (cumulative from package base `e7fe12b`; this session in brackets).**

| File | Result |
|---|---|
| `src/parser/core.js` | 2,622 L / 101,341 B, `3a86b50ec087be7bcf670024bbda6733d482b34c1a3357e81cde52962f306845`, version `2.5.15`, `+189/−18` [`+60/−10`]; not live-origin, no cap |
| `ocr_helper.js` | 131 L / 5,221 B, `ee9fa687f90257c3c294837360cc77851624dbca3d90eb6cb2bf2d4cf10a5492`, pin `2.5.15`, `+1/−1`; live-origin `+55/−47` unchanged |
| `deployed/admin_questions.php` | 1,057 L / 62,985 B, `9d462245fad56753b41a924579c79678ccfb4cbd132aaf8f4475275183ef7321`, `?v=2.5.15` / `?v=2.4.17`, `+2/−2`; live-origin `+99/−88` unchanged (cap 100, no exception) |
| `src/bookmarklet.js` | regenerated artifact, 1 L / 186,088 B, `9443f7375d6336b697f76f65e52f4d151d1b7ba5447ba82454cfb02095e7f0ed` (excluded) |
| `tests/unit.js` | 225 checks, `+74/−0` this session (additive) |
| `tests/ocr-helper.js` | 57 vectors, `+42/−0` this session (additive) |
| `docs/DEPLOYMENT.md` | 20/20 manifest rows plus load-order, token and stop text reconciled |

**Evidence.** Node v24.22.1: 87 runner, 225 unit, 57 helper, 10 underline, 7
preview, 26 math-tool, 69 render-markup, 10 single-source, 7 bank hashes,
`build.js --check` current, rebuilt body `node --check` OK and one line. PHP
8.3.32 (static CLI with `pdo_sqlite`): 33 renderer, 8 store, 14 ordering
(0 fail), 7/7 `php -l` on `deployed/*.php`. Manifest recheck: 20 rows, 0
mismatches. `git diff --check` exit 0.

Real surface (disposable SQLite staging on PHP 8.3.32, real Chromium through this
chat's preview origin, served `src/parser/core.js?v=2.5.15` then
`ocr_helper.js?v=2.4.17`, core reported `2.5.15`):

- Native Load, `BLOCK-9`: `Pick the correct answer` / `one` / `two (see C.)` /
  `three` / `four`, no error banner.
- Native Load, `BLOCK-10`: 11 queued items; after seven Skips Q8 showed its stem
  and A–D, and the queue carried Q8–11 Constant Text with
  `II. LAW\nAND ORDER` and `sectionInstruction`
  `WASSCE CIVIC EDUCATION 2070\nOBJECTIVE QUESTIONS`.
- Native Load, `BLOCK-11`: four queued items from Q8; Q8 stem and A–D correct,
  queue Constant Text exactly the seven list lines with `sectionInstruction`
  `OBJECTIVE QUESTIONS`. The hand-typed `SENTINEL` Constant Text stayed
  untouched in all three Loads.
- Regenerated bookmarklet (served artifact body, only `javascript:` removed):
  `BLOCK-9` gave B `two (see C.)` / C `three` / D `four`; `BLOCK-10` and
  `BLOCK-11` each had all four walk positions Q8–11 with the exact expected
  Constant Text in the visible `#constant_text` field, and the unchanged
  11-entry key (`1 A … 11 A`). Controls on the same surface: S3 without the
  added heading kept the list with no `sectionInstruction`; unwrapped
  `II. LAW AND ORDER` kept one entry and the original heading (checked through
  queue metadata; the displayed field showed Q1 because that paste starts at
  Q1).

**Excluded artifacts.** `src/bookmarklet.js` is generated and reported above;
`src/bookmarklet.min.js` was not used. `archive/`, `release-workspace/`,
`deployed/sql/`, `tools/` and the fixtures are unchanged by this session.

**Open items.** Independent re-review of this frozen matrix is required before
LF01 is review-settled or merge-ready. No deployment, live write, real-branch
edit or cycle-line merge was performed. **Commit:** the package-branch commit and
push were performed on the owner's explicit request and target only
`scratch/lf01-parser-robustness`.

## Fix note 4 — phase-1 re-review 3 finding (`BLOCK-12`)

**2026-11-30 · Gate 1 `go` with no owner decisions · branch
`scratch/lf01-parser-robustness` · target `8589a74` (reviewed `7c0db3e` plus its
published record) · review
[`live-fixes-2026-12-phase-1-re-review-3.md`](../reviews/live-fixes-2026-12-phase-1-re-review-3.md).**
That re-review closed `BLOCK-9`–`BLOCK-11` and opened `BLOCK-12`. `NOTE-1`–`NOTE-3`
are outside the requested ID list and remain non-blocking; no review record was
edited, and no existing test, assertion, fixture or expected output was changed
(every new case is additive).

**Failing first on `7c0db3e`** through the real production paths (`helper.parseAll`
= `splitQuestions` + `parseQuestion` + leading stimuli, and `core.parsePaste`) on
the S3 partial paste with only `VII. Fundamental human right` changed to
`VII. FUNDAMENTAL HUMAN RIGHT`:

| Vector | Observed before the fix |
|---|---|
| Leading uppercase VII, no added heading | Q8–11 Constant Text ended at `VI. Responsible parenting`; `sectionInstruction` was `VII. FUNDAMENTAL HUMAN RIGHT` and a `heading` region of that value spanned 8–11. |
| Same, with `OBJECTIVE QUESTIONS` inserted below the entry | Constant Text still ended at VI; `sectionInstruction` and the 8–11 heading region were both `VII. FUNDAMENTAL HUMAN RIGHT\nOBJECTIVE QUESTIONS`. |

Both layouts reproduced on the manual queue and `parsePaste`; the source-case VII
controls passed. Regions on the failing vector put the uppercase entry in the
leading `heading` region while `trimLeadingListHeading` removed it from the body.

**Implementation (canonical core; no new modules).** Both leading-path consumers
now treat a governed enumerator as list body:

- `headRegionGroups`: a heading-shaped group whose leading line(s) are still
  governed list entries keeps those lines as a leading `passage`; only the
  remainder becomes the `heading` region.
- `trimLeadingListHeading`: the trailing-heading trim stops at a governed entry,
  so `VII. …` stays in the stimulus body while a following `OBJECTIVE QUESTIONS`
  still leaves as the covered questions' section heading.

Core is `2.5.16`; the helper pin is `2.5.16`, and the admin page loads
`src/parser/core.js?v=2.5.16` then `ocr_helper.js?v=2.4.18`.

**Frozen closure matrix.**

| ID | Criterion | Implementation | Evidence |
|---|---|---|---|
| `BLOCK-12` (vector 1) | Exactly Q8–11 with all 20 source Question/A–D values, flags `[]`, original key, all seven list lines including the typed uppercase VII, no intro; no `sectionInstruction` and no heading/instruction region. | leading `listStarted` split in `headRegionGroups`, governed-entry stop in `trimLeadingListHeading` | `tests/unit.js`, `tests/ocr-helper.js` `parseAll`, real native Load/Skip queue, all four generated `#constant_text` fields |
| `BLOCK-12` (vector 2) | Same body; `sectionInstruction` exactly `OBJECTIVE QUESTIONS` and that text alone a `heading` region spanning 8–11. | same two functions | same four paths, including both queues |
| Controls | Plain S3, mixed-case VII + heading, full uppercase VII with and without the heading, and the frozen `BLOCK-10` wrapped-II vector stay green; manual Constant Text, key and radios stay isolated. | unchanged paths | unit/helper assertions, real native and generated Loads, `SENTINEL` Constant Text |

**Files (cumulative from package base `e7fe12b`; this session in brackets).**

| File | Result |
|---|---|
| `src/parser/core.js` | 2,637 L / 102,091 B, `bb7e2770329527923f9ef52f14c3bd926b31e1acd5fe7c833a4ba10f205522da`, version `2.5.16`, `+204/−18` [`+23/−8` per `NOTE-5`]; not live-origin, no cap |
| `ocr_helper.js` | 131 L / 5,221 B, `59137b6d845c5ced3f090a83a23c689e4758cef40b738ce3ec82f8bb2eb943a3`, pin `2.5.16`, `+1/−1`; live-origin `+55/−47` unchanged |
| `deployed/admin_questions.php` | 1,057 L / 62,985 B, `919aca46d95efeed7e2109a3d5540e39c123f4588f82f9dbe27032c5acf61134`, `?v=2.5.16` / `?v=2.4.18`, `+2/−2`; live-origin `+99/−88` unchanged (cap 100, no exception) |
| `src/bookmarklet.js` | regenerated artifact, 1 L / 186,445 B, `5497e370ec56f0d129318b8b7910b92cdb7a52e18dffdb7e4e5516585a07746e` (excluded) |
| `tests/unit.js` | 226 checks, additive (new `BLOCK-12` case plus its controls) |
| `tests/ocr-helper.js` | 58 vectors, additive (new `BLOCK-12` `parseAll` case) |
| `docs/DEPLOYMENT.md` | 20/20 manifest rows plus load-order, token and stop text reconciled |

**Evidence.** Node v24.22.1: 87 runner, 226 unit, 58 helper, 10 underline, 7
preview, 26 math-tool, 69 render-markup, 10 single-source, 7 bank hashes,
`build.js --check` current, rebuilt body `node --check` OK and one line. PHP
8.3.32 (static CLI with `pdo_sqlite`): 33 renderer, 8 store, 14 ordering (0
fail), 7/7 `php -l` on `deployed/*.php`. Manifest recheck: 20 rows, 0
mismatches. `git diff --check` exit 0.

Real surface (disposable SQLite staging on PHP 8.3.32, real Chromium through this
chat's preview origin, authenticated admin page served
`src/parser/core.js?v=2.5.16` then `ocr_helper.js?v=2.4.18`, core reported
`2.5.16`; the browser fetched and hashed the served `core.js`, `ocr_helper.js`
and `bookmarklet.js` to the exact Git blob hashes above):

- Native Load, vector 1: four queued items Q8–11, each with its source stem and
  A–D, Constant Text exactly the seven list lines ending
  `VII. FUNDAMENTAL HUMAN RIGHT`, flags `[]`, no `sectionInstruction`.
- Native Load, vector 2: same four items and body, `sectionInstruction` exactly
  `OBJECTIVE QUESTIONS`. The hand-typed `SENTINEL` Constant Text stayed
  untouched in both Loads, and the native key/radios stayed clear.
- Regenerated bookmarklet (repo/served artifact body, only `javascript:`
  removed): all four `#constant_text` fields and queue items held the seven
  lines; vector 1 had no `sectionInstruction`, vector 2 exactly
  `OBJECTIVE QUESTIONS`; key ticks were D/C/D/A and flags `[]`.
- Controls on the same surfaces: plain S3 (seven lines, no
  `sectionInstruction`), source-case VII + `OBJECTIVE QUESTIONS`
  (`OBJECTIVE QUESTIONS`), full uppercase VII (civic heading),
  full uppercase VII + heading (`OBJECTIVE QUESTIONS`), and wrapped II
  (`II. LAW\nAND ORDER` in the body, original civic heading) all pass.

**Excluded artifacts.** `src/bookmarklet.js` is generated and reported above;
`src/bookmarklet.min.js` was not used. `archive/`, `release-workspace/`,
`deployed/sql/`, `tools/` and the fixtures are unchanged by this session.

**Settlement & integration (2026-11-30).** [Re-review 4](../reviews/live-fixes-2026-12-phase-1-re-review-4.md) of `0a91cfb` returned `PASS WITH ACCEPTED FINDINGS`, closing `BLOCK-12` with no new `BLOCK` or `FIX`. Non-blocking `NOTE-5` (`git diff --numstat 8589a74 HEAD -- src/parser/core.js` round diff is `+23/−8` rather than net `+15/−0`; cumulative `+204/−18` was already accurate) is reconciled above. Fast-forward integrated onto `scratch/live-fixes-cycle` at `f4613b0`.
