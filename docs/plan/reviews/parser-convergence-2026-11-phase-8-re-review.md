# Parser Convergence 2026-11 — Phase 8 re-review

**2026-11-28 · OpenCode · `PASS WITH ACCEPTED FINDINGS`.** `BLOCK-45` is
closed in round 2. No new `BLOCK` or `FIX`; `NOTE-10` remains non-blocking.

## Target and scope

- Reviewed [PC08](../parser-convergence/pc-08-key-comparator-retirement.md),
  marked implementation done with review pending, in its initially clean
  dedicated worktree. `git rev-parse HEAD HEAD^{tree}` identified
  `3db358d62b1f8e1ffcf20b37ab88939d25caee22` (tree
  `eec6df67005ebc360bef198285361ecd91483094`). `git ls-remote --exit-code origin`
  for both scratch heads matched the local upstreams: the fix is published on
  `scratch/pc08-key-comparator-retirement`; `scratch/parser-convergence-cycle`
  remains at `ee3aafa09d2377f620053f39e16e42b241f5c566`.
- `git merge-base HEAD origin/scratch/parser-convergence-cycle` independently
  gives `ee3aafa`. `git log` and the parents establish the sequence:
  `ee3aafa` (published cycle review) → `4b2ad53` (retirement) → `af585c7`
  (Phase 8 review) → `3db358d` (fix). The original Phase 8 record is identical
  to the one published at `af585c7`. Pre-existing ignored `.playwright-mcp/`
  output was left outside the review evidence.
- Owner scope: PC08 `:16–27`, `INTENT.md:39–55`, and D-113's PC08 follow-up in
  `docs/DECISIONS.md:1964–1967`. The frozen contract is the [original
  review](parser-convergence-2026-11-phase-8.md) `:53–68`, restated at PC08
  `:84–92`. The owner’s prior selection is recorded in the handoff; it is not
  new device evidence.

## BLOCK-45 — Closed

PC08 `:18–20` requires “remove the comparator and its active build, test and
documentation references, keeping the chosen bookmarklet byte-for-byte
intact.” The supported precondition is a reader using the current landing page
and spec at the published PC08 tree. Closure covers the named active product
descriptions, relative links, and byte/rollback boundary.

| Frozen criterion | Independent evidence |
|---|---|
| Landing page: Architecture | **Pass.** `git diff --exit-code ee3aafa 4b2ad53 -- README.md` reproduced no change; `git show 4b2ad53:README.md` says “legacy bookmarklet is evidence, not a production deliverable” at `:10`. On `3db358d`, `README.md:6–14` explicitly names `ocr_helper.js` as the deployed manual helper and `src/bookmarklet.js` as the one supported stimulus-first bookmarklet sharing `src/parser/core.js`. The comparator is retired with a pinned Git rollback. |
| Landing page: Project layout | **Pass.** `4b2ad53:README.md:54` says “legacy generated bookmarklet artifact.” `3db358d:README.md:52–61` identifies the shared core, stimulus modules, UI, builder, and the “only supported generated bookmarklet (stimulus-first)”. The paths resolve in the candidate tree. |
| Landing page: Status and links | **Pass.** `4b2ad53:README.md:113,120,123` says “three separate products”, “the key bookmarklet keeps one shared in-flight”, and “`BLOCK-2` and `FIX-3` remain open.” [PC01 re-review 2](parser-convergence-2026-11-phase-1-re-review-2.md) `:20,28–29` had already closed both. `3db358d:README.md:115–134` identifies the two products and the PC08 gate, without the stale PC01 claims. Resolved all four Status links at the candidate using `git cat-file` / `git show`: `docs/STATUS.md`, `docs/plan/README.md`, `docs/plan/parser-convergence/pc-08-key-comparator-retirement.md`, and `docs/plan/reviews/parser-convergence-2026-11-phase-8.md`. |
| Spec: Scope, flags and Auto-Save | **Pass.** `af585c7:docs/SPEC.md:35–37,619,687` calls the bookmarklet sections “historical evidence”, assigns the rows to the “legacy bookmarklet”, and labels Auto-Save “Legacy bookmarklet only.” `3db358d:docs/SPEC.md:3–11,27–43` names the two products and separates key, Auto-Save, image plan, and comprehension/cloze from manual Load. `:623–628` assigns the numbering-gap/E/F rows and stimulus-specific checks to the supported stimulus, and `:694–703` scopes Auto-Save to `src/bookmarklet.js`. `:743–774` spells out the automatic blockers separately from the advisories. The old active labels are absent from the corrected pages. |
| Zero runtime diff, retirement and rollback | **Pass.** `git diff --exit-code 4b2ad53 HEAD -- src ocr_helper.js deployed tests fixtures tools docs/DEPLOYMENT.md archive` returned 0. `git ls-tree -r --name-only HEAD -- src/bookmarklets/key tests/key-bookmarklet.js` returned no paths. `git show ee3aafa:src/bookmarklets/key/bookmarklet.js` gives the independently measured hash below. |

