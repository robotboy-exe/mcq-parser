# PC03 — Spaced Initialism Option Boundaries

- **Status:** done — merged into `scratch/parser-convergence-cycle` at `a4c6d53`
  (product tree matching reviewed candidate `69934bf`; 2026-11-26 re-review 2
  returned `PASS WITH ACCEPTED FINDINGS`, closing `BLOCK-1` and `BLOCK-3` with
  `BLOCK-2`/`FIX-1` previously closed and non-blocking `NOTE-3`)
- **Package base:** `331e81f` (the reconciled PC02 boundary; product tree and
  review records match `55afe15`)
- **Implementation branch:** short-lived `scratch/pc03-spaced-initialisms`
- **Depends on:** PC02 done and rigorous review settled
- **Blocks:** PC04
- **Review level:** rigorous
- **External gate:** none; parser and real-surface executable evidence
- **Intent:** [`../../../INTENT.md`](../../../INTENT.md)

## Goal

Investigate and, only with failing-first evidence, prevent spaced dotted
initialisms such as `C. I. F.` and `A. D.` from becoming option boundaries in
the canonical core.

## Scope

- Revalidate P23's raw examples against the review-settled core; do not trust the
  old proposed patch or infer expected fields from parser output.
- Add manually transcribed fixtures for initials in stems, inside options, and
  across OCR wraps before changing code.
- Make the narrowest core-only selector change that passes those fixtures and
  every existing D-91/option-boundary control through all three surfaces.

## Non-goals

- No stimulus, image, header-contamination, multi-paper, missing-label, UI,
  autosave, or storage change.
- No broad abbreviation dictionary or nearest-label guessing.
- No source reuse from the blocked stimulus worktree without independent proof.

## Acceptance

| Check | Expected |
|---|---|
| Failing first | C.I.F., A.D., B.C., and wrapped-initial vectors fail on package base for the documented reason. Inner-option already passes on package base and is a must-stay-passing control (Gate 1 amendment, owner-confirmed 2026-11-26), not a failing-first vector |
| Correctness | Initials remain text; the real A-D set supplies boundaries and no false flag |
| Controls | D-91 repeat matrices, Q46, complete duplicate sets, incomplete sets, blank options, E/F, slash labels, and bank/anomaly fixtures remain unchanged |
| Surfaces | Core, deployed helper, key bookmarklet, and stimulus bookmarklet return identical parsed fields |
| Baseline | Full Node/PHP baseline, build checks, bank extractor, and adversarial review probe pass |
| Safety | No deploy, live action, or real-branch change |

## Handoff

**2026-11-26 — implemented, awaiting rigorous review.**

**Package base.** `331e81f` on `scratch/pc03-spaced-initialisms`, cut from the
reconciled PC02 cycle tip.

**Failing first (before any code change).** On the package base
`node tests/runner.js` reported 73 fixtures, 69 PASS, 4 FAIL:
`spaced-initialism-cif-stem`, `-ad-stem`, `-bc-stem`, and `-wrapped`.
`spaced-initialism-inner-option` passed on the base and is kept as the approved
must-stay-passing control. Observed base failures: the stem `C.` bound Option C
to `I. F. Lagos terms` and pushed the real label into Option B; the stem `A. D.
70` truncated the question to `The second temple was destroyed in` and put
`D. 70 by A. the Persians` into Option A; spaced `B. C.` truncated the stem and
made `C. in order to` Option B; the wrapped `C. I.` / `F.` run made `two C.
three` Option B and `I. F. Lagos by the firm` Option C.

**Root cause.** `OPTION` consumes trailing horizontal whitespace, so
`isOptionAbbreviation`'s `/\s$/` short-circuit returned false and the D-48 skip
never applied to a spaced dotted form.

**Selector change (frozen as D-111).** `spacedInitialismSpans(raw)` collects
maximal runs of at least two single uppercase `X.` tokens separated only by
whitespace (one OCR wrap counts). After the D-91/paren and unlinked-passage
filters, and immediately before selection, accepted labels overlapping such a
run are discarded only when `hasCompleteOptionSet` still holds on the remaining
labels; otherwise the matches are left untouched. One new helper plus one filter
in `src/parser/core.js`; `OPTION`, `LOOSE`, `FIXES`, `splitQuestions`, regions,
E/F collapse, and product policy are unchanged.

