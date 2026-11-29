# Live Fixes 2026-12 — Phase 1 Independent Re-review

- **Date / mode:** 2026-11-29 · first closure re-review (round 2 for the original findings) · OpenCode on Termux.
- **Scope:** [LF01](../live-fixes/lf-01-parser-robustness.md), [original Phase 1 review](live-fixes-2026-12-phase-1.md#findings-and-frozen-closure-contracts), and the [fix handoff](../live-fixes/lf-01-parser-robustness.md#L114-L196). Used the [active map](../prompts/phase-map.md), [coordinator](../README.md), [intent](../../../INTENT.md), and [Gate 1 unblock decisions](../live-fixes/lf-01-gate1-unblock.md). The exact P1–P4 and S1–S3 definitions and their controls are frozen by the original review; the fix handoff reports `go, approve D1` and no `NOT REPRODUCED` item.
- **Exact candidate:** `6d607000a913210a4bb7a883583da19fb7ea4162`, advertised twice by `git ls-remote --exit-code origin refs/heads/scratch/lf01-parser-robustness refs/heads/scratch/live-fixes-cycle`. Reviewed in a clean dedicated detached worktree at that object. Its parent `a21e20c` publishes the original review, and its product bytes before the fix match the original reviewed `2407dfb`. The remote cycle tip and merge base are `6456fcd`. No branch was moved.
- **Verdict: `BLOCK`.** Close `BLOCK-1`–`BLOCK-5` and `FIX-1` on their frozen checklists. Open distinct findings `BLOCK-6`–`BLOCK-8`: the manual adapter drops a wrapped formula, lowercase option references still split fields in three supported layouts, and a true heading after a governed list is copied into Constant Text. LF01 is not merge-ready.

## Frozen finding dispositions

| Finding | Disposition and independently observed evidence |
|---|---|
| `BLOCK-1` | **Closed.** Old native Load/Skip yielded `I and II 1. A 2. C 3. C 4. A 5. B 6. B 7. D 8. D 9. C 10. D 11. A` at Q11-D. The unchanged 2,403-byte paste on the new Add page yielded all 11 exact stems and A–D, including Q11-D `I and II` after Skip and reload. The footerless civic paste, the `19.` footerless/divider/single-key controls, and the `[24, null, 25]` number-boundary fixture retained their fields. Native Load preserved a hand-entered Constant Text sentinel, wrote no key, and left all answer radios unticked, including after a genuine bookmarklet key was left in storage. The generated bookmarklet still returned Q11-D `I and II` and the exact 11-answer map. [Unit regression](../../../tests/unit.js#L316-L330) and [helper export regression](../../../tests/ocr-helper.js#L856-L876) call the production paths. The distinct false-positive regression is `BLOCK-6`. |
| `BLOCK-2` | **Closed.** The exact B2 Vitamin vector changed from `Vitamin` / `Rich in B. vitamins (see D.) C. other` / empty C / `none` to `Vitamin C.` / `Rich in B. vitamins (see D.)` / `other` / `none`, stem `Pick one`, only the existing short-stem advisory on the real release paths. Core, exported helper and both actual Loads agreed. [Unit assertions](../../../tests/unit.js#L242-L247) check all four options; the other three B2 vectors and the controls below passed. |
| `BLOCK-3` | **Closed.** The original P1–P4 corruptions reproduced on `2407dfb`. Each literal P1–P4, the no-reference lowercase inline control and the original `A. 70 (see C.)` layout now has all five exact fields in `core.parsePaste`, `helper.parseAll`, and the real native and generated Loads; each had flags `[]`. The D-91 baseline is green. `BLOCK-7` is a different placement/case combination. |
| `BLOCK-4` | **Closed.** On `2407dfb`, S1 lost II, S2 lost the caption and I, and S3 promoted the intro plus I to `sectionInstruction`. On `6d60700`, Q8–11 in the original/S1/S2/S3 have the complete expected list, S1's blank and case and S2's caption intact; the intro is absent from Constant Text and no governed text is a heading/instruction region. The sample heading remains on the inter-question cases; S3 has no `sectionInstruction`. Q7-D is `Fair play`; uppercase II without the blank and after-list `SECTION B` still work. The exact Q3 body, Q5–6 image/empty text and helper form isolation were observed in both browser Loads as applicable. `BLOCK-8` concerns a different heading control. |
| `BLOCK-5` | **Closed.** Against the real old Add page an exact base helper replay at `ocr_helper.js?v=2.4.14` was requested once; its expected core `2.5.11` rejected actual `2.5.12` with `#ocr_error` and no Load button. On the new page the old route was hit zero times. The two observed requests and script order were `src/parser/core.js?v=2.5.13` then `ocr_helper.js?v=2.4.15`, both rotated from the original base, with exact candidate hashes. The core reports `2.5.13`, matching the served helper pin, and real Load filled `Which response is correct?` / `one` / `two` / `three` / `four`. On the new URLs, deliberately serving the `2.5.12` core or omitting the core still displayed the relevant guard and withheld Load. Restoring the core remounted Load and refilled the queue. PHP lint, build check and cap pass. |
| `FIX-1` | **Closed.** Remeasuring the original review target reproduced the exact three stale manifest rows. On the new candidate those three match; the other seventeen rows and their file bytes match and are unchanged. The current load-order, token and stop text in `docs/DEPLOYMENT.md:63,70–71,103–109,193,246–250` agrees with the page for the core and helper. The files enumerated below establish the 20/20 result. Pinned release-workspace and archive content is identical. |

`NOTE-1` was outside the fix request and remains non-blocking. The handoff still has some `parseAll` vectors labeled as Load and `docs/INVARIANTS.md:225,227` still has two `INV-157` rows. The browser observations above were executed independently of that shorthand.

## New findings and frozen closure contracts

### BLOCK-6 — Compact-footer stripping deletes a wrapped expression from manual Option D

**Requirement:** [`docs/SPEC.md:230`](../../SPEC.md#L230) says the native option fields accept “That option's own text only”; [`INTENT.md:67–68`](../../../INTENT.md#L67-L68) says “fold single wrapped lines into spaces and retain blank-line paragraph breaks.” The new filter deletes source text from a supported manual Load where the original review target preserved it. This is a material regression introduced by the fix.

**Reproduce:** Paste this into the native Add form (complete A–D, no answer-key footer):

```text
19. Which expression is correct?
A. Formula one
B. Formula two
C. Formula three
D. The sum:
    3 a + 2 b = 7
```

Old exported helper and old Chromium manual Load: D=`The sum: 3 a + 2 b = 7`. New helper and new native field: D=`The sum:`, flags `[]`. The same loss occurs if a blank line and `20. Which statement is true?\nA. first\nB. second\nC. third\nD. fourth` follow it; Skip still fills Q20 correctly. The same-line D control works on both revisions, and `core.parsePaste` and the actual bookmarklet preserve the wrapped expression on both revisions. [`keyRunLine`](../../../src/parser/core.js#L406-L435) sees `3 a` and `2 b` as pairs, accepts the unconsumed `+`, `=`, and `7` because they contain no ASCII letters, and `splitQuestions` applies the trim at the end of **each** chunk.

**Closure:** Failing-first on `6d60700`, then verify the literal wrapped paste (at EOF and followed by the exact Q20 above) and the single-line control. On real exported helper and native Load/Skip, Q19 keeps the exact question and A–D shown above with D=`The sum: 3 a + 2 b = 7`, flags `[]`, and Q20 is unchanged. Show the same vectors still pass with the actual bookmarklet, and recheck the frozen `BLOCK-1` civic and footer controls. No new math grammar, generalized key-format overhaul or storage/UI change is needed.

### BLOCK-7 — Lowercase references immediately before a real boundary still split fields

**Requirement:** [LF01 goal, line 18](../live-fixes/lf-01-parser-robustness.md#L18) says references “inside stems or options do not prematurely split options when real option boundaries exist”; [`INTENT.md:88–96`](../../../INTENT.md#L88-L96) specifies case-insensitive real labels and retention of label-like text. These pastes each have one complete A–D set and use the same reference syntax and one-wrap limit as P1–P4. This is directly unmet acceptance; the original literal P1–P4 pass and `BLOCK-3` stays closed.

| ID | Literal paste (`\n` is a newline) | Observed on both revisions; `flags: []` | Exact expected changed fields |
|---|---|---|---|
| `L1` | `1. Pick the correct answer a. one b. two (see c.) c. three d. four` | B=`two (see`, C=`) c. three` | B=`two (see c.)`, C=`three` |
| `L2` | `1. Pick the correct answer\nA. one\nB. two (see\nc.)\nC. three\nD. four` | B=`two (see`, C=`) C. three` | B=`two (see c.)`, C=`three` |
| `L3` | `1. Pick the correct answer (see a.) here a. one b. two c. three d. four` | Question=`Pick the correct answer (see`, A=`) here a. one` | Question=`Pick the correct answer (see a.) here`, A=`one` |

Verified in core, exported helper, native Add Load and generated Load. The exact uppercase-reference controls for L1 and L3 pass on `6d60700` (`(see C.)` and `(see A.)` with the other characters unchanged). [`optionInlineMatches`](../../../src/parser/core.js#L1536-L1543) uppercases the label before handing it through the filter at [lines 1637–1646](../../../src/parser/core.js#L1637-L1646), but [`parentheticalReference`](../../../src/parser/core.js#L691-L718) scans for a case-sensitive `charAt(at) === token.letter` inside the original raw span. A raw `c.` or `a.` can thus put the position after the lowercase letter/punctuation; the prefix no longer looks like an open reference. On P2 the ordered candidate choice happens to skip the early C preceding B. In L1 the mention itself can be chosen as the C following B.

**Closure:** Reproduce L1–L3 on `6d60700` before editing. On `core.parsePaste`, `helper.parseAll`, real native Load and actual regenerated bookmarklet Load, require the exact fields above, the remaining fields unchanged (`one`/`two`/`three`/`four` except where specified), folded single wrap in L2, and flags `[]`. Recheck the two uppercase controls, frozen P1–P4 and their controls, and the D-91 spacing/repeat baseline. No new reference words, arbitrary nesting, or additional wraps are required.

### BLOCK-8 — A real after-list section heading is captured in Constant Text

**Requirement:** [`docs/AGENTS.md:53–55`](../../AGENTS.md#L53-L55) says “headings and instructions bind to the nearest following stem”; [LF01 acceptance, line 43](../live-fixes/lf-01-parser-robustness.md#L43) requires the full governed list cleanly in Constant Text. `OBJECTIVE QUESTIONS` is an actual heading in the owner paste (line 2); this probe adds the same heading at the boundary where the governed list ends and Q8 begins. The previously correct boundary now yields wrong saveable text in the real bookmarklet. This is a material regression introduced by the fix.

**Reproduce:** Use the intact civic input. Replace `VII. Fundamental human right` with `VII. Fundamental human right\nOBJECTIVE QUESTIONS`, without a blank before the added heading. `2407dfb` put the added heading in its own Q8–11 heading region and `sectionInstruction`, with the original exact seven-entry Constant Text. `6d60700` leaves only the initial Q1–11 civic heading region, assigns the initial two-line heading to Q8–11, and appends `\nOBJECTIVE QUESTIONS` to all four `constantText` values, with no advisory. Observed in core, exported helper, manual queue metadata and the actual bookmarklet `#constant_text`; the native form still preserves its manual sentinel. The only source change is that one line. Q7-D, Q11-D and the key are still correct on the new candidate. [`splitRegions`](../../../src/parser/core.js#L287-L341) treats almost every heading as `stimulusCaption` throughout an active body, including after its last list entry. `SECTION B` in the same location still works, and a blank before `OBJECTIVE QUESTIONS` restores the separation in Node.

**Closure:** Reproduce that exact inter-question insertion failing-first on `6d60700`. For all Q8–11, require the full seven-entry Constant Text with neither intro nor added heading, `sectionInstruction` exactly `OBJECTIVE QUESTIONS`, and the heading as a separate region from 8 through 11. Require Q7-D=`Fair play`, Q11-D=`I and II`, the unchanged key, and manual field isolation. Check exact core metadata and both real Loads (manual queue metadata and bookmarklet form). Preserve frozen S1–S3, uppercase II, and the `SECTION B` control. No new heading vocabulary, change in question grouping, or LF02 mapping is required.

### NOTE-2 — D1's written approval map is imprecise

[`fix-session.md:60–62`](../prompts/fix-session.md#L60-L62) says to “List every planned change to an existing test, assertion, fixture, or expected output” and requires explicit approval for each. The [handoff at lines 149–153](../live-fixes/lf-01-parser-robustness.md#L149-L153) records `go, approve D1` and describes two groups as both in B2. The patch actually changes the B2 `(see D.)` Vitamin group and the older non-reference group at [`tests/unit.js:182–194`](../../../tests/unit.js#L182-L194), which contains both `Vitamin C.` and the separate `A. John D.` vector. B2 explicitly names the four truncated references; it is not by itself evidence for the non-reference edits. The precise D1 Gate 1 wording is not in the pushed record. Both non-reference layouts now independently preserve all source options and the repeated `B.`; this note concerns traceability, not a weakened assertion, runtime regression, or an established absence of approval. Clarify which exact assertions D1 approved when recording the next handoff.

## Acceptance coverage and execution

| Command | Result on `6d60700` |
|---|---|
| `node tests/runner.js` | Node `v26.13.0`: 87 PASS, 0 FAIL, 0 PENDING; 88 assertions on the civic fixture. `git diff --name-status 5e39d69 HEAD -- fixtures/expected fixtures/inputs tests/fixtures` reports only the new civic JSON and the raw civic input; none of the earlier bank, anomaly, or spaced-initialism fixture assertions changed. |
| `node tests/unit.js`; `node tests/ocr-helper.js` | 219 and 51 PASS. The new helper cases at `tests/ocr-helper.js:856–933` invoke actual `helper.parseAll`; physical DOM fills for those cases were independently exercised on the real page below. D-91 repeat/spacing/case tests, blank C, the option/key footer controls and the existing generated-bundle unit vectors passed. |
| `node tests/underline-toolbar.js`; `node tests/question-preview.js`; `node tests/math-tool.js`; `node tests/render-markup.js` | 10 / 7 / 26 / 69 PASS. |
| `node tests/single-source.js`; `node tools/extract-bank.js --check` | 10 single-source PASS (including execution of the generated artifact body with the parity fixture list at `tests/single-source.js:166–219`); seven extracted bank hashes and their source/counts/anchors match. The existing parity list does not include the LF01 civic paste; that comparison was exercised separately. |
| `node src/build/build.js --check`; `wc -l src/bookmarklet.js`; `node -e 'process.stdout.write(require("fs").readFileSync("src/bookmarklet.js","utf8").replace(/^javascript:/,""))' \| node --check` | Builder current at 184,374 bytes excluding the final LF; one line; syntax PASS. |
| `php tests/php-render.php`; `php tests/admin-question-store.php`; `php tests/cbt-question-order.php`; `for file in deployed/*.php; do php -l "$file" \|\| exit; done` | 33 / 8 / 14 PASS and 7/7 lint on both PHP 8.5.12 and the target-series PHP 8.3.32 (`$HOME/tmp/php83-review/php`). |
| `git diff --check e7fe12b HEAD`; `git diff --check 6456fcd HEAD` | Exit 0. |

**Failing-first and provenance.** Loaded `git show <ref>:src/parser/core.js` in Node `vm` at `5e39d69` and `e7fe12b` and called real `parsePaste`: both put `I. HIV/AIDS` in Q8 `sectionInstruction` with Constant Text starting at II, and both split the original `(see C.)` as A=`70 (see`, B=`80 C. 90`, C=`)`, D=`100`. The unfixed `2407dfb` parser, helper and HTTP stage reproduced the review-specific closures as listed above. This establishes observed before/after failures, not when uncommitted implementation tests were first run.

`sha256sum tests/fixtures/regressed-bug-civic.txt "$HOME/tmp/regressedBug.txt"` agreed at `e5596565801341951aa7865cf66e39b3ee79467aec10e77fb1bd6daca2c561bf`. The `user_sample` JSON's exact field values were checked against these source rows before comparing core, helper and both real form walks, independent of parser output. The browser input was hash-checked to the same digest, and the source footer (line 86) was checked independently against the keyed values:

| Q | Source stem and A–D (lines) | Key | Exact Question/A–D on candidate core, helper, native and generated Load |
|---|---:|---|---|
| 1 | 4–8 | A | Pass |
| 2 | 10–14 | C | Pass |
| 3 | 19–23 | C | Pass; line 17 is the exact stimulus body |
| 4 | 25–29 | A | Pass |
| 5 | 34–38 | B | Pass; image flagged, no list/passage text |
| 6 | 40–44 | B | Pass; image flagged, no list/passage text |
| 7 | 46–50 | D | Pass; D=`Fair play` |
| 8 | 61–65 | D | Pass; list lines 53–59, no intro |
| 9 | 67–71 | C | Pass; same exact list |
| 10 | 73–77 | D | Pass; same exact list |
| 11 | 79–83 | A | Pass; same exact list, D=`I and II` |

**B2 and parenthetical mapping.** On both Chromium Loads, with matching production parser paths, the four source vectors from `tests/unit.js:227–271` gave:

| B2 stem/layout | A | B | C | D |
|---|---|---|---|---|
| `Who is John F.` | `Kennedy (see D. note)` | `Adams (option A. wrong)` | `Smith` | `Doe` |
| `Pick one` (repeat) | `value A. B.` | `two (see D. note) B. inside` | `three` | `four` |
| `Pick one` (Vitamin) | `Vitamin C.` | `Rich in B. vitamins (see D.)` | `other` | `none` |
| `This happened in A. D.` | `70 (see C.)` | `80` | `90` | `100` |

Both `Pick one` questions only had the short-stem advisory. P1 gave A=`one (see C.)`, P2 A=`one (see c.)`, P3 A=`one (see C.)` with its wrap folded; P1–P3 each had stem `Pick the correct answer`, B–D `two` / `three` / `four`, and `flags: []`. P4 gave `The best alternative (see C.) is` / `one` / `two` / `three` / `four`, `flags: []`. Additional real-Load probes put each of `(see A.)`, `(see B.)`, `(see C.)`, `(see D.)` in the stem and in Option A against the same complete vertical set: eight passes per browser surface. The browser controls for D-91 repeat and spaced mixed case, blank C, `C. I. F.`, `(option A. wrong)` and no-reference lowercase inline all matched their exact fields. The package's general reference behavior remains blocked by L1–L3, despite these passes.

## Production paths and scenario matrix

- **Native helper:** `ocr_helper.js:16–26,59–74,89–130` applies `FIXES`, takes canonical `splitQuestions` chunks and invokes `parseQuestion`, `extractLeadingStimuli` and `applyStimulusFlags`. Browser Load owns the `{items,i}`/`ocrMeta` write, fills only Question/A–D and clears radios. Skip and reload use the stored queue. The unchanged `ocrSubmitted`/PRG path is separate. Evidence includes both real exported calls and actual Add page controls; no helper key or Constant Text writes were observed.
- **Generated bookmarklet:** `src/ui/ui.js:121–159,997–1077,1115–1147` calls canonical `parsePaste`, persists the queue and applicable key, and fills Constant Text and the answer radio from the current item. For ordinary questions, `parsePaste` runs its own section split before region/option parsing; both surfaces use common stimulus extraction/attachment, but the bookmarklet does not populate its items via `withoutManualFooter`. This explains the manual-only formula loss. The same body is built from the core plus unchanged policy, image-plan, save-flight and UI modules; the build verification and HTTP artifact activation did not reimplement its parsing.
- **Executable staging:** ran `OCR_PHONE_STAGING_TMP=/data/data/com.termux/files/usr/tmp/opencode/lf01-rereview-staging-6d60700 OCR_PHONE_STAGING_PORT=18082 bash tools/start-phone-staging.sh` from the candidate, and the same command with suffix `before` and port `18083` from the prior `2407dfb` detached tree. Its pre-existing untracked Markdown review was preserved and did not affect served bytes. `chromium-cdp start opencode1` and Playwright ran Chromium `157.0.8103.38` against only the two disposable PHP/SQLite origins. Authenticated using the real login GET/CSRF plus an HTTP login POST, then used native Load/Skip controls. Activated the actual served `/src/bookmarklet.js` with only `javascript:` removed; both HTTP body hashes matched their Git objects. Used isolated browser contexts and observed zero question POSTs; read-only SQLite `SELECT id FROM questions ORDER BY id` showed the initial seed `101` on both stages.

| Action | Idle/current | Mid-operation | After failure or settlement | Plausible prior product/session state |
|---|---|---|---|---|
| Manual Load, Skip, Clear and reload | **Executed:** all named/focused inputs, including Q1–11 walk, S1–S3 targets and `[24,null,25]`; Clear and re-paste. | **Unreachable during parsing:** parsing and fill are synchronous. Native PRG replaces the document; submit/redirect behavior is unchanged and was inspected here and exercised in the original review. | **Executed:** empty Load gave the native alert; valid Load then succeeded. Reload at `i=10` reapplied exact Q11-D with no tick or marker. | **Executed:** reloaded a real bookmarklet queue with its matching old key, then cleared and manually re-pasted a different Q8. The key was left byte-for-byte equivalent, no radio ticked and the manually typed Constant Text stayed. |
| Generated activation/re-entry, Load, Skip and Reset | **Executed:** real artifact, civic/key, Q1–11 walk, original and adversarial inputs, Reset between cases; re-entry at Q8 kept the pointer, matching key D, correct list and one panel. | **Executed:** civic Load replaced by a fresh no-key Load while automatic dry run showed `RUNNING — 1/11 checked.`; the new batch owned the fields, blank Constant Text and no key. **Inspected:** Load/Skip/Reset check the unchanged in-flight save guard; real save interleavings were executed in the original review, not duplicated here. | **Executed:** civic dry run paused at #5 after 4/11 without a write; a later real no-key batch had the correct fields. | **Executed:** real unbatched manual Q8 adopted with the stale civic key still present but no tick; deliberate `8. C` key-only Load kept the queue/position and ticked C, and new full no-key Load cleared the key. |
| Helper page initialization / cache state | **Executed:** candidate requested matching new core and helper in order and loaded the form. | **Inspected:** the two normal script includes are ordered and bootstrap synchronously; no Load action exists before the helper mounts. | **Executed:** missing/mismatched-core guard and fresh recovery with queued Option D still `four`. | **Executed:** replayed the base helper by reverting the one pin line in the prior staged asset and verifying its SHA-256 against `git show e7fe12b:ocr_helper.js \| sha256sum` (`e5ba62b432d01b72dac3011e9b4616e692f27dd8ba3b28ff12a31f480bee9f5a`). `2407dfb` requested it; `6d60700` did not. |

Highest-risk interactions tested: footer recognition versus wrapped authored option text, case-normalized matches versus original tokens, heading recognition at the end of active list ownership, and mixed-version browser loads. Physical bookmark installation, live cache behavior, MySQL/HTTP save, and real image upload were not part of this closure matrix. The original review's staged native/in-place save and hold/release evidence remains separate; no new save evidence is claimed.

## Externalize-first, deployment and exclusions

The original pre-production parent is `e7fe12be8906864273a25f75713a2492fbae85dc` (B1 sample and B2–B4 decisions), immediately before implementation commit `8e6fb9c`, over the cycle's product base `5e39d69`. The original candidate merge `2407dfb` adds setup docs; `c24f109` merges the `6456fcd` cycle docs; `a21e20c` publishes the unchanged original review; `6d60700` is the single fix commit. `git diff --name-status a21e20c HEAD` lists the three production paths below, the generated artifact, the two test files and four docs (`docs/DEPLOYMENT.md`, `docs/STATUS.md`, `docs/plan/README.md`, and the LF01 package). No new production module or readable-module exception. B3 authorizes scratch provisioning, B4 defers PHP from the implementation sandbox to this review, and the recorded B2 and D1 test scope is discussed above.

Independently measured with `git diff --numstat e7fe12b HEAD`, `git show <ref>:<path> | wc -lc`, `wc -lc`, and `sha256sum`:

| Production path | Original base L/B → previous review L/B → candidate L/B | Package +/− | Candidate SHA-256 | Responsibility, deployment and direct path |
|---|---:|---:|---|---|
| `src/parser/core.js` | 2,451/92,511 → 2,486/94,394 → 2,552/97,682 | +114/−13 | `9bf1434acb0a62cf9a56412523b9088c3cfc7777d82c77179a9192deb9b8fb13` | Sole pure parser; site root `src/parser/core.js` and canonical inlined body. Runner, unit, export and real browser Load on both surfaces. Core is not live-origin. |
| `ocr_helper.js` | 131/5,221 → 131/5,221 → 131/5,221 | +1/−1 | `325c114e62db73a2ef8035271bc5316868617b8b390ed7944b73add70e92d19b` | Thin manual queue/form adapter at site root. Pin only; export and native Add tested. |
| `deployed/admin_questions.php` | 1,057/62,985 → 1,057/62,985 → 1,057/62,985 | +2/−2 | `1d91be682cd62dfa92dfa6296907eea81399a4bc22a4d1daf248960ffa3c739f` | PHP site-root entry. Two script tokens only; authenticated HTTP and script-order/mismatch path tested and PHP linted. |

Live-origin `git diff --numstat HEAD:<archive> HEAD:<working>` from `archive/live-sources/`: `admin_questions-2026-10-31.php` → `deployed/admin_questions.php` **+99/−88** and `ocr_helper-2026-11-01.js` → `ocr_helper.js` **+55/−47**; unchanged controls `cbt-2026-10-31.php` → `deployed/cbt.php` +78/−37 and `answer_details-2026-11-02.php` → `deployed/answer_details.php` +21/−3. All measured additions are within 100, so no owner exception applies. The PHP diff is fully explained by the two script includes; no transaction hook, field names, CSRF, PRG, or database schema changed.

**Manifest:** parsed the 20 literal rows in `docs/DEPLOYMENT.md:63–82`, read each Git blob, normalized CRLF to LF, then compared LF count, UTF-8 byte count and SHA-256. Exactly the three production rows in the table mismatched at `2407dfb` (their manifest values match `e7fe12b`). All three match at `6d60700`. The seventeen literal rows and their measured files were equal and matched at both refs: `deployed/admin_question_store.php`, `deployed/cbt.php`, `deployed/cbt_question_order.php`, `deployed/subject_display.php`, `deployed/answer_details.php`, `deployed/render.php`, `src/underline-toolbar.js`, `src/question-preview.js`, `src/question-preview.css`, `src/math-tool.js`, `src/math-tool.css`, `src/owner-tool/render.js`, `deployed/sql/01-constant-text.sql`, `deployed/sql/02-constant-text-rollback.sql`, `deployed/sql/03-english-lexis-structure.sql`, `deployed/sql/04-english-lexis-structure-rollback.sql`, and `deployed/sql/README.md`.

**Excluded evidence:** `src/bookmarklet.js` is generated, +1/−1, 1 L / 181,588 B at the original base → 1 L / 184,375 B (with LF), SHA-256 `bcae1d7a16a2288afeb6d0c01704536064b9234dcb428ee1760cc2c93154a19e`. The supported operator artifact was activated in Chromium; `src/bookmarklet.min.js` was not used. The owner-supplied `tests/fixtures/regressed-bug-civic.txt`, transcribed `fixtures/expected/regressed-bug-civic.json`, `tests/unit.js` (+139/−13 cumulative; +87/−5 in the fix) and `tests/ocr-helper.js` (+108/−0 cumulative; +81/−0 in the fix) are test evidence. The archived sources, supplied PHP snapshots (`admin_questions.php`, `answer_details.php`, `cbt.php`, `cbt_practice.php`), SQL operations, `release-workspace/` and `tools/` have no diff against product base `5e39d69`. Staging databases, session files and process logs are outside the reviewed tree.

## Handoff

**Review status:** original `BLOCK-1`–`BLOCK-5` and `FIX-1` closed at `6d60700`; new `BLOCK-6`, `BLOCK-7`, and `BLOCK-8` are open in their first round. **Commit readiness:** only this uncommitted review record can be published; LF01 integration and LF02 remain gated. On separate owner authorization, publish this immutable record to `scratch/lf01-parser-robustness`; run the next fix Gate 1 against that reviewed history and only the three new frozen contracts. No disposition round is due yet.

NEXT COMMAND: @docs/plan/prompts/fix-session.md phase 1 BLOCK-6 BLOCK-7 BLOCK-8
