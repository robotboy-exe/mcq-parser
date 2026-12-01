# LF02 — Shared-text ownership: root cause and handoff

**2026-12-01 · `scratch/lf02-passage-boundary` · package base `521a22b` ·
scratch base `005c898`.** The owner requested the root cause of the repeated
failures across parser paths and authorized a redesign on scratch. This
candidate (`2.5.25`) supersedes the narrower local `2.5.24` change and also
meets the original [BLOCK-14 contract](../reviews/live-fixes-2026-12-phase-2-re-review-6.md#block-14--casing-misclassifies-a-heading-and-wrapped-prose-after-a-consumed-title).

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
| `src/parser/core.js` | 2,637 / 102,091 → 2,870 / 112,869; +453/−220, +408/−267 | `1862f7c3b1d678bcd88a20bda13aa4256600ad9c27c9c28c4168edcc87b89ce7` | Pure source ownership and body projection. Site-root asset and bundled core, run by Node and both staging products. |
| `ocr_helper.js` | 131 / 5,221 → 287 / 10,419; +170/−14, +1/−1 | `bd1e801070f63a94c831025ece04243373a16d9602ff5bce36b964eec6020626` | Manual adapter at site root, core pin only this round. Native helper handler suite and staging Load/Skip. D-116 cap exemption. |
| `deployed/admin_questions.php` | 1,057 / 62,985 → 1,057 / 62,985; +2/−2, +2/−2 | `03213f5073e521e9ef4b4f5a6db41a8b17a52e96fbc55b9da4d7af46f25e0e62` | Site-root entry point; cache tokens `2.5.25` and `2.4.27`. Real staging requests and PHP lint. Live-origin +11 net, cap +20. |

Round counters are from `005c898`, the last published review record;
package counters are from `521a22b`. The generated install artifact
`src/bookmarklet.js` is outside the server manifest: 1 LF line, 197,771 bytes,
SHA-256 `5fb93711a7a400c78c030fda8df3b7bf0280063e83550a2192eff01915cdc6e4`.
Additive tests and manually transcribed fixtures are evidence, as are the
archived sources and disposable staging artifacts.

**Commit: deferred.** Independent review should replay the frozen BLOCK-14
checks, the composed ownership matrix and existing LF02 acceptance on the
exact scratch candidate after publication.

NEXT COMMAND: @docs/plan/prompts/review-session.md re-review phase 2