### Adversarial probes and scenario matrix

The key risk is a reader taking the retired build for the installable one, or
applying the manual helper's advisory rule to the Auto-Save Start gate. The
documentation probe followed the Status links (including the relative PC08 and
review links from `docs/STATUS.md`, the coordinator and the active map) in the
exact Git tree. It resolved the rollback pins from `README.md`, `docs/SPEC.md`
and `docs/BUILD.md:61–68` using `git show`, even though the checkout has no
comparator path. The old descriptions were the negative controls. The
production-path probe used the real exported manual adapter and real generated
stimulus code in `tests/ui-harness.js`, with the DOM/POST boundary mocked.

| Action | Current/idle | Mid-operation | After refusal or stale state |
|---|---|---|---|
| Find the current product, check gate, recover retired URL | **Executed:** Status and gate links opened as Git blobs; current layout names an existing builder and stimulus artifact. The rollback digest matches via the pinned object, not a working-tree file. | **Unreachable:** reading docs and resolving local Git objects do not enter a save flight. | **Executed:** repeated the scan on unfixed `4b2ad53`/`af585c7` and got the old wording; resolving the current-tree comparator fails and the documented Git rollback succeeds. |
| Interpret a source flag, then try Auto-Save Start | **Executed:** Q7/Q8 with a leading balance caption containing `[missing text]`, four distinct choices and a matching B/C answer key. Manual `parseAll` returned both items with the advisory; the real manual Load suite confirms that the native form fills and leaves Constant Text untouched. The built stimulus loaded the matching `ansKeyBatch` and disabled Start with `Question 7 contains a [missing] marker`; invoking the handler left `i=0`, with zero intercepted POSTs. | **Unreachable on this probe:** Start is refused before flight. Held-POST behavior is outside the docs fix. | **Executed:** same-page reinjection with the valid blocked batch retained the refusal. Re-paste with `100 units` in place of the marker created a fresh batch, cleared the flags and removed that blocker; no POST was issued. |

Runtime evidence from the [original Phase 8 review](parser-convergence-2026-11-phase-8.md)
`:85–90,168–208` covers the real staged asset/Load, old valid queue/key carryover,
held retry, and native PRG on the byte-identical product path. Those HTTP and
browser scenarios were not rerun here. Device installation, live tests,
changes to the save contract, and rewriting dated history are outside closure.

### NOTE-10 — Workflow wording is still pre-publication (non-blocking)

`docs/plan/README.md:678` requires “current-facing docs match implemented
behavior.” The original `4b2ad53` publication and `af585c7` review are now
described accurately, but the coordinator `:84–86,442,521,545–557`, phase map
`:18,25–27` and `docs/STATUS.md:15–21` still refer to an uncommitted fix. That is
the same publication-status issue as `NOTE-10`, not a product description or
readiness blocker: the handoff names the branch and GitHub confirms the exact
pushed fix. Refresh that wording at the next authorized handoff.

## Package acceptance and provenance