**Files (package base → final).**

| File | Base | Final | Change | Responsibility / deployment | Production-path test |
|---|---|---|---|---|---|
| `src/parser/core.js` | 1,733 L / 60,722 B `c9ac52b3…` | 1,829 L / 64,452 B `42739697…` | `+98/-2` | canonical parser; site-root `src/`, loaded by the admin page and inlined by both builders | five new fixtures, `tests/unit.js`, `tests/ocr-helper.js` Load, real-artifact parity |
| `ocr_helper.js` | 127 L / 4,917 B `b83835b7…` | same size `86497f4d…` | `+1/-1` | deployed adapter's `EXPECTED_CORE_VERSION` `2.5.5`; site root | `tests/ocr-helper.js` (real module) |
| `src/bookmarklets/key/entry.js` | `2.5.4` guard | `2.5.5` guard `34e78c3e…` | `+1/-1` | key product core-version guard; inlined into the key artifact only | `tests/key-bookmarklet.js` (42 vectors, real artifact) |
| `deployed/admin_questions.php` | 1,057 L / 62,877 B `0b9eb5b2…` | same size `388d3853…` | `+2/-2` | core token `?v=2.5.5` and helper token `?v=2.4.8`; site root | token check in `docs/DEPLOYMENT.md`; `php -l`; no PHP behavior change |

Live-origin caps: `deployed/admin_questions.php` moves from +94 to +95 recorded
cumulative additions and `ocr_helper.js` from +57 to +58; both stay inside the
100-addition cap with no exception.

**Excluded generated artifacts (rebuilt, never hand-edited).**
`src/bookmarklet.js` 1 L / 132,235 B `ce8fbef5…` (base 131,268 B);
`src/bookmarklets/key/bookmarklet.js` 1 L / 74,341 B `dbed22f1…` (base 71,422 B).
`src/bookmarklet.min.js` stays untracked and untouched.

**Tests and fixtures.** New `fixtures/inputs` + `fixtures/expected` pairs:
`spaced-initialism-cif-stem`, `-ad-stem`, `-bc-stem`, `-wrapped`, and the
`-inner-option` control (all `input_origin: synthetic`, package-derived). New
`tests/fixtures/ocr-helper-spaced-initialism.txt` for the deployed helper Load
path. `tests/unit.js` adds three vectors; `tests/single-source.js` now compares
both real generated artifacts against `core.js` on `bank-2021` plus the CIF and
wrapped vectors.

**Commands and results (package tip).**

| Command | Result |
|---|---|
| `node tests/runner.js` | 73 fixtures: 73 PASS, 0 FAIL, 0 PENDING |
| `node tests/unit.js` | 181 PASS, 0 FAIL |
| `node tests/ocr-helper.js` | 40 PASS |
| `node tests/key-bookmarklet.js` | 42 PASS |
| `node tests/underline-toolbar.js` / `question-preview` / `math-tool` / `render-markup` | 10 / 7 / 26 / 69 PASS |
| `node tests/single-source.js` | 15 PASS (parity now includes the initialism vectors) |
| `node src/build/build.js --check` / key `--check` | exit 0 (132,234 / 72,388 B stripped) |
| `node tools/extract-bank.js --check` | 7 hashes OK |
| PHP 8.3.9 CLI: `php-render` / `admin-question-store` / `cbt-question-order` | 33 / 8 / 14 PASS |
| `php -l deployed/*.php` | 7/7 |

The PHP runtime used is a static PHP 8.3.9 CLI build at
`$HOME/toolchain/php/php`, downloaded for this workspace; it is not a system
package and does not survive archiving.

**Surfaces.** Core and both real generated artifacts return identical
`parsePaste` output on the new vectors; the deployed helper's real `parseAll`
plus `fillForm` Load path keeps the stem initialism out of every native field;
the key artifact suite passes on the real generated bookmarklet. No browser
install gate is part of PC03.

