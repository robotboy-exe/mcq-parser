# LF02 BLOCK-11 — Gate 1 plan

**2026-12-01 · Gate 1 (implementer) · `scratch/lf02-constant-text-and-helper` · product
`d5a72b2` · checkout `affde69`.** This is a proposal for the design review; it changes
no code, tests, or package status.

## Checkout, authority, and frozen contract

- **Checkout:** branch `scratch/lf02-constant-text-and-helper`, `HEAD`
  `affde696bc62ae9a2c6c6d56153781c196a0f3c9`, which the remote advertises at the same
  commit. The product under review is `d5a72b281d8e879d2c8e34fa0cf2c1003eebe5a3`;
  `git ls-remote` agrees, the working tree is clean, and `git diff d5a72b2..HEAD`
  contains only the published re-review 4 (`f5ece40`) and this prompt (`affde69`).
  Both are docs-only. The branch is a `scratch/*` line, not a protected real branch.
- **Finding:** `BLOCK-11`, stable ID, **first review round**
  ([re-review 4](../reviews/live-fixes-2026-12-phase-2-re-review-4.md#L26-L56)). The
  record's recommended next action is a fix session on the frozen contract, so fix
  authority exists and does not broaden that contract.
- **Frozen closure contract (verbatim intent):** under the exact paste in the review,
  `core.parsePaste` returns one comprehension context targeting `[11,12]` with text
  exactly `the body starts lowercase.`; both linked items, both actual
  `#constant_text` textareas and both `FormData` values after visible Load/Skip on the
  deployed helper and the regenerated bookmarklet contain that same value. The heading
  and rubric are absent; stems `First linked question?`/`Second linked question?`,
  options `One/Two/Three/Four`, common `contextRef`, positions `'1'`/`'2'`, and empty
  flags/warnings are retained. Additive failing-first evidence on `d5a72b2`; re-run the
  four isolation controls, the `BLOCK-10` wrapped and unwrapped cases, and the exact
  `BLOCK-9` case, with zero question POSTs. **Non-goals:** arbitrary heading
  recognition, unrelated section splitting, cloze/table recognition, key or save
  policy, rewriting persisted batches.
- The earlier `go` for `BLOCK-10` does **not** carry over; this is a new finding.

## How the prose start is decided today

The comprehension path is `parsePaste` (`src/parser/core.js:2609`) →
`OCRComprehension.detect` → `scanContexts` (`:2121`), which treats everything between
the `PASSAGE` heading and the first `N.` as body, runs `paragraphs`, then
`stripPassageIntro` (`:2010`). `stripPassageIntro` walks leading lines and stops at the
first line that is not a divider, not a heading, and not a rubric:

- `isPassageHeadingLine` (`:1976`) matches `SECTION|PART|PAPER <label>` and returns true
  when the remainder is empty, begins with `: . - – —`, has no lowercase (all-caps), or
  — only with `allowTitleGuess` — starts uppercase with no `. ! ?`.
- `passageIntroEnd` (`:1986`) recognizes a rubric/intro line and (up to three more
  lines) folds its continuation.
- The after-rubric guard (`:2018-2026`) currently reads:

```js
if (afterRubric && !isPassageHeadingLine(lines[start], false)
    && /^[a-z]/.test(lines[start + 1] || '') && passageIntroEnd(lines, start + 1) < 0) break;
```

`afterRubric` is set when a rubric ending in `. ! ? :` was consumed. The guard means: "a
title-shaped line followed by a lowercase, non-rubric line is probably an OCR-wrapped
sentence, so keep it." That was added for `BLOCK-10`, and it is exactly the condition
that now keeps a genuine heading for `BLOCK-11`.

### Reproduced traces (actual `stripPassageIntro` inputs)

`BLOCK-10` (heading **before** the rubric; `i` is trimmed line index):

```text
0  SECTION A: Comprehension            heading, afterRubric=false  -> drop, start=1
1  Read the passage below ...           rubric, passageIntroEnd=2   -> afterRubric=true, start=2
2  Section A English classes were moved heading (title guess)       -> guard: next line lowercase -> keep, break
3  to the other halls after the storm.  not a heading               -> body
```

`BLOCK-11` (heading **after** the rubric):

```text
0  Read the passage below ...           rubric, passageIntroEnd=1   -> afterRubric=true, start=1
1  SECTION A Comprehension              heading (title guess)       -> guard: next line lowercase -> keep, break  (leak)
2  the body starts lowercase.           not a heading               -> body
```

Observed on `d5a72b2` through the real core and helper:

| Paste | Context text today | Required |
|---|---|---|
| `BLOCK-10` wrapped | `Section A English classes were moved\nto the other halls after the storm.` | unchanged |
| `BLOCK-10` earlier wrap | `Section A English\nclasses were moved to the other halls after the storm.` | unchanged (the first proposed rule loses it) |
| `BLOCK-10` unwrapped | `Section A English classes were moved to the other halls after the storm.` | unchanged |
| `BLOCK-11` exact | `SECTION A Comprehension\nthe body starts lowercase.` | `the body starts lowercase.` |
| `BLOCK-9` exact | `The body only line.` | unchanged |

## The exact cases side by side

```text
BLOCK-10 original (RETAIN)             BLOCK-10 earlier wrap (RETAIN)          BLOCK-11 (DROP heading)
PASSAGE I                              PASSAGE I                               PASSAGE I
[SECTION A: Comprehension]             [SECTION A: Comprehension optional]     Read the passage below ... 11 and 12.
Read the passage below ... 11 and 12.  Read the passage below ... 11 and 12.   SECTION A Comprehension
Section A English classes were moved   Section A English                       the body starts lowercase.
to the other halls after the storm.    classes were moved to the other halls after the storm.
```

- **`BLOCK-10` original:** the title-shaped line is `Section A English classes were
  moved`; it is followed by `to the other halls after the storm.` The two lines complete
  **one** sentence; the remainder after `Section A` is a clause (`English classes were
  moved`).
- **`BLOCK-10` earlier wrap:** the title-shaped line is `Section A English`; it is
  followed by `classes were moved to the other halls after the storm.` The remainder is
  just `English`. This must be retained **with or without** the `SECTION A: Comprehension`
  heading above the rubric.
- **`BLOCK-11`:** the title-shaped line is `SECTION A Comprehension`; it is followed by
  `the body starts lowercase.` The remainder after `SECTION A` is exactly the
  section-role word `Comprehension`, and the next line is an independent sentence.
- **`BLOCK-11` sentence start (review revision 3):** the same line can begin a sentence,
  `Section A Comprehension scores rose` / `after the new reading programme.`, or
  `Section A Comprehension-based classes began` / `on Monday.` The remainder is not
  exactly `Comprehension`, so these must be retained as prose.

A lowercase next line is present in all cases, so the line break and the continuation's
case cannot separate them. The plan uses **positive evidence of a section-role title**:
only when the **entire trimmed remainder equals `Comprehension`** does
`isPassageComprehensionTitle` identify the line as the real section heading. A prefix
match is not enough: `/^comprehension\b/i` would also match `Comprehension scores rose`
and silently truncate that sentence. Every other title-shaped guess — `English`, `English
classes were moved`, `Comprehension scores rose` — is ambiguous, so the existing
continuation fallback is kept and the line stays prose. A preceding heading is
corroborating, not required; its absence is not grounds to delete prose. Casing is not
the deciding signal.

Residual limitation (accepted as out-of-scope by the review): titled sections that do
not use a `Comprehension` remainder (`Section A Reading Skills`, `SECTION A Grammar`, a
sentence-case `Section A Reading comprehension`) are still kept as prose in these
layouts. That is "arbitrary heading recognition", an explicit non-goal.

## Minimal fix vs focused redesign — recommendation

**Minimal fix (recommended, revised).** Keep the change local to the comprehension
after-rubric branch. Replace the current blanket keep with positive section-role
evidence: an ambiguous title-guess line (one that only `allowTitleGuess` makes a
heading) is kept as prose unless its **entire trimmed remainder equals `Comprehension`**;
the lowercase non-rubric continuation still governs. Approximate change (not applied):

```js
function isPassageComprehensionTitle(rest) {
  return /^comprehension$/i.test(String(rest == null ? '' : rest).trim());
}
...
if (afterRubric && !isPassageHeadingLine(lines[start], false)) {
  const m = String(lines[start]).match(PASSAGE_SECTION_LINE);
  const rest = m ? String(m[1] || '').trim() : '';
  if (!isPassageComprehensionTitle(rest)
      && /^[a-z]/.test(lines[start + 1] || '') && passageIntroEnd(lines, start + 1) < 0) break;
}
```

The `$` anchor is required, not cosmetic: `/^comprehension\b/i` matches the prefix
`Comprehension scores rose` and loses that sentence's first line. Whole-remainder
equality drops the exact BLOCK-11 heading while preserving sentence starts.

This touches only the after-rubric branch. Before-rubric headings, explicit
punctuation, bare and all-caps headings, `BLOCK-7` prose, and every cloze path are
untouched. It implements the review's suggested "positive evidence of a section-role
title" and keeps the continuation fallback for ambiguous guesses; it drops the earlier
`sawHeading`/title-phrase draft, which failed the heading-absent earlier wrap.

**Focused redesign (not recommended this round).** Replace the two call sites with a
shared classifier that returns `heading | rubric | title | prose` and have both
`passageIntroEnd` and `stripPassageIntro` consume it. That is cleaner long-term but
changes more parser surface (including rubric continuation) and raises regression risk
for the frozen `BLOCK-7`/`BLOCK-9` controls and cloze recognition, which the contract
forbids broadening. Recommend the minimal revision; the evidence it uses is the
**whole-remainder section-role match plus the continuation fallback**, not casing or a
prior heading.

**Isolated validation (temp copy, no repo edit).** I applied the whole-remainder rule
to a copy of the current core and ran the vectors through real `parsePaste`. All 17
validated vectors pass: `BLOCK-11` exact and its four isolation controls, `BLOCK-9`
exact, `BLOCK-7` prose, `BLOCK-10` wrapped + unwrapped, **the earlier wrap with and
without the pre-rubric heading** (`Section A English` / `classes were moved …`), bare
heading + wrapped rubric + `Use` prose, the composed mixed-case title + wrapped rubric +
`BLOCK-7` prose, **`Comprehension scores rose` / `after the new reading programme.` with
and without the earlier colon heading**, **`Comprehension-based classes began` / `on
Monday.`**, and a title-before-rubric control. `Section A Comprehension` (title case)
still drops. I also ran the unanchored prefix variant on the first new control and it
reproduced the loss (`after the new reading programme.`), confirming the `$` anchor is
required. The accepted residuals above leak; they are not closure criteria. The
reviewer's accepted residual ambiguity — `Section A Comprehension` / `scores rose …` can
read as a standalone heading — is treated as a heading and is out of scope.

## Closure matrix mapped to the real parser and both Load/Skip paths

| Frozen criterion | Production path | Evidence to supply |
|---|---|---|
| One comprehension context `[11,12]`, text `the body starts lowercase.` | `parsePaste` → `scanContexts` → `stripPassageIntro` → `context.text` (`core.js:2158-2159`) | Additive core assertion in `tests/unit.js`; exact string equality |
| Both linked items carry the same `constantText`, shared `contextRef`, positions `'1'`/`'2'`, empty flags/warnings | `linkComprehension` (`core.js:2510-2546`, assignment `:2542`) | Same core assertion; fail first on `d5a72b2` |
| Deployed helper real Load/Skip fills the same value | `ocr_helper.js` `parseBatch` (`:21`) → Load handler (`:214`) → `fillForm` (`:116`, `constant_text` at `:140`); Skip `ocr_skip.onclick` (`:253`) | Additive `tests/ocr-helper.js` Load/Skip assertion + Chromium staging |
| Regenerated bookmarklet real Load/Skip fills the same value | `src/ui/ui.js` Load (`:997`), `fillForm` (`:121`, `constant_text` at `:129`), Skip (`:1115`) | Regenerate `src/bookmarklet.js`; Chromium staging at 1280px and 390px |
| Named controls retained | Same core path | Re-run `BLOCK-11` isolation rows (bare `SECTION A`+lowercase; `SECTION A Comprehension`+capital body; titled heading above rubric+lowercase; colon title after rubric+lowercase; mixed title+wrapped rubric+`BLOCK-7`), `BLOCK-10` wrapped + **earlier wrap (heading-present and heading-absent)** + unwrapped, `BLOCK-9` exact, and the `BLOCK-7` prose row |
| Earlier-wrap preservation (review revisions 1–3) | Same core path | Full-body equality on the context and both items for `Section A English` / `classes were moved …`, **with and without** the `SECTION A: Comprehension` heading above the rubric, green on `d5a72b2` and on the replacement design; also in both products' Load/Skip matrix |
| Sentence-start preservation (review revision 3) | Same core path | Full-body equality for `Section A Comprehension scores rose` / `after the new reading programme.` (and the `Comprehension-based` / colon-heading variants), green on `d5a72b2`; whole-remainder predicate keeps it while the exact BLOCK-11 heading drops |
| Existing cloze/stimulus baseline retained | Unchanged `OCRCloze`, stimulus, key/save paths | Re-run `sample-cloze-mixed`, `sample-cloze-section6`, `sample-comprehension-key`, `regressed-bug-civic`, plus the existing runner/unit/helper suites |
| Zero question POSTs | Save paths untouched | Staging network observation + read-only SQLite still holds seed `101` |

No storage shape, PHP contract, field name, or save behavior changes. `constantText`
gains only correct body text (the already-authorized `D-116` behavior); no new
user-facing message or control.

## Files, counters, caps, and exclusions

Package base `521a22b`. Current product `d5a72b2`. Planned deltas are estimates from
the validated temp copy; final numbers are taken after implementation.

| Production file | Base → current (LF lines / bytes) | Planned round change | Role / deployment |
|---|---|---|---|
| `src/parser/core.js` | 2,637 / 102,091 → 2,712 / 105,975 | ≈ +8 net (≈ 2,720 / 106,315) | Passage-boundary rule in the shared pure core; site-root and inlined in the bookmarklet |
| `ocr_helper.js` | 131 / 5,221 → 287 / 10,419 | 0 net lines; pin `2.5.21` → `2.5.22` | Manual adapter; parsing stays delegated to the core |
| `deployed/admin_questions.php` | 1,057 / 62,985 → 1,057 / 62,985 | 0 net lines; tokens `2.5.21`/`2.4.23` → `2.5.22`/`2.4.24` | Site-root entry point; include order unchanged |

- **Excluded artifact:** regenerated `src/bookmarklet.js` (single line; outside the
  20-row server manifest). No new production module or include.
- **Live-origin caps unchanged:** `admin_questions.php` +11 net (cap +20),
  `cbt.php` +41 (cap +60), `answer_details.php` +18 (cap +30); `ocr_helper.js` exempt
  under D-116.
- **Docs reconciliation:** `docs/DEPLOYMENT.md`, `docs/STATUS.md`, `docs/plan/README.md`,
  `docs/plan/prompts/phase-map.md`, and the LF02 handoff, as in prior rounds.
- **Re-review required** after the fixed `BLOCK` (behavior change).

## Tests and evidence plan

- **Failing first on `d5a72b2`:** add the `BLOCK-11` core assertion and the adapter
  Load/Skip assertion, run them against the unfixed bytes, and record the exact failing
  output (expected `the body starts lowercase.`, actual
  `SECTION A Comprehension\nthe body starts lowercase.`).
- **Preservation control (review revisions 1–3):** add the earlier wrap
  (`Section A English` / `classes were moved to the other halls after the storm.`) **both
  with and without** the `SECTION A: Comprehension` heading above the rubric, and assert
  full body equality on the context and both linked items. Both are green on `d5a72b2`
  and must stay green on the replacement design; include both in both products'
  Load/Skip matrix.
- **Sentence-start preservation (review revision 3):** add the full
  `Section A Comprehension scores rose` / `after the new reading programme.` paste beside
  the exact `BLOCK-11` paste and assert full body equality on `context.text` and both
  linked items. Also cover `Section A Comprehension-based classes began` / `on Monday.`
  and the colon-heading variant. These are green on `d5a72b2` and must stay green; include
  them in both products' Load/Skip checks so a truncation in either textarea or
  `FormData.get('constant_text')` fails.
- **Isolation rows:** keep the exact `BLOCK-11` failing-first case and all four named
  isolation rows, and list them explicitly in the browser matrix (not only the core
  path): bare `SECTION A`+lowercase; `SECTION A Comprehension`+capital body; titled
  heading above rubric+lowercase; colon title after rubric+lowercase. The existing
  `BLOCK-10` unit test covers only the first two, so the plan adds the remaining rows
  rather than assuming the old test covers them. Also list the retained `BLOCK-9` exact,
  `BLOCK-10` wrapped/unwrapped, `BLOCK-7` prose, and wrapped-rubric controls explicitly
  in the browser matrix, and keep the core target and empty-warning checks.
- **Additive only:** new assertions in `tests/unit.js` and `tests/ocr-helper.js`. No
  existing assertion, fixture, or expected output changes.
- **Rebuild** `src/bookmarklet.js`; run the full baseline
  (`runner`, `unit`, `ocr-helper`, `underline-toolbar`, `question-preview`, `math-tool`,
  `single-source`, `render-markup`, `extract-bank --check`, `build.js --check`) and the
  PHP suites/lints on both PHP runtimes.
- **Frozen before/after Chromium replay:** on disposable `tools/start-phone-staging.sh` +
  Chromium, reproduce the exact leak on the `d5a72b2` deployed helper **and** its built
  bookmarklet; then verify the corrected helper and regenerated artifact. Use visible
  Load (Q11) then Skip (Q12) at 1280px and 390px. On each product and each vector compare
  the active queue item, both item `constantText` values, exact `#constant_text`,
  `FormData.get('constant_text')`, stems/options, flags, and linkage at both positions,
  with zero question POSTs. `context.text` is asserted on the real parse result
  (core/helper); the browser queue stores items and a pointer, not the context object, so
  read the two item values and the actual form payloads directly. The helper DOM harness
  runs the actual handlers and complements this browser evidence.

## Evidence environment (checked now)

- Node **v26.13.0**; PHP **8.5.12** and local PHP **8.3.32** both present.
- Chromium via `chromium-cdp`: `start opencode1` reported `CDP up on 9222`, `status`
  confirmed up, `stop opencode1` sent — the browser evidence path is provisionable.
- Current baseline green: `tests/runner.js` 87 PASS / 0 FAIL / 0 PENDING,
  `tests/unit.js` 236 PASS, `tests/ocr-helper.js` 69 PASS,
  `node src/build/build.js --check` reports the artifact matches its sources.

## Owner decisions

**D1 — Rotate parser/helper asset versions.** Implementing the fix changes
`src/parser/core.js`, so the parser version and the helper pin/tokens must move together
(`core.js` version and helper `EXPECTED_CORE_VERSION` to `2.5.22`; page tokens to
`2.5.22`/`2.4.24`). If approved, the browser and helper load the fixed parser; if
declined, the fix cannot ship consistently because the helper would reject the new core
version. **Recommend approve.**

No other beyond-closure change is planned: no new stored field, storage shape,
user-facing control/message, or public interface beyond the routine asset-version
rotation in D1. No existing test/assertion/fixture change is planned.

## Publish and code ownership

No code, tests, or package status changed. If the design review runs on another machine,
publish this file (`docs/plan/live-fixes/lf02-block-11-gate-1.md`) and run the next line
in the review chat.

```text
WAITING FOR DESIGN REVIEW. Gate 1 plan saved.
NEXT COMMAND: @docs/plan/prompts/lf02-block-11.md design-review
```