| PC08 acceptance (`:56–63`) | Result |
|---|---|
| Comparator and executable references removed | **Pass.** The deletion inventory is below. A tracked `git grep -I -l -F` excluding Markdown and `archive/` searched `bookmarklets/key`, `bookmarklets\key`, `experiments/key-bookmarklet`, `experiments\key-bookmarklet`, `key-bookmarklet.js`, `KEY_BUILD`, `KEY_OUT`, `__ocrKey`, and `OCR Tool (Key)`. At `ee3aafa` it found the key `bookmarklet.js`, key `entry.js`, `tests/key-bookmarklet.js`, and `tests/single-source.js`; at `3db358d` it returned 1 (no matches). See the build and PHP wiring below for retained product paths. |
| Supported bytes unchanged | **Pass.** `git show ee3aafa:src/bookmarklet.js \| cmp - src/bookmarklet.js` matched. `git diff --exit-code ee3aafa HEAD -- src ocr_helper.js deployed fixtures tools docs/DEPLOYMENT.md archive ':(exclude)src/bookmarklets/key'` returned 0. Recomputed all 20 manifest line counts, byte counts, and SHA-256 digests; each matches the working tree and the `ee3aafa`, `4b2ad53`, and `3db358d` blobs. |
| Real stimulus build and Load | **Pass.** `node src/build/build.js --check` reports a current 181,587-byte URL (181,588 B with terminating LF). Test of raw bytes gives one LF, no CR, no `%HH`; the stripped body passes `node --check -`. Both added Load groups pass in `tests/unit.js`; `tests/ui-harness.js:10,427–432` executes the exact generated file for `built: true`. |
| Node baseline | **Pass**, Node 26.13.0: `node tests/runner.js` 86 (0 fail/pending/orphan); `unit.js` 214; `ocr-helper.js` 46; `single-source.js` 10; `underline-toolbar.js` 10; `question-preview.js` 7; `math-tool.js` 26; `render-markup.js` 69. `node tools/extract-bank.js --check` verified all 7 hashes (2021–2026 and pre-2026). |
| PHP baseline | **Pass**, both PHP 8.3.32 (`$HOME/tmp/php83-review/php`) and 8.5.12: `tests/php-render.php` 33, `tests/admin-question-store.php` 8, `tests/cbt-question-order.php` 14, and `php -l` on `deployed/*.php` 7/7. The suites require the deployed modules; staged `cbt-staging.php` 7/7 is the earlier exact-runtime evidence in the original review, not a new HTTP run. |
| Rollback and diff boundary | **Pass.** Git rollback SHA-256 and stripped syntax checked; one LF and no CR or `%HH`. The existing clean `ee3aafa` control worktree passed `node src/bookmarklets/key/build.js --check` and `node tests/single-source.js` (15). `git diff --check ee3aafa HEAD` and `git diff --check af585c7 HEAD` returned 0. The remote scratch cycle line was still at the measured base. |

**Manifest enumeration:** `deployed/{admin_questions,admin_question_store,cbt,cbt_question_order,subject_display,answer_details,render}.php`,
`ocr_helper.js`, `src/{parser/core.js,underline-toolbar.js,question-preview.js,question-preview.css,math-tool.js,math-tool.css,owner-tool/render.js}`,
and `deployed/sql/{01-constant-text.sql,02-constant-text-rollback.sql,03-english-lexis-structure.sql,04-english-lexis-structure-rollback.sql,README.md}`.

**Single-source mapping:** the 15 base check results and 10 candidate results
match for the definition scan, core export identities, named facade additions,
no facade parser, autosave module policy boundary, and the five stimulus checks
(inlined modules, one line/syntax/current core, percent-escape guard, parser
parity, builder `--check`). The five dropped checks are their key counterparts:
inlined core, one line/syntax/current core, percent-escape guard, parser parity,
and builder `--check`. The separate 46-check key suite is retired; no claim is
made that its whole inventory was ported.

**Four added Load cases:** `tests/unit.js:2524–2545,3935–3951` invokes real
Load handlers with no POSTs. `fixtures/`, `tests/fixtures/`, and the harness are
byte-identical to the base. The expectations match the reviewed literals:

| Case | Source and observed expectation |
|---|---|
| V10 | PC07 `:24` and `ee3aafa:tests/key-bookmarklet.js:1088`: “25 in the table is the cash deposit.” Q19 stem and D are `Which statement is correct?` / `four`, with no flags. Image block and `needsImage` both `[20,21,22]`. |
| V11 | PC07 `:25` and `ee3aafa:tests/key-bookmarklet.js:1089`: “25 in the same section.” Same Q19 fields/flags; block and `needsImage` both `[20,21,22,25]`. |
| `BLOCK-40` | `fixtures/{inputs,expected}/wrapped-option-d-repeat.{txt,json}` (`input_origin: doc`, cycle re-review 1 `:136` onward): `Which word order is correct?` / `Ninety`, `Eighty`, `Seventy`, `The notation D ) stays in Option D`; no flags. |
| `BLOCK-42` | `fixtures/{inputs,expected}/wrapped-option-c-mention.{txt,json}` (`input_origin: doc`, cycle re-review 2 `:64` onward): `What was agreed in A. D.` / `Ninety`, `Eighty`, `Seventy (see D. note)`, `Sixty`; no flags. |