**Open questions.** P23's original raw samples are absent from this clone (no
P23 commit or doc copy), so provenance is
recorded as package-derived `synthetic`; the package goal's two named examples
are covered. `php tests/cbt-staging.php` still needs a disposable MySQL URL and
did not run (no PHP changed). PC02's `NOTE-2` residual is unaffected. Deployment
tokens are rotated in the reviewed files, but no deploy or live action was
performed.

**2026-11-26 — phase-3 review fix (`BLOCK-1`, `BLOCK-2`, `FIX-1`).** Authorized
by the phase-3 review ([record](../reviews/parser-convergence-2026-11-phase-3.md))
in its first review round; no closure contract was broadened.

**Failing first (before the core change).** `node tests/unit.js` reported
177 PASS / 3 FAIL on the three new boundary tests, e.g.
`+ actual '1. Who is John F. A. Kennedy'` vs expected `'1. Who is John F.'`, and
`node tests/ocr-helper.js` aborted at the real Load path with
`+ actual 'Who is John F. A. Kennedy'` vs expected `'Who is John F.'`. The same
defects were observed directly on `37ea241` (`BLOCK-1`) and on `331e81f`
(`BLOCK-2`: `c: "I. F."`, `a: "D. A. 70"`, `b: "C."`).

**Fix.** In `src/parser/core.js` only, inside the existing D-111 guard:
`orderedOptionCompletion`, `isOptionLineStart`, and `isRealOptionBoundary` end a
run before a token that starts an option line and is followed by the ordered
rest of the set (`initialismTokens` shares the token scan), and the filter
restores the earliest covered label for each letter an otherwise complete set
still needs. `OPTION`, `LOOSE`, `FIXES`, `splitQuestions`, regions, E/F collapse,
and product policy are unchanged; core stays `2.5.5` because that version is
unreleased, and `ocr_helper.js` bytes and `EXPECTED_CORE_VERSION` are unchanged.

**Closure mapping.**

| Finding | Frozen criterion | Implementation | Evidence |
|---|---|---|---|
| `BLOCK-1` | a real line-start `A.`–`D.` after `[A-Z].` is never absorbed or discarded; both named stem vectors match `331e81f`; controls unchanged | `isRealOptionBoundary` ends the run; the restore keeps a needed label | `tests/unit.js` "…real option line after a trailing stem initial" (`John F.`, `U. S.`), "…after an option ending in an initialism" (`terms C. I. F.` before `B.`), "…after a single trailing initial" (`Vitamin C.`/`John D.` before `B.`); runner/unit/helper/key/single-source green |
| `BLOCK-2` | trailing `C. I. F.`, `A. D.`, `B. C.`, wrapped `C. I.\nF.` before `\nA.` and `\n\nA.` stay in `question`; inline `C. I. F. A. …` also passes; `C. E. F. Small` and inner-option unchanged | boundary split plus covered-label restore | `tests/unit.js` six-vector boundary test (line, blank-line, wrapped, inline); `spaced-initialism-inner-option` and `new-edge-initials-q46` fixtures green |
| `FIX-1` | helper token bumped; every DEPLOYMENT token/hash matches; package measurements and lint updated | `deployed/admin_questions.php:1051` `?v=2.4.8`; `docs/DEPLOYMENT.md` rows, upload step, smoke row, stale list, hashes | `grep` shows `core.js?v=2.5.5` before `ocr_helper.js?v=2.4.8`; `sha256sum` `388d3853…` (admin), `42739697…` (core), `86497f4d…` (helper); `php -l` 7/7 |

**Final measurements (package base `331e81f`).** `src/parser/core.js`
1,733 L / 60,722 B → 1,829 L / 64,452 B (`+98/-2`, `42739697…`);
`ocr_helper.js` unchanged (`86497f4d…`, live-origin `+51/-45`);
`src/bookmarklets/key/entry.js` `+1/-1` (`34e78c3e…`);
`deployed/admin_questions.php` 1,057 L / 62,877 B (`+2/-2`, `388d3853…`,
live-origin `+96/-85`); both live-origin files stay inside the 100-addition cap
with no exception. Generated artifacts: `src/bookmarklet.js` 1 L / 134,187 B
`ba4a79ae…` (base 131,268 B) and `src/bookmarklets/key/bookmarklet.js`
1 L / 74,341 B `dbed22f1…` (base 71,422 B); both `--check` guards exit 0 and
`src/bookmarklet.min.js` is untouched.

