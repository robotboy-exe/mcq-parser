# LF02 BLOCK-11 — Gate 1 design review

Design recommendation: READY

**2026-12-01 · Revised Gate 1 plan · Product `d5a72b281d8e879d2c8e34fa0cf2c1003eebe5a3`.**
Checkout `affde696bc62ae9a2c6c6d56153781c196a0f3c9` contains `f5ece40`;
the tracked diff from the product is the published re-review and the design
prompt. The only local changes on entry were the untracked plan and the
earlier feedback at this path. The revised [Gate 1 plan](../live-fixes/lf02-block-11-gate-1.md)
has no publication commit in the available refs. Plan SHA-256:
`b57085e6831b89cb8024bbd3b3ceca3116b5fcc1cd6607dd0b69bf4fa3fa2756`.
This supersedes feedback for the earlier draft
(`167635f2f0ec013e0b20597cbeab5cdc7e69b4bcca1fec4e605dac2ffa1530e6`).

The revised rule drops the exact BLOCK-11 heading and preserves the complete
BLOCK-10 body and the prose variants raised in earlier reviews. The planned
tests cover both heading leakage and truncation. No required scope or test
revisions remain for this design.

## Exact cases and production path

In Node v26.13.0 I loaded the product's Git blobs and replayed 25 two-item
pastes through `core.parsePaste` and the exported `ocr_helper.js` `parseBatch`,
before and after applying the exact plan's predicate and branch in memory.
Both entry points agreed. The frozen example inputs came from the review
records at `f5ece40`.

| Paste | `d5a72b2` context and Q11/Q12 `constantText` | Proposed context and Q11/Q12 `constantText` |
|---|---|---|
| [BLOCK-11 exact](live-fixes-2026-12-phase-2-re-review-4.md#L30-L43) | `SECTION A Comprehension\nthe body starts lowercase.` | `the body starts lowercase.` (correct) |
| [BLOCK-10 wrapped](live-fixes-2026-12-phase-2-re-review-3.md#L29-L43) | `Section A English classes were moved\nto the other halls after the storm.` | Same (correct) |
| BLOCK-10 unwrapped | `Section A English classes were moved to the other halls after the storm.` | Same (correct) |
| Earlier wrap, with or without `SECTION A: Comprehension` above the rubric | `Section A English\nclasses were moved to the other halls after the storm.` | Same (correct) |
| `Comprehension` followed by prose, with or without the earlier colon heading | `Section A Comprehension scores rose\nafter the new reading programme.` | Same (correct) |
| Hyphenated prose | `Section A Comprehension-based classes began\non Monday.` | Same (correct) |

After a complete rubric, the [anchored check](../live-fixes/lf02-block-11-gate-1.md#L132-L153)
matches the whole trimmed remainder `Comprehension` on the existing heading
guess path. Remainders such as `English` or `Comprehension scores rose` still
use the existing lowercase-continuation rule. The [four frozen BLOCK-11 controls](live-fixes-2026-12-phase-2-re-review-4.md#L46-L56),
exact BLOCK-9, prior colon/all-caps/bare headings, BLOCK-7 prose, and the
wrapped-rubric controls returned their expected bodies. A title-case
`Section A Comprehension` and a standalone title after a two-line rubric
both dropped. I checked one comprehension context targeting `[11,12]`, both
item numbers and stems, all eight options, a common context ref, positions
`'1'`/`'2'`, and empty flags and warnings. All other parse output matched
the product on these pastes. Full parse results for the rice, mixed cloze,
section 6 cloze, and civic stimulus fixtures also matched `d5a72b2`.

[Comprehension detection](../../../src/parser/core.js#L2151-L2159) slices the
lines before the first linked question and sends them through
[`stripPassageIntro`](../../../src/parser/core.js#L2010-L2032). The result is
copied onto each item by [the linking step](../../../src/parser/core.js#L2539-L2543).
The deployed helper's [Load/Skip handlers](../../../ocr_helper.js#L209-L253) and
bookmarklet [Load](../../../src/ui/ui.js#L997-L1077)/[Skip](../../../src/ui/ui.js#L1115-L1122)
store/select the items; their respective
[native](../../../ocr_helper.js#L116-L147) and
[bookmarklet](../../../src/ui/ui.js#L121-L161) fills copy `q.constantText || ''`
to the [named textarea](../../../deployed/admin_questions.php#L805-L806).
Skip advances the stored queue without reparsing, so each form value reflects
the core's text decision. The new guard takes effect only when `afterRubric`
is active in comprehension; [the cloze call](../../../src/parser/core.js#L2398)
uses the default mode.

## Nearby probe and scope boundary

In the exact BLOCK-11 layout, replace the title and body lines after the
rubric with this sentence; keep the question tail identical:

```text
Section A Comprehension, the largest reading group, met
in the old library every Tuesday.
```

Both `d5a72b2` and the proposal retain the entire two-line sentence in the
context and both items. Replacing `$` with `\b` in the in-memory proposal
returns only `in the old library every Tuesday.`. The same mutation truncates
both planned sentence-start controls in the table, so the new tests would
catch a return to the prefix rule.

The plan records the residual ambiguity: `Section A Comprehension\nscores
rose after the new reading programme.` can also read as a standalone
heading followed by lowercase text. The proposal drops the first line in
that case, where OCR text alone cannot distinguish the two readings. The
finite contract does not require resolving that ambiguity or recognizing
arbitrary multiword headings.

## Test plan assessment

- The planned exact-string regression would fail on `d5a72b2` because the
  context and both items contain the leaked title. The same body-only equality
  would fail if any lowercase body text is lost.
- The plan keeps the frozen and earlier controls, including both earlier
  wraps and the `Comprehension scores rose` and hyphenated rows, in the core
  checks and both products' Load/Skip matrix. It asserts `context.text` on
  the real parse result and checks both queued item values, textareas, and
  `FormData.get('constant_text')` through Q11 Load and Q12 Skip. That matches
  the product paths: the queue holds the items, not the context object.
- The plan calls for staging both products before and after the fix, verifying
  linkage, stems/options, flags and zero question POSTs, and rerunning the
  cloze/stimulus and existing baselines. The Node design results support the
  approach; the planned browser evidence and independent candidate re-review
  are still required.

## Optional wording correction

In the paragraph after the sketch, “keeps the exact BLOCK-11 heading” should
read “drops the exact BLOCK-11 heading.” The sketch, frozen contract, and
expected output already agree, so this wording slip does not require another
design round.

## Handoff

If the implementation chat uses another checkout, publish only
`docs/plan/reviews/lf02-block-11-design-review.md` on separate owner request
and sync it there. Resume against the SHA-256 above to finish Gate 1 and
present the plan's asset-version decision (`D1`) to the owner.

NEXT COMMAND: @docs/plan/prompts/lf02-block-11.md resume