## Externalize-first and excluded evidence

`git diff --numstat --no-renames ee3aafa HEAD` and independent LF/byte counts
from `git show <ref>:<path>` found this entire readable production/tool delta:

| Path | Base LF / bytes → final | +/− | Responsibility, deployment and evidence |
|---|---:|---:|---|
| `src/bookmarklets/key/boot.js` | 12 / 589 → absent | 0/12 | Former panel handoff, comparator bundle only; original staged rollback Load, and base build check. |
| `src/bookmarklets/key/build.js` | 54 / 1,790 → absent | 0/54 | Former assembler, repo-only; base builder `--check` executed. |
| `src/bookmarklets/key/entry.js` | 613 / 25,500 → absent | 0/613 | Former comparator UI, queue and save entry, comparator bundle only; original staged Load and retired suite evidence. |

Test delta from that base is `tests/key-bookmarklet.js` 1165/55591 → absent
(0/1165), `tests/single-source.js` 243/12211 → 228/11418 (55/70), and
`tests/unit.js` 4030/183950 → 4072/186221 (42/0). The six files changed by the
fix itself are `README.md`, `docs/{SPEC,STATUS}.md`, `docs/plan/README.md`, the
PC08 handoff and the active phase map; all are Markdown. There are no new
production modules, entry-point additions, or live-origin exceptions to approve.

**Retained path:** `src/build/build.js:223–262` (276 LF / 8,377 B) reads the
same core (2451/92511), autosave policy (603/25760), in-memory image plan
(394/14990), save flight (424/19200), and UI (1372/58294) in order. The Node
facade (7/363) is not inlined. `deployed/admin_questions.php:1050–1051`
(1057/62879) loads `src/parser/core.js?v=2.5.11` once before
`ocr_helper.js?v=2.4.14` (131/5221); the helper's guard expects `2.5.11`.
Retained bytes and the direct test paths above preserve the storage shapes,
manual native form path, CSRF, four-option rule, PRG and success flash.
`git diff --no-index --numstat` for the archived live admin and CBT
`2026-10-31.php` snapshots, detail `2026-11-02.php`, and
`archive/live-sources/ocr_helper{,-2026-11-01,_deployed}.js` gave respectively
96/85, 78/37, 21/3, and helper comparisons 55/45, 55/47, 55/45. All remain
within the 100-addition cap; PC08 adds zero to each.

**Excluded artifacts:**

- Removed generated `src/bookmarklets/key/bookmarklet.js`: 1 LF / 97,964 B →
  absent (0/1), rollback SHA-256
  `669607bfc0b011c096d9b07207572e5e9f14764f184a48476b3427c0194caf36`.
- Retained generated `src/bookmarklet.js`: 1 LF / 181,588 B (0/0), SHA-256
  `b1ac149c70f380baca55bdd0eeeaad7afae9e20b26ac8836375274202e81fd3f`.
  The untracked local minified path was not used.
- `archive/` (live-origin snapshots, migration docs and supplied SQL), root
  PHP snapshots (`admin_questions.php`, `cbt.php`, `cbt_practice.php`,
  `answer_details.php`), and root SQL evidence (`exam_category.sql`,
  `questions.sql`, `questions1.sql`, `subjects.sql`): no diff from `ee3aafa`.

## Handoff

**Review status:** complete; `BLOCK-45` closed. **Commit readiness:** the
candidate is already pushed; this review record is ready for separate owner
authorization to publish. After publication, PC08 is ready for separately
authorized integration into `scratch/parser-convergence-cycle`. Only this
record was written in the re-review. **Commit: deferred.**

NEXT COMMAND: Commit and push only docs/plan/reviews/parser-convergence-2026-11-phase-8-re-review.md on scratch/pc08-key-comparator-retirement at 3db358d.
