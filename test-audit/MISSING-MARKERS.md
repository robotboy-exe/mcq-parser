# "missing" markers: audit addendum (commit `dfd6432`, branch `owner-tool-integration`)

Report only; no repository file changed. Search: every case-insensitive `missing` in `src/`, `ocr_helper.js`, `deployed/`, `tools/`, `tests/`, `fixtures/` of the snapshot (313 lines). Hits that only appear in unrelated messages (math tool, renderer, PHP upload errors, staging/extract tools, store test) are listed at the end and are not markers. `src/bookmarklet.js` is the generated one-line build that inlines `core.js`, `ui.js` and the stimulus modules; it carries the same code as the sources below and is not listed again.

Scripts used: `scripts/probe-missing.js` (synthetic probes), `scripts/mutations-missing.js` + `scripts/mutate.js` (results `mutations-missing.json`), `scripts/diffmut.js` with `MUTATIONS=scripts/mutations-missing.js`. Raw path list of expected-file hits: `missing-expected-paths.tsv`.

There are no identifiers named `missingAnswer`, `missing_option` or similar anywhere. The "missing" concept appears as the constants, flag strings, a stimulus property and warning texts below.

## 1. Markers in the parser and runtime code

| # | File:line | Name / text | What it marks | How the parser handles it |
|---|---|---|---|---|
| C1 | `src/parser/core.js:15` | `PLACEHOLDER` regex: `^\s*\(?\d{1,3}\)?\s*[.)\-:]?\s*[\[(]?\s*(missing\|not given\|not available\|n/a\|unavailable\|no answer)` | An answer-key line with no letter, e.g. `26. [Missing from source text]` | Treated as a key line: `regionLineKind` returns `'key'` (`:194`), `stimulusStructuralLine` (`:848`) and the inter-question tail scan stop at it (`:1443`), and `splitSections` counts it as key (`:1937`). `keyPairs` then yields no pair for it, so that number gets no answer. Exported (`:2898`). |
| C2 | `src/parser/core.js:22` | `MISSING_TEXT_FLAG = '[missing text] placeholder'` | Flag string for text the paster marked as missing | Pushed by C3 uses; exported (`:2903`) |
| C3 | `src/parser/core.js:23` | `MISSING_TEXT_RE = /\[[^\]]*missing[^\]]*\]/i` | Any bracket containing "missing": `[missing text]`, `[Missing from source text]`, `[Option missing]`, `[missing]` | `:1369` a ranged stimulus body made only of such lines is rejected; `:1496` such lines do not count as body after an intro; `:1641` `hasMissing` on a stimulus flags each target question (`:1650`) or the owner (`:1655`) via `flagMissing` (`:1619-1623`); `:1859-1862` any match in the question chunk or its stimuli adds C2. The text stays in the field; nothing is removed. |
| C4 | `src/parser/core.js:1637,1652` | `stim.missing` (array) | Question numbers a stimulus says it serves but which were not parsed | Filled in `collectStimulusBodies`. Not used by `ocr_helper.js`. |
| C5 | `src/parser/core.js:1845` | flag `question number missing` | A chunk with no printed number | Pushed in `parseQuestion` when `num === null`; removed by literal string in `inferMissingGapNums` (`:1887`) when a number is inferred |
| C6 | `src/parser/core.js:1846` | flag `question text missing or very short` | Stem under 10 characters | Advisory flag |
| C7 | `src/parser/core.js:1848` | flag `option A/B/C/D missing` | Empty option A–D | Advisory; removed by regex `^option [ABCD] missing$` after a comprehension re-split (`:2739`) |
| C8 | `src/parser/core.js:1907` | flag `question N missing (numbering gap)` / `questions N-M missing (numbering gap)` | A gap in printed numbering | Pushed on the question after the gap by `flagNumberingGaps` |
| C9 | `src/parser/core.js:2618` | cloze warning `… is missing the X option for gap N; read as ordinary questions.` | A cloze table row without a column | Cloze is refused and rows are read as ordinary questions (which then get C7 flags) |
| C10 | `src/parser/core.js:1777-1781` | local `missing` | Letters A–D not yet found while restoring spaced-initial labels | Internal variable, not a marker |
| C11 | `src/parser/core.js:1868,2793` | `inferMissingGapNums` | Unnumbered items between numbered ones | Assigns numbers when the run is complete; see C5 |
| C12 | `core.js:2781` (keyWarnings, no "missing" in the name) | warning `no answer-key entry for question N` | Passage targets without a key entry | Only for passage/cloze targets; an ordinary question with no key gets no warning (bank-2025 Q26: no warning, no flag) |
| U1 | `src/ui/ui.js:375-380, 665-666, 683` | `missingTextItem`, `missingTextDetail` | Stimulus bookmarklet: any queued item carrying C2 | Blocks auto-save Start: "contains a [missing] marker. Edit it and save by hand…" (uses the constant C2) |
| U2 | `src/bookmarklets/stimulus/autosave.js:435-437, 471, 553` | blocker code `missing-text` | Same gate in `autosaveBlockers` | Matches the **literal** string `'[missing text] placeholder'`, not the constant; `:471` excludes it from the generic "Check this one first" flag list |
| U3 | `autosave.js:458, 492, 530, 545` | codes `batch-missing`, `meta-missing` | Queue without batch id; subject/category/year empty | Bookmarklet save gates, not parser markers |
| U4 | `autosave.js:488` | `question-short` text "…missing or very short" | Short stem | Save gate |
| U5 | `src/bookmarklets/stimulus/image-plan.js:357-360` | `ocr_img_missing_N` element | Questions needing an image with no plan row | Image-plan UI line "needs an image; auto-save will pause here" |
| H1 | `ocr_helper.js:35` | "window.OCRParser is missing" | Core script not loaded | Helper error text. The production helper never matches any flag text: it prints all flags verbatim ("Check this one: …", `ocr_helper.js:209`) and keys the radio only from `key[q.num]`. Its own "No answer for number N in the key. Pick it yourself." (`:106`) is the only missing-answer message. |