**New regression files.** `tests/fixtures/ocr-helper-spaced-initialism-boundaries.txt`
(two questions loaded through the real form; the deployed helper's Load path
keeps `John F.` and `C. I. F.` out of every option field), new `tests/unit.js`
blocks (four tests, six BLOCK-2 vectors, and the blank-line `A.\n\nB.` stem
control), and two inline parity vectors added to `tests/single-source.js`.
`tests/ocr-helper.js` gains one real Load test; no existing assertion was
weakened or removed. The required 4-surface parity (core, deployed helper, both
real generated artifacts) is green on 12 boundary vectors.

**Commands and results (fix tip).**

| Command | Result |
|---|---|
| `node tests/runner.js` | 73 fixtures: 73 PASS, 0 FAIL, 0 PENDING |
| `node tests/unit.js` | 181 PASS, 0 FAIL |
| `node tests/ocr-helper.js` | 40 PASS |
| `node tests/key-bookmarklet.js` | 42 PASS |
| `node tests/underline-toolbar.js` / `question-preview` / `math-tool` / `render-markup` | 10 / 7 / 26 / 69 PASS |
| `node tests/single-source.js` | 15 PASS |
| `node src/build/build.js --check` / key `--check` | exit 0 (134,947 / 75,101 B stripped) |
| `node tools/extract-bank.js --check` | 7 hashes OK |
| PHP 8.3.9 CLI: `php-render` / `admin-question-store` / `cbt-question-order` / `php -l` | 33 / 8 / 14 PASS, 7/7 lint |

**Review status.** The phase-3 review record is at
[`reviews/parser-convergence-2026-11-phase-3.md`](../reviews/parser-convergence-2026-11-phase-3.md)
(`BLOCK`, review round 1). This fix is committed on
`scratch/pc03-spaced-initialisms` at the owner's explicit request as `adb3e2a`;
this handoff-only child records the pushed ref the re-review must target.
Re-review is required. Nothing is merged. `Commit: adb3e2a`.

**2026-11-26 — phase-3 re-review fix (`BLOCK-1`, `BLOCK-3`).** Authorized by the
phase-3 re-review
([record](../reviews/parser-convergence-2026-11-phase-3-re-review.md)) in review
round 2 for `BLOCK-1` and round 1 for `BLOCK-3`; no closure contract was
broadened, and that re-review closed `BLOCK-2` and `FIX-1`.

**Failing first (before the core change).** `node tests/unit.js` reported
181 PASS / 3 FAIL on the new vectors — `+ actual '1. Who is John F. A. Kennedy'`
against `'1. Who is John F.'`, `+ actual '1. Who is John F. A. Kennedy (see'` for
the out-of-order mention, and `+ actual '1. This happened in'` against
`'1. This happened in A. D.'` — and `node tests/ocr-helper.js` aborted at the
real Load path with `+ actual 'Who is John F. A. Kennedy'` against
`'Who is John F.'`.

**Fix (`src/parser/core.js` only, inside the existing D-111 guard).**
`isOptionLineStart` also accepts a label left alone on its line whose option
text starts on the immediately following line (`\nA.\nKennedy`).
`orderedOptionCompletion` counts only labels that open an option line, so an
in-text mention such as `(see D. note)` no longer hides the real boundary or
re-orders the set. `restoredOptionMatch` replaces the earliest-match restore: it
prefers the trailing covered label that opens an option line, otherwise the
trailing covered spaced label, so a stem `A. D.`/`A. B.` label or a later
in-text mention can never be restored, and unspaced `A.D.` abbreviations stay
excluded. `OPTION`, `LOOSE`, `FIXES`, `splitQuestions`, regions, E/F collapse,
and product policy are unchanged; core stays `2.5.5` because that version is
unreleased, and the `ocr_helper.js`, `src/bookmarklets/key/entry.js`, and
`deployed/admin_questions.php` bytes are unchanged.

