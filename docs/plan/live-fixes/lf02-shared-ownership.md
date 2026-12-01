# LF02 — Shared-text ownership: root cause and handoff

**2026-12-01 · `scratch/lf02-passage-boundary` · package base `521a22b` ·
scratch base `005c898`.** The owner requested the root cause of the repeated
failures across parser paths and authorized a redesign on scratch. This
candidate (`2.5.25`) supersedes the narrower local `2.5.24` change and also
meets the original [BLOCK-14 contract](../reviews/live-fixes-2026-12-phase-2-re-review-6.md#block-14--casing-misclassifies-a-heading-and-wrapped-prose-after-a-consumed-title).

**Current input scope:** [D-117](../../DECISIONS.md#d-117--shared-context-paste-order-and-synthetic-cases)
requires each context's questions before the next distinct context. Any stacked
layout checks below are historical evidence, not production acceptance.

## Why fixes kept moving the failure

The parser treated a lexical match as a decision about ownership. The heading
scanner, leading-paste extractor, numbered-question splitter, and context
engines made separate decisions about the same source lines. A line could be
removed before the intended consumer saw it, or copied twice under different
roles. Comprehension also linked every later stem until its own delimiter even
when a new stimulus governed some of those stems. Its eventual `constantText`
write could replace a body that had already been assigned by the stimulus pass.
Changing whether something looked like a heading did not fix who owned it.

| Replayed path | Evidence of the same failure mechanism |
|---|---|
| RM01 / civic list (`5e39d69`, LF01) | `I. HIV/AIDS` went to `sectionInstruction` instead of the governing list. At `2b62ce9`, adding a wrap put `AND ORDER` in section metadata on the full paste, while the cropped version used a different result. |
| Cropped civic list (`0a91cfb` and local `2.5.24`) | Restoring the original two-line exam heading above the same cropped list copied `OBJECTIVE QUESTIONS` into both section metadata and Constant Text. The region and leading-stimulus paths had partitioned the same lines separately. |
| LF02 passages (`249062b` through `5cdfcba`) | A broad intro match consumed `Use` prose; broad section matches consumed ordinary `Section A` prose; narrower rules leaked real titles, then lost wrapped body after a title. The casing exception only moved which line was removed. |
| Composed passages/stimuli (local `2.5.24`) | A passage for Q1–2 also claimed Q3–4 and replaced the railway stimulus body. A diagram under `PASSAGE I` lost its image classification and surfaced its directive as Constant Text. Two ranged text paragraphs produced one unioned block; a directive-shaped line inside quoted prose disappeared. |
| Other neighboring boundaries (local `2.5.24`) | `Answers were hard to come by.` prevented a valid passage from linking, and `Section A English classes were moved` was removed from a real Option D continuation. Both started with a lexical cue that lacked the surrounding evidence needed to own the line. |

The original `2.5.24` parser bytes were saved as Git blob
`b5347d8e4b4ad76c8f621777843c56f40f19aa68` before this round. The first eight
new unit registrations failed with the old parser. A second replay of all eight
literal JSON cases against that blob reproduced every failure, including the
additional `Answers` and ranged-marker cases. Existing fixture expectations
were retained.

## What changed

1. **Resolve intervals before removing source.** The comprehension and cloze
   scanners use the same original line coordinates and return claimed spans.
   An accepted cloze table ends a preceding comprehension interval. A genuine
   new stimulus, section, or explicit question range bounds membership. The
   ordinary parser receives a projection of the unclaimed lines.
2. **Use the same ownership decision for leading and inter-question stimuli.**
   An explicit directive owns a bounded source interval only with evidence for
   its targets and content. The region splitter uses that claim before moving
   lines into heading/option metadata. Only the anchor is removed from owned
   body text. The same planner handles forward marker pairs and a marker with
   a positively ranged `above` directive; remaining marker/table recognition
   works on the unclaimed text and retains source order. Blank-separated,
   option-backed unnumbered questions still end the stimulus.
3. **Project each field once.** Link comprehension and cloze questions and
   collect ranged text/image evidence before writing Constant Text. Diagram
   evidence under a printed passage heading survives until ownership is known.
   If different text claims really overlap on the same question, retain the
   exact linked passage body and flag that question for review.

These rules use structural evidence that survives OCR, not casing or the last
matched label. A title whose text is indistinguishable from a body line still
needs a delimiter, a known role title, or surrounding rubric evidence.

## Verification

- [`tests/fixtures/shared-ownership.json`](../../../tests/fixtures/shared-ownership.json)
  contains eight literal cases run through the real core and the helper's
  Load/Skip handlers. `tests/unit.js` also checks crop/full parity, an Option D
  continuation, genuinely conflicting text, and six leading/inter-question
  orderings of text plus image blocks. LF01's civic caption, blank/wrap,
  following-heading and uppercase-final-entry controls, PC05/PC07 missing-number
  dialogue, and LF02's original exact heading/prose/cloze tests remain green.
- Complete serialized parse comparisons on 93 previously checked-in pastes
  against `2.5.24` returned 91 identical results (parser version excluded).
  The two differences: `bank-2023` Q14 option C `not taking part in politics`
  loses its false heading advisory; the mixed cloze fixture's comprehension
  evidence ends before the actual cloze interval (line 17 rather than 26).
  No existing pasted stem, option, answer key, or Constant Text value changed.
- Disposable SQLite and Chromium 157: 160 full Load/Skip walks, 432 displayed
  items, both products at 1280px and 390px. This includes 13 family/crop cases,
  23 earlier boundary cases and four full fixtures per product/width. The
  exact served bookmarklet and native helper both delivered the expected queue
  values and native `FormData`. Four key-only controls kept the same batch.
  The Chromium captures saw zero question POSTs.
- Full baseline: 87 parser fixtures (zero failures, pending, or orphans),
  255 unit, 75 helper, 10 single-source, 10 underline, 7 preview, 26 Math Tool,
  and 69 JS render checks on Node 26.13.0. Both PHP 8.3.32 and 8.5.12 pass 33
  render, 8 store, 14 ordering and 7 deployed-file lints. Bank hashes,
  `build.js --check`, artifact syntax and deployment manifest 20/20 pass.

## Production files

| File | Base → final (LF lines / bytes); package, round +/− | Final SHA-256 | Responsibility and direct evidence |
|---|---|---|---|
| `src/parser/core.js` | 2,637 / 102,091 → 2,928 / 115,485; +511/−220, +65/−7 | `99ee2829f52c6cc94a58d80ad13955a7e5e77d87b71e5cd71c6ff6cf1a2832a9` | Pure source ownership and body projection. Site-root asset and bundled core, run by Node and both staging products. |
| `ocr_helper.js` | 131 / 5,221 → 287 / 10,419; +170/−14, +1/−1 | `c6d1582605ea72ff3cc6f8b387b02f065c3e1c43abb56057ea444d43ca628dc3` | Manual adapter at site root, core pin only this round. Native helper handler suite and staging Load/Skip. D-116 cap exemption. |
| `deployed/admin_questions.php` | 1,057 / 62,985 → 1,057 / 62,985; +2/−2, +2/−2 | `247dc10dd7424985d0af4ed631b72ee05c9d5d0cf72a452fc039fca8abdfffa0` | Site-root entry point; cache tokens `2.5.26` and `2.4.28`. Real staging requests and PHP lint. Live-origin +11 net, cap +20. |

Round counters are from `558ef9e`, the last published review target;
package counters are from `521a22b`. The generated install artifact
`src/bookmarklet.js` is outside the server manifest: 1 LF line, 199,635 bytes,
SHA-256 `31453fca269e4aaa2a964930c541aa459f7aba3ae8566f965124de353193a687`.
Additive tests and manually transcribed fixtures are evidence, as are the
archived sources and disposable staging artifacts.

## `BLOCK-15` / `BLOCK-16` (2026-12-01)

[Re-review 7](../reviews/live-fixes-2026-12-phase-2-re-review-7.md) closed
`BLOCK-14` and opened two faults in the same redesign: an overlapping second
directive was absorbed into the first stimulus body (`BLOCK-15`), and a
governed diagram before the first stem could not keep its evidence alongside a
passage (`BLOCK-16`). Both are fixed at the ownership layer.

- `startsSeparateStimulusScope` ends a ranged span at any later printed
directive that reads as its own scope, including an overlapping declared range,
while a repeat of the same range or a bodiless directive is still absorbed.
Two separately resolved spans then project in source order, so the shared
target carries both bodies and neither directive reaches a form field.
- `governedImageSpans` carves an explicitly governed visual scope out of a
comprehension interval before the passage body and its claims are taken, so the
image evidence survives to the projection. `passageImagePreamble` keeps a
passage as prose when a governed marker's declared range excludes that
passage's own rubric targets; a marker that intersects those targets still
produces the visual-only preamble.

Five hand-transcribed vectors (`L`, `I`, the stem-separated control, `V1`,
`V2`) are in [`tests/fixtures/lf02-shared-ownership-2.json`](../../../tests/fixtures/lf02-shared-ownership-2.json)
and run through the real core, the real helper Load/Skip handlers and the
regenerated bookmarklet. All five failed on `558ef9e` and pass on this
candidate; the disjoint-leading, quoted-directive, diagram-after-Q2, pure
passage and `PASSAGE`-wrapped diagram controls stay green. Evidence: 260 unit
and 76 helper checks, four Chromium walks (both products, 1280px and 390px, 72
displayed items, native `FormData`), a keyed `V1` dry run that pauses at `#3`
after checking 2 of 4, zero question POSTs, and 20/20 manifest rows.

**Commit:** owner-authorized commit and push to
`scratch/lf02-passage-boundary`. Independent re-review of that exact ref against
the frozen `BLOCK-15` / `BLOCK-16` matrix is required before integration.

NEXT COMMAND: @docs/plan/prompts/review-session.md re-review phase 2