## 2. Markers in fixture inputs

| Fixture (origin) | Line | Text | Marker? | What the parser does |
|---|---|---|---|---|
| bank-2025 (bank) | L310 | `26. [Missing from source text]` | C1 + C3 shape, inside the answer block | Line sits in `sections.answers`; `keyPairs` skips it, so Q26 has no key. No flag, no warning (C12 only covers passage targets). `bank-2025.json` provenance says the key has 39 entries; the runner asserts the 39-entry key. **Paste-side marker** (the book's key lacks 26). |
| leading-caption-missing-text (doc) | L3 | `The caption ends at [missing text].` | C3 in a leading stimulus body | Q20 and Q21 get exactly `["[missing text] placeholder"]`; the stimulus keeps the text |
| leading-passage-spaced-initials (doc) | L2 | `The cost was C. I. F. at the port. [missing text]` | C3 in a leading passage | Same; constantText of Q20/Q21 keeps `[missing text]` and both carry the flag |
| sample-cloze-section6, -tabs, -mixed (L19), -left-drift (L56), -missing-column, -mismatch, -not-cloze, -long-cell | L2 | `…the numbered gaps indicate missing words…` | No (prose, not in brackets) | Instruction line; never matches C3 (verified: no C2 flag on any cloze item) |
| sample-cloze-left-drift | L60 | `…stealing the missing goods…` | No (passage prose) | Kept in constantText, no flag |
| `tests/fixtures/*.txt` | — | none | — | — |

## 3. Where parser output carries a missing flag (all 87 fixtures + 7 test inputs)

| Flag / field | Fixtures (question numbers) |
|---|---|
| `question number missing` | anomaly-block1 (all 19), anomaly-block2 ([0]), claude-s2/s3/s4/s5 (the single item), qwen2-s4-inline-block, qwen2-s4-vertical-block, real-ec20b ([0]), region-midstream-orphan ([0]), region-orphan-number ([0]) |
| `option X missing` | anomaly-block2 (Q13 C, D; Q16 C, D), claude-s1-joseph-blank-c (Q3 C), qwen1-sample2-crk-header (Q1 B, C, D), sample-cloze-long-cell/mismatch/missing-column/not-cloze (every row, A–D), sample-comprehension-ambiguous (Q6 A–D), sample-comprehension-incomplete (Q7 A–D) |
| `question(s) N missing (numbering gap)` | anomaly-block2 (Q7: 5-6; Q12: 10-11), gap-q10-missing (Q11), sample-underline-stems (Q4) |
| `[missing text] placeholder` | leading-caption-missing-text (Q20, Q21), leading-passage-spaced-initials (Q20, Q21) |
| `question text missing or very short` | real-ec20 (22 of 23; not Q9), real-ec20b ([0], 25, 26, 27), region-lowercase-stems (1–5), region-midstream-orphan ([0]), region-orphan-number ([0], 25, 26) |
| `stimuli[].missing` non-empty | none in any fixture (always `[]`) |
| cloze "is missing the … option" warning | sample-cloze-missing-column |
| `no answer-key entry` warning | none in any fixture |

## 4. What the tests assert

### 4a. Expected files (executed by `tests/runner.js`)

Executed paths only (`questions[].flags`, `required_flags`, `forbidden_flags`, `warnings`, `stimuli[].missing`, `stimuli[].text_contains`):

- **Exact `flags` arrays that contain a missing flag** (`runner.js:424-430`, `deepEqual`, which sorts object keys but **not arrays**, so order and completeness both matter): anomaly-block1 Q[0], Q[3] (`question number missing`); claude-s1-joseph-blank-c Q3 (`option C missing`); gap-q10-missing Q11 (`question 10 missing (numbering gap)`); leading-caption-missing-text Q20, Q21 and leading-passage-spaced-initials Q20, Q21 (`[missing text] placeholder`); region-orphan-number Q[0] (`["question number missing", "question text missing or very short"]`, order fixed); sample-comprehension-ambiguous Q6 and sample-comprehension-incomplete Q7 (`["option A missing", …, "option D missing"]`, order fixed); sample-underline-stems Q4 (`question 3 missing (numbering gap)`).
- **`required_flags`** (every item must carry it): anomaly-block1 `question number missing`.
- **`forbidden_flags`** (48 entries, exact string must be absent on every item): `option A/B/C/D missing` in bank-pre-2026, claude-s1 (D), image-ref-decimal-amount, image-ref-slash-date, leading-caption-missing-text (D), new-edge-anchored-option-wrap, new-edge-dotless-c, new-edge-image-intro-marker, new-edge-initials-q46, new-edge-inter-question-diagram, new-edge-inter-question-text, new-edge-shared-stimulus, new-edge-slash-all-options, new-edge-slash-option-a, new-edge-year-abbreviation-ad, qwen2-s2-article-vs-option, region-preamble-paragraphs, spaced-initialism-ad-stem (A), spaced-initialism-bc-stem (B), stimulus-marker-placements, tandem-image-blocks, wrapped-option-c-mention, wrapped-option-d-body-mention, wrapped-option-d-repeat; `question number missing` in bank-pre-2026, image-ref-*, leading-caption-missing-text, leading-passage-spaced-initials; `question text missing or very short` in anomaly-block1, anomaly-block2, new-edge-anchored-option-wrap, new-edge-image-intro-marker, new-edge-inter-question-diagram, new-edge-inter-question-text, stimulus-marker-placements. A forbidden check on a reworded flag passes vacuously, so these only protect the current wording.
- **`stimuli[].missing: []`**: 21 assertions in 12 files (image-ref-decimal-amount, image-ref-slash-date, inline-marker-pair ×2, leading-caption-missing-text, leading-passage-spaced-initials, new-edge-anchored-option-wrap, new-edge-image-intro-marker, new-edge-inter-question-diagram, new-edge-inter-question-text, new-edge-shared-stimulus, stimulus-marker-placements ×8, tandem-image-blocks ×2). The runner reads the property `missing` (`runner.js:556-557`); an absent property fails `deepEqual([], undefined)`.
- **`warnings`**: sample-cloze-missing-column must contain the substring `is missing the D option for gap 32` (`runner.js` checkWarnings).
- **`stimuli[].text_contains`**: the `[missing text]` text must stay in the stimulus text (leading-caption-missing-text, leading-passage-spaced-initials).
- bank-2025: the 39-entry `key` (Q26 absent) is asserted.

**Not executed (prose only):** `must_not` and `notes` at the top level of the spec, and `ui_notes` (declared unasserted, `runner.js:38`): claude-s1 notes, claude-s2/s3/s4/s5 notes, claude-s5 must_not, leading-caption-missing-text must_not, new-edge-dotless-c notes, qwen1-sample2-crk-header notes (explains why its three `option missing` flags are deliberately not asserted), qwen1-sample4 / qwen2-s4-dotted-newline-b / qwen2-s4-dotted-start / sample-cloze-left-drift / sample-uppercase-paren-q51 must_not, qwen2-s5-answer-key ui_notes ("Missing numbers leave the radio untouched…"). Only the runner-executed keys above enforce anything.

### 4b. JS tests

| File:line | Assertion |
|---|---|
| `tests/ocr-helper.js:17-18` | helper `missingOptionFlags` = flags matching `/^option [A-D] missing$/` |
| `ocr-helper.js:46-53, 57, 64, 93` | those must be empty (bank-2021, spacing vectors, D-91 grammar) |
| `ocr-helper.js:173-174` | an unnumbered item includes `question number missing` and `question text missing or very short` |
| `ocr-helper.js:615, 628, 646, 1233` | the helper status HTML must not contain `/missing/` |
| `ocr-helper.js:761-782` | a leading body with `[missing text]` fills Constant Text verbatim; an in-stem `[missing text]` adds `core.MISSING_TEXT_FLAG` (constant, not literal) |
| `ocr-helper.js:872-878` | leading-caption-missing-text through the real Load: each item's flags equal `[core.MISSING_TEXT_FLAG]` exactly |
| `ocr-helper.js:979` | forbidden list includes the four `option X missing` strings |
| `tests/unit.js:69` | `parseKey('1. [missing] 2.B')` → `{2:'B'}` (this tests `keyPairs`, not `PLACEHOLDER`) |
| `unit.js:747` | lowercase (a)-(c) keeps `option A missing` |
| `unit.js:796-801` | `[missing text]` is not an image marker and stays in the stem |
| `unit.js:1046` | no `/missing/` flag on the listed items |
| `unit.js:1550-1575` | `no answer-key entry for question 32` warning |
| `unit.js:1606-1611` | cloze warning `missing the D option for gap 32` (sample-cloze-missing-column) |
| `unit.js:1827-1837` | `stimuli[0].missing` equals `[16]` (the only non-empty `missing` assertion) |
| `unit.js:2209-2218, 3637-3646, 3953-3989, 4163` | bookmarklet: an item flagged `'[missing text] placeholder'` (literal at `:2217`, `:3640`) gives blocker `missing-text`, disables Start, 0 POSTs; constantText keeps `[missing text]`; both items carry `parser.MISSING_TEXT_FLAG` |
| `unit.js:3555-3576` | `D. [Option missing]` inside a dialogue block adds `[missing text] placeholder` |
| `unit.js:2288, 2330, 2601-2609, 3002-3006, 3661` | bookmarklet blocker codes `meta-missing`, `batch-missing`, `missing-text` and their texts |
| `unit.js:3260` | `ocr_img_missing_18` text |
| `unit.js:3441` | `q19.stimuli[0].missing` equals `[]` |
| `tests/single-source.js:189` | a parity vector contains `D. [Option missing]`; only asserts core and the built bookmarklet give identical output (no expected value) |
| `tests/runner.js:43, 164-166, 556-557` | schema and check for `stimuli[].missing` |

PHP tests: none touch these markers.

### 4c. Mutation results for the markers

15 targeted mutations (`mutations-missing.json`): 11 killed, **4 survived**, and none of the 4 changes any fixture's output.

| ID | Mutation | Killed by |
|---|---|---|
| X01 | `PLACEHOLDER` never matches | **survived** |
| X02 | `MISSING_TEXT_RE` never matches | runner, unit, ocr-helper |
| X03 | `MISSING_TEXT_FLAG` reworded | runner, unit (ocr-helper uses the constant, so it passes) |
| X04 | `option X missing` reworded | runner, unit |
| X05 | `question number missing` reworded | runner, ocr-helper |
| X06 | numbering-gap flag reworded | runner only |
| X07 | `stim.missing` never filled | unit only (`unit.js:1837`) |
| X08 | stimulus `[missing text]` does not flag targets | all three |
| X09 | in-question `[missing text]` not flagged | unit, ocr-helper |
| X10 | cloze "is missing the X option" reworded | runner, unit |
| X11 | `no answer-key entry` warning removed | unit only |
| X12 | `question text missing or very short` reworded | runner, ocr-helper |
| X13 | stimulus body made only of `[missing…]` lines accepted | **survived** |
| X14 | inferred numbers keep `question number missing` | **survived** |
| X15 | comprehension re-split keeps `option X missing` | **survived** (path appears unused; see M27 in REPORT.md) |

What X01 protects, shown by probe (`scripts/probe-missing.js`, P6): a headed key whose **first** line is a placeholder.

```
2. Second question here?  A. one … D. four
ANSWERS
1. [missing]
2. B
```

- Current parser: key `{"2":"B"}`, Q2.d = `four`.
- With X01: Q2.d = `four ANSWERS 1. [missing] 2. B`, key `null`, flag `[missing text] placeholder` only.

No fixture has a placeholder as the first key line (bank-2025's is line 26 of 40), so this rule is untested. Probes P1–P3 confirmed a stem that begins `12. Missing …`, `12. No answer …` or `12. Not available …` is still read as a question (the stem check runs first).

Side observation from the probes (not a missing marker): a 2-line key block with no heading (`1. A` / `2. B`, P8) is glued into the last option D with no flag and no key. A 10-line unheaded key is read correctly. No fixture has a short unheaded key.

## 5. Does anything rely on these markers in a way a replacement parser would have to match?

Yes. A replacement parser must reproduce all of the following for the current suites to pass, and items 1–4 also for the shipped code to behave the same:

1. **Exact flag strings, character for character:** `option A missing` … `option D missing`, `question number missing`, `question text missing or very short`, `question N missing (numbering gap)` (and the plural `questions N-M missing (numbering gap)`, currently produced but asserted nowhere), `[missing text] placeholder`. Expected files hard-code them (X03–X06, X12 are all killed by the runner).
2. **Exact flag order and completeness** where `flags` is asserted as a whole array: region-orphan-number Q[0] (number flag before short-text flag), sample-comprehension-ambiguous Q6 and -incomplete Q7 (A, B, C, D order), and the single-flag arrays listed in 4a. Any extra flag on those items fails.
3. **`[missing text] placeholder` as the literal gate text** for the stimulus bookmarklet: `autosave.js:435` and `:471` match the literal string, not `MISSING_TEXT_FLAG`. A parser that emitted another wording would not trip the `missing-text` blocker. The item would still be blocked, but only by the generic "Check this one first" flag gate, with a different message. `ui.js:377` uses the constant, so the two gates would disagree.
4. **The `MISSING_TEXT_RE` scope:** any bracket containing "missing" anywhere in the chunk, an option or a stimulus body flags the question while the text stays in the field (ocr-helper `:761-782`, `:872-878`; unit `:796-801`, `:3555-3576`, `:3953-3989`). Plain prose "missing words" must not flag (8 cloze fixtures rely on that through their exact `flags: []`/no-flag assertions).
5. **The `stimuli[].missing` property** must exist as an integer array (21 runner assertions of `[]`, unit `:1837` `[16]`, `:3441` `[]`).
6. **Exported names** used by tests: `MISSING_TEXT_FLAG` (`parser.MISSING_TEXT_FLAG`, `core.MISSING_TEXT_FLAG`), and `parseKey` skipping a letterless key line.
7. **Warning substrings:** `is missing the D option for gap 32` (runner, unit) and `no answer-key entry for question 32` (unit).
8. **Key placeholders:** bank-2025 relies on `26. [Missing from source text]` yielding no answer for Q26 while the rest of the block still parses (39-entry key asserted). Nothing asserts that the replacement keeps `PLACEHOLDER`'s other job (a placeholder as the first key line still starts the key block); X01 survives.

Not relied on: the production manual helper (`ocr_helper.js`) never compares flag text. It displays flags verbatim, so a reworded flag changes only what the operator reads. The deployed PHP never sees these markers.

## 6. Gaps worth closing (fixture first)

1. A real or doc fixture whose answer block **starts** with a placeholder line (`1. [Missing from source text]`) after a heading: assert the key and option D (kills X01).
2. A fixture where a stimulus body is only `[missing text]` (kills X13).
3. A fixture with an unnumbered run that `inferMissingGapNums` completes, asserting the inferred numbers carry no `question number missing` (kills X14).
4. Assert `stimuli[].missing` non-empty in at least one fixture (today only `unit.js:1837`, on a hand-built object).
5. Assert the numbering-gap plural form (anomaly-block2 Q7 `questions 5-6 missing (numbering gap)`, Q12 `questions 10-11 missing`).
6. bank-2025 Q26: decide whether an ordinary question without a key should warn (C12 covers only passage targets); today nothing tells the operator beyond the helper's per-question "No answer for number 26 in the key" message, which no test asserts.
7. Replace the literal `'[missing text] placeholder'` in `autosave.js:435,471` with the exported constant (code change; noted, not made).

## 7. Non-marker hits (for completeness)

`tests/math-tool.js:360,612,625,637,673,687,689`, `tests/question-preview.js:336`, `tests/render-markup.js:331` (assertion messages); `tests/admin-question-store.php:97-99` (delete of a missing row); `tests/cbt-question-order.php:6,13` (module file missing); `tests/english-lexis-sql.sh:140,144` (unique-name contract); `tests/runner.js:834,844` (missing `input_origin` / input file); `tests/unit.js:106, 988, 2012-2021, 2128, 2353-2354, 2949-2950, 2973, 3348-3349` (assertion messages and save-result helpers); `deployed/admin_questions.php:49,175`, `deployed/answer_details.php:241` (upload/media texts); `tools/start-phone-staging.sh:44,47`, `tools/extract-bank.js:118,120` (tool errors); expected-file `id`/`input_file` values for gap-q10-missing, leading-caption-missing-text, sample-cloze-missing-column (names only).