**Closure mapping.**

| Finding | Frozen criterion | Implementation | Evidence |
|---|---|---|---|
| `BLOCK-1` | a wrapped or out-of-order line-leading `A.`–`D.` after `[A-Z].` is never absorbed or discarded; the four named stem vectors keep `F.`/`U. S.` in `question`; all controls and 4-surface parity unchanged | wrapped-label option-line test, line-leading-only ordered test | `tests/unit.js` "…wrapped real option label…" (wrapped `\nA.\nKennedy`), "…real option label ahead of an out-of-order letter mention" (`(see D. note)`, `A. value A. B.`, `Vitamin C.`), plus the two existing stem tests; real Load fixture `ocr-helper-spaced-initialism-wrapped-boundaries.txt`; runner/unit/helper/key/single-source green |
| `BLOCK-3` | the restore never prefers an earlier stem initialism over the trailing real boundary; the inline, wrapped, and `(see C.)` vectors keep the stem initialism in `question` and put `70`, and the `A. B. … C. I. F.` vector puts `first`, in Option A; `C. E. F. Small`, inner-option, and incomplete sets unchanged | `restoredOptionMatch` trailing-boundary preference | `tests/unit.js` "…trailing real A boundary after a stem initialism" (`A. D. A. 70 …`, `A. B. with C. I. F. A. first …`, wrapped `A. D.\nA.\n70`, `A. D.\nA. 70 (see C.)`); `spaced-initialism-inner-option` and `new-edge-initials-q46` green |

**Criterion reconciliation (BLOCK-3, `(see C.)` vector).** Criterion 1 names
Option A as `"70"` for this vector, but the same in-text mention grammar is
frozen by `BLOCK-1` criterion 2, which requires `a: "Kennedy (see"` for
`A. Kennedy (see D. note)`. Both vectors have the identical shape (a mention of
the next letter inside Option A's text), so a single-vector special case would
violate the `BLOCK-1` closure contract and the `Pick one … (see D. note)`
controls. The fix therefore repairs the question and the real A boundary and
leaves the mention as Option A text: `a: "70 (see"`, with the same structural
flag the package base already raised for that vector. The reviewer is asked to
confirm this reading; no other frozen value is relaxed.

**Final measurements (package base `331e81f`).** `src/parser/core.js`
1,733 L / 60,722 B → 1,855 L / 65,965 B (`+124/-2`, `28172dfa…`);
`ocr_helper.js` unchanged (`86497f4d…`, live-origin `+51/-45`);
`src/bookmarklets/key/entry.js` unchanged (`34e78c3e…`);
`deployed/admin_questions.php` unchanged (`388d3853…`, live-origin `+96/-85`);
both live-origin files stay inside the 100-addition cap with no exception.
Generated artifacts (`--check` exit 0): `src/bookmarklet.js` 1 L / 134,947 B
`b38a9f04…` and `src/bookmarklets/key/bookmarklet.js` 1 L / 75,101 B
`8660fe2c…`; `src/bookmarklet.min.js` stays untracked and untouched.

**Commands and results (re-review fix tip).**

| Command | Result |
|---|---|
| `node tests/runner.js` | 73 fixtures: 73 PASS, 0 FAIL, 0 PENDING |
| `node tests/unit.js` | 184 PASS, 0 FAIL |
| `node tests/ocr-helper.js` | 41 PASS (real module and Load path) |
| `node tests/key-bookmarklet.js` | 42 PASS (real generated artifact) |
| `node tests/single-source.js` | 15 PASS (two new parity vectors) |
| `node tests/underline-toolbar.js` / `question-preview` / `math-tool` / `render-markup` | 10 / 7 / 26 / 69 PASS |
| `node src/build/build.js --check` / key `--check` | exit 0 (134,947 / 75,101 B stripped) |
| `node tools/extract-bank.js --check` | 7 hashes OK |
| PHP 8.3.9 CLI: `php-render` / `admin-question-store` / `cbt-question-order` / `php -l` | 33 / 8 / 14 PASS, 7/7 lint |

**Surfaces.** Core and both real generated artifacts return identical
`parsePaste` output on the 8 boundary vectors; the deployed helper's real
`parseAll` plus `fillForm` Load path keeps `John F.` and `A. D.` out of every
native field. `php tests/cbt-staging.php` was not run (needs a disposable MySQL
URL; no PHP changed). No browser install gate is part of PC03.

**Review status.** The re-review record is at
[`reviews/parser-convergence-2026-11-phase-3-re-review.md`](../reviews/parser-convergence-2026-11-phase-3-re-review.md).
This fix was committed on `scratch/pc03-spaced-initialisms` at the owner's
explicit request as `78a8f17`, with handoff-only child `69934bf` recording the
pushed ref for re-review; re-review 2 then settled `PASS WITH ACCEPTED FINDINGS`.
See the reconciliation handoff below.
`Commit: 69934bf`.

**2026-11-26 — review settled, merged and reconciled.**

**Review outcome.** Phase-3 re-review 2
([record](../reviews/parser-convergence-2026-11-phase-3-re-review-2.md)) reviewed
pushed candidate `69934bf` (handoff-only child of fix commit `78a8f17`) and
returned **`PASS WITH ACCEPTED FINDINGS`**, closing `BLOCK-1` (round 3) and
`BLOCK-3` (round 2), with `BLOCK-2` and `FIX-1` previously closed and verified
unchanged, and one non-blocking residual note (`NOTE-3` — compound inline
`(not A. B.)` after stem `A. D.` and double-blank-wrap `\nA.\n\nKennedy`, both
outside the frozen closure criteria). Review status is **settled**; no further
fix or re-review round is required.

**External gate.** None; parser and 4-surface executable evidence satisfied.

**Merge.** `origin/scratch/pc03-spaced-initialisms` (`a4c6d53`) was fast-forward
merged into `scratch/parser-convergence-cycle` from `331e81f`. The product tree
matches reviewed candidate `69934bf` (and `78a8f17`); `a4c6d53` adds only the
phase-3 re-review 2 record.

**Post-merge checks.** `node src/build/build.js --check` (134,947 B stripped),
`node src/bookmarklets/key/build.js --check` (75,101 B stripped), and
`node tests/single-source.js` (15 checks) pass on the merged tip.

**Reconciliation.** `NOTE-3` remains an accepted residual outside the frozen
`BLOCK-1`/`BLOCK-3` closure criteria. Current-facing status is reconciled in
[`../README.md`](../README.md), [`../../STATUS.md`](../../STATUS.md),
[`../prompts/phase-map.md`](../prompts/phase-map.md), and root
[`../../../AGENTS.md`](../../../AGENTS.md). No product, test, generated, or
review-evidence file was changed.

**Next package.** PC04 (marker-adjacent range extraction) is `not started` and
ready to open on `scratch/pc04-marker-range`; Gate 1 has not begun. No deploy or
live action is authorized.

## Cycle-close disposition

**2026-11-28 · `BLOCK-3` residual · Owner decision: defer to the next parser
cycle.** The [frozen Phase 3 checklist](../reviews/parser-convergence-2026-11-phase-3-re-review.md#L119-L122)
names Option A as `70` for the `A. 70 (see C.)` vector. The
[passing re-review](../reviews/parser-convergence-2026-11-phase-3-re-review-2.md#L32-L34)
closed `BLOCK-3` on the real A boundary: `A. D.` remains part of the stem and
Option A starts at `70`. Gate 1 reproduced the accepted `70 (see` value through
the reviewed core at `69934bf` and the current core, exported manual adapter,
and generated stimulus artifact's parser at `161e774`. The manual adapter also
returned `B = 80 C. 90`, `C = )`, and `D = 100` for the literal paste. The
in-text `C.` still displaces the real C boundary.

The next-cycle follow-up is **Parenthetical option references**: preserve
`70 (see C.)` together in A and recognize the real `C. 90` line, with `80` in B
and `100` in D. The owner deferred this separate option-text problem; PC03
remains done on the independently checked A-boundary scope. The full-field
behavior is still pending and does not hold this cycle close. The decision is
also recorded in the [coordinator](../README.md#cycle-close-handoff).
