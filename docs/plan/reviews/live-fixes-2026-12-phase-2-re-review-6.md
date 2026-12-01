# LF02 — Phase 2 independent re-review 6

**2026-12-01 · Termux · BLOCK.** `BLOCK-12` and `BLOCK-13` close on their frozen checklists. New `BLOCK-14`: after a consumed title, the new casing rule admits a stacked heading and still drops the first line of an ordinary wrapped sentence. Both products put the wrong text in the actual form. Review complete; LF02 is not ready to integrate.

- **Target:** `5cdfcba19ff2e68647de703a169de49f3f6bcaae`, verified with `git ls-remote --exit-code origin refs/heads/scratch/lf02-constant-text-and-helper`. Used `git worktree add --detach` at `$PREFIX/tmp/opencode/lf02-re-review-6-5cdfcba`; `git rev-parse HEAD` matched the remote and `git status --porcelain=v1 --untracked-files=all` was empty. The [completed fix handoff](../live-fixes/lf-02-constant-text-and-helper.md#L618-L730) predates the verified push. The before product is `6f235a7`; `git diff --numstat 6f235a7 afb3542` shows that its child `afb3542` adds only the 129-line published re-review 5. The existing before worktree's untracked copy of that review matches the published blob and was left alone.
- **Package base:** `521a22b9997dac17835038c4ead58d0a352f0a36`, independently confirmed by the advertised `scratch/live-fixes-cycle` tip, `git rev-parse 249062b^`, and `git merge-base 521a22b HEAD`; `git merge-base --is-ancestor f4613b0 521a22b` also passed for settled LF01.
- **Authority and scope:** [phase map](../prompts/phase-map.md#L9-L13), [coordinator](../README.md#L486-L584), [intent](../../../INTENT.md#L87-L114), [D-116](../../DECISIONS.md#L2034-L2056), [LF02 acceptance](../live-fixes/lf-02-constant-text-and-helper.md#L55-L66), [frozen `BLOCK-12`/`BLOCK-13` contracts](live-fixes-2026-12-phase-2-re-review-5.md#L35-L75), and the fix handoff's `go, approve D1` with the owner-added `PART I Reading Skills` vector. `BLOCK-1`–`BLOCK-6`, `BLOCK-7`/`BLOCK-8`, `BLOCK-9`, `BLOCK-10`, and `BLOCK-11` remain closed by [re-reviews 1](live-fixes-2026-12-phase-2-re-review.md), [2](live-fixes-2026-12-phase-2-re-review-2.md), [3](live-fixes-2026-12-phase-2-re-review-3.md), [4](live-fixes-2026-12-phase-2-re-review-4.md), and [5](live-fixes-2026-12-phase-2-re-review-5.md), respectively. No finding was reported `NOT REPRODUCED`.

## BLOCK-12 — Closed

Compiled the candidate's additive [`tests/unit.js`](../../../tests/unit.js#L1235-L1267) and [`tests/ocr-helper.js`](../../../tests/ocr-helper.js#L1377-L1409) in memory with `Module._compile`, filtering synchronous registrations to `LF02 BLOCK-12:` and resolving the actual modules from each worktree. Both exited 1 on `6f235a7` at `BLOCK-12 exact context body` / `BLOCK-12 exact Q11 constantText`, with actual `to the other halls after the storm.`; both exited 0 on `5cdfcba`. Independent `core.parsePaste` and exported helper `parseBatch` calls used the literal pastes from the frozen findings and handoff.

The exact candidate yields one comprehension context targeting `[11,12]`, two items sharing its reference with positions `'1'` and `'2'`, and empty flags and warnings. The stems are `First linked question?` and `Second linked question?`; each has `One / Two / Three / Four`. Both item bodies, both textareas, and both `FormData.get('constant_text')` values after visible Load and Skip are exactly `section A English classes were moved\nto the other halls after the storm.`; neither the rubric nor title is present. The same real actions on the deployed helper and exact generated bookmarklet at 1280px and 390px reproduced the truncation on `6f235a7`. No question POST occurred.

All seven named candidate vectors passed on core, helper export and both real products at both widths (28/28 browser Load/Skip runs). `\n` denotes a literal line break in the expected value.

| Frozen input / owner control | Constant Text at Q11 and Q12 |
|---|---|
| Exact `BLOCK-12`: rubric, `SECTION A Comprehension`, lowercase wrapped prose | `section A English classes were moved\nto the other halls after the storm.` |
| `BLOCK-12` without the intervening title | Same two-line body |
| Exact `BLOCK-11`: real title after rubric and lowercase start | `the body starts lowercase.` |
| `BLOCK-11` plus owner-added `PART I Reading Skills` after the section title | `the body starts lowercase.` |
| `BLOCK-12` plus the same `PART I Reading Skills` heading | Same lowercase two-line body as `BLOCK-12` |
| Exact `BLOCK-10`: `SECTION A: Comprehension` above the rubric, sentence-case wrapped prose | `Section A English classes were moved\nto the other halls after the storm.` |
| Exact `BLOCK-10` unwrapped | `Section A English classes were moved to the other halls after the storm.` |

The distinct compositions below do not change the frozen disposition of `BLOCK-12`.

## BLOCK-13 — Closed

Independently recomputing the LF, LF-normalized byte, and SHA-256 triplets on `6f235a7` gave **17/20**: exactly the PHP entry point, helper, and core rows were stale. On `5cdfcba`, all **20/20** match (enumeration below). The three [manifest rows](../../DEPLOYMENT.md#L63-L71), [cache instructions](../../DEPLOYMENT.md#L103-L109), [smoke row](../../DEPLOYMENT.md#L193), and [stop condition](../../DEPLOYMENT.md#L246-L249) agree on `src/parser/core.js?v=2.5.23` then `ocr_helper.js?v=2.4.25`. The smoke row retires core through `2.5.22` and helper through `2.4.24`. The [ordered PHP tags](../../../deployed/admin_questions.php#L1049-L1052), actual [core version](../../../src/parser/core.js#L1-L5), and [helper pin](../../../ocr_helper.js#L1-L8) agree. In authenticated Chromium loads the two candidate URLs were requested once each in that order and returned 200; neither prior URL was requested. The new [handoff's reconciliation](../live-fixes/lf-02-constant-text-and-helper.md#L668-L696) agrees with the independently measured candidate.

## BLOCK-14 — Casing misclassifies a heading and wrapped prose after a consumed title

**Rule and severity.** [LF02 scope lines 25 and 37–38](../live-fixes/lf-02-constant-text-and-helper.md#L22-L38) requires “**only the passage body**” and says section headings “remain dropped and never enter `#constant_text`”; [acceptance line 60](../live-fixes/lf-02-constant-text-and-helper.md#L57-L63) requires both products to fill the field “with that exact body.” [SPEC §3.5 lines 245–247](../../SPEC.md#L245-L247) requires headings to be “discarded and never enter `constant_text`.” Both are ordinary supported pastes. The first vector below introduces a heading leak on a case variation of the accepted owner control. The second still silently loses a line of real body text when the already-supported sentence-case prose is placed after the recognized title. The shared post-title rule makes the wrong decision in both directions; both errors reach two saveable form values, with no flag or parser warning.

**Exact reproduction A**, on the authenticated Add page, no save in flight. Use visible Load for Q11 then Skip for Q12 on each product. Compared with the owner-added stacked-heading control, only `PART` becomes `part`:

```text
PASSAGE I
Read the passage below and answer questions 11 and 12.
SECTION A Comprehension
part I Reading Skills
the body starts lowercase.

11. First linked question? (a) One (b) Two (c) Three (d) Four
12. Second linked question? (a) One (b) Two (c) Three (d) Four
```

**Exact reproduction B** uses the same paste and actions, replacing `part I Reading Skills` and `the body starts lowercase.` with these two lines. Relative to exact `BLOCK-12`, only the initial `s` in the body changes case:

```text
Section A English classes were moved
to the other halls after the storm.
```

| Vector | Required body | Actual `6f235a7` | Actual `5cdfcba` |
|---|---|---|---|
| A — lowercased keyword of the owner-added heading | `the body starts lowercase.` | `the body starts lowercase.` | `part I Reading Skills\nthe body starts lowercase.` |
| B — sentence-case wrapped prose after the real title | `Section A English classes were moved\nto the other halls after the storm.` | `to the other halls after the storm.` | `to the other halls after the storm.` |

The core context, exported helper, both queue records and both native textarea and FormData values agree at each ref on both products at 1280px and 390px. The context still targets `[11,12]`; both numbers, stems, four choices, common reference and positions survived with empty flags/warnings. Zero question POSTs. A becomes correct when only `part` changes back to `PART`. B becomes correct on both refs when only the OCR line break after `moved` is replaced by a space. The exact `BLOCK-10` wrap also stays correct when its own title precedes the rubric. These comparisons distinguish a standalone heading from a complete sentence broken by OCR; they do not rely on guessing whether an isolated `Section A Comprehension` line is prose.

**Cause.** The case-insensitive [section matcher and title guess](../../../src/parser/core.js#L1972-L1983) admit both candidate lines. After stripping `SECTION A Comprehension`, [`stripPassageIntro`](../../../src/parser/core.js#L2014-L2041) has `afterTitle = true` and `afterRubric = false`. At lines 2033–2036, the exception for a lowercase continuation requires `lowerKeyword`: it breaks before `part I Reading Skills`, retaining that heading, but does not break for `Section A English classes were moved`, discarding a genuine body line. The actual context and link steps copy the resulting text to both questions.

**Finite closure contract.** Under the preconditions above, execute exactly A and B. A must produce the one comprehension context `[11,12]` with only `the body starts lowercase.`; B must produce the same target set with exactly the two sentence-case body lines above. In each case, both item bodies, both actual textareas and both `FormData.get('constant_text')` values must equal that body after visible Load/Skip, with the rubric and headings omitted and the exact stems/options, shared reference, positions `'1'`/`'2'`, and empty flags/warnings preserved. Add real-core tests that fail on `5cdfcba` and pass on the fix, and replay the exact cases before/after through the served helper and regenerated bookmarklet at 1280px and 390px with zero question POSTs. Preserve the seven named candidate vectors above (including uppercase stacked `PART`), and keep B's one-line control. Non-goals: arbitrary heading recognition or resolving the previously acknowledged ambiguous isolated title/prose line, changing cloze recognition, key/save behavior, migrating old queues, or a live check.

## Production trace and scenario matrix

The paste is the source of truth on Load. [`scanContexts`](../../../src/parser/core.js#L2138-L2185) strips context-leading structure before [`linkComprehension`](../../../src/parser/core.js#L2527-L2565) assigns `context.text` to each `constantText`. On Load, the [helper](../../../ocr_helper.js#L214-L253) and [bookmarklet](../../../src/ui/ui.js#L997-L1077) store items, index, and a batch ID under `ocrQueue`, with metadata and key bindings stored separately. Skip advances the index and refills the persisted item; neither it nor re-entry reparses the paste. The [manual](../../../ocr_helper.js#L116-L147) and [bookmarklet](../../../src/ui/ui.js#L121-L161) fillers both write `q.constantText || ''` to the [named native field](../../../deployed/admin_questions.php#L803-L808). The dry run checks a queue copy; a live run also checks the native form. Neither can recover a line lost before the item was stored. The highest-risk interaction exercised was a valid rubric and real title next to heading-shaped prose or a second real heading, followed by propagation to both saveable payloads.

| Action | Idle, repeat or re-entry | Pending, rejected or inherited state |
|---|---|---|
| Visible Load / Skip on both products | **Executed:** 10 two-item pastes per product/width on each ref (40 before and 40 candidate: seven frozen and three adversarial/control). Checked queue identity, pointer, both item values/linkage/flags, displayed fields, and actual FormData. Each full paste replaced the prior batch and Skip preserved the new identity. | **Pending parse unreachable:** parse, store and fill are synchronous. **Executed:** on all four candidate surfaces, an empty paste alerted and preserved the existing queue and form; a subsequent valid Load created a fresh batch with the corrected `BLOCK-12` body. |
| Native reload / bookmarklet reactivation | **Executed:** after a fresh corrected Load and Skip, re-entry retained Q12/body and one panel. | **Executed with inherited state:** copied the real before-ref Q12 queue and metadata from each product/width into its candidate context. Re-entry retained the old truncated Q12, with the same batch and index; an explicit fresh Load replaced it. In-place migration is outside scope. |
| Key-only, Clear saved key, dry run / Start | **Executed as acceptance controls:** key-only at Q22, edited fields then Clear, and both E/F selections on both products and widths. The real bookmarklet completed an exact rice dry run, with live IDLE. | **Executed:** Start refused an edited body and a 60,092-byte cloze body and paused on an uncovered governed image. **Inspected only / outside this closure:** successful POST/PRG, overlapping or pending question saves, and cross-tab key changes on this candidate. Previous [independent PRG and draft staging](live-fixes-2026-12-phase-2-re-review-2.md#L63-L66) exercised the unchanged persistence path. |

## Baseline, acceptance and provenance

| Command / LF02 acceptance | Independent result |
|---|---|
| `node tests/runner.js`; `node tests/unit.js`; `node tests/ocr-helper.js` | Node v26.13.0: 87 fixture PASS, 0 FAIL / 0 PENDING / no orphan; 238 unit, 71 helper. The adapter harness evaluates the actual helper and handlers; the unit suite also executes the generated artifact. This round's additions are `+34/−0` in each test file. |
| `node tests/underline-toolbar.js`; `node tests/question-preview.js`; `node tests/math-tool.js`; `node tests/render-markup.js`; `node tests/single-source.js` | 10 / 7 / 26 / 69 / 10 PASS. |
| `node tools/extract-bank.js --check`; `node src/build/build.js --check`; `wc -lc src/bookmarklet.js`; `node --check` | Bank source, anchors, counts and seven hashes match. Build current: 1 LF line / 190,317 B, `javascript:` prefix, no `%HH`. Stripped artifact body, core and helper pass syntax checks. |
| `php tests/php-render.php`; `php tests/admin-question-store.php`; `php tests/cbt-question-order.php`; `php -l` individually for `deployed/*.php` | Both Termux PHP 8.5.12 and `$HOME/tmp/php83-review/php` 8.3.32: 33 renderer, 8 store, 14 ordering; seven clean lints each (`admin_question_store.php`, `admin_questions.php`, `answer_details.php`, `cbt.php`, `cbt_question_order.php`, `render.php`, `subject_display.php`). |
| Failing first (line 59) | `521a22b` core returned undefined for rice Q21/22 and mixed Q11/12/81/82. The base generated bookmarklet displayed all six with blank Constant Text; the base native helper displayed Q21/22 and only the first two mixed items, all blank. The frozen `BLOCK-12` failure on `6f235a7` was replayed separately above. |
| Body routing, drops and staging (lines 60, 63–64) | Candidate walked rice Q21/22, mixed Q11/12/81/82, section 6 Q71–80, and civic Q1–11, 27 displayed items per product per width. Stems, A–D, body, FormData, context positions/references where present, flags and radio matched independent expectations. Civic Q3 and Q8–11 fill only the source bodies; the other six civic items clear the field, with `needsImage` true for Q5/Q6 only. These controls passed; the specific body-only contract fails in `BLOCK-14`. |
| Autosave verification (line 61) | Direct calls to the real `formMatchesQuestion` / `autosaveBlockers` on parsed rice Q21 and cloze Q81 passed for the expected body, returned `form-edited` on changes, and passed 60,000 UTF-8 bytes while rejecting 60,001 with `constant-long`. Through the actual bookmarklet at 1280px, keyed rice dry run completed 2/2, Start blocked an edited rice body and an overlong 60,092-byte cloze body, and a governed `[diagram]` paste with two `needsImage` items and blank Constant Text paused dry and live at Q11. No attempted question POST. |
| Answer Key and manual boundary (lines 62–64) | Both surfaces ticked rice B/C and civic A/C/C/A/B/B/D/D/C/D/A from combined pastes. Key-only `21. D` / `22. A` ticked Q22/A with items, pointer, `batchId` and metadata unchanged, bound to that batch with empty conflicts. Keyless replacement and Clear removed the three key values. Clear preserved edits; the helper cleared the radio and showed `Key cleared.`, while the bookmarklet kept the current selection. Both mapped keyed E and F into D and ticked D. The native helper exposed no dry/live/image-plan controls; real helper tests verify its existing submit marker. |
| Baseline, cap, deployment and safety (lines 65–66) | `git diff --check 521a22b HEAD` and `git diff --check 6f235a7 HEAD` passed. D-116 behavior docs predate implementation at the base. Externalize-first scope and deploy reconciliation pass below. All HTTP verification was on disposable loopback SQLite staging. |

**Provenance.** `git diff --exit-code 521a22b HEAD -- fixtures tests/fixtures` is empty. Browser expectations used [rice](../../../fixtures/expected/sample-comprehension-key.json) and [mixed](../../../fixtures/expected/sample-cloze-mixed.json) synthetic transcriptions checked against their input stems/options and literal bodies, and the [supplied Section 6 table](../../../fixtures/expected/sample-cloze-section6.json) with ten hand-transcribed rows and original gap numbers. `cmp` matched the [civic source](../../../tests/fixtures/regressed-bug-civic.txt) to `$HOME/tmp/regressedBug.txt`, SHA-256 `e5596565801341951aa7865cf66e39b3ee79467aec10e77fb1bd6daca2c561bf`: Q3 uses line 17, Q5/6 the image evidence at lines 31–32, Q8–11 the list at 53–59, and line 86 the key. Stems and options use its existing [transcription](../../../fixtures/expected/regressed-bug-civic.json). The four complete core parses equal `6f235a7` apart from the public version. The new unit/adapter expectations are literal from the frozen inputs; adversarial expected bodies come from the exact lines above.

**Staging commands and limits.** In the three checkouts, ran `OCR_PHONE_STAGING_HOST=127.0.0.1 OCR_PHONE_STAGING_TMP="$HOME/tmp/lf02-r6-<ref>-stage" OCR_PHONE_STAGING_PORT=<port> bash tools/start-phone-staging.sh` for `5cdfcba` (18471), `6f235a7` (18472) and `521a22b` (18473). `chromium-cdp start opencode1` supplied Chromium 157.0.8103.38. The browser probes used isolated contexts, real staging CSRF GET/POST login, and the Add page with visibility-checked clicks on its controls. Script response bytes for parser, helper and artifact matched `git show <ref>:<path>` at all three refs. Activated the actual served artifact with only `javascript:` stripped. CDP recorded zero question POSTs, including on the three Start controls; the POSTs in the stage logs are login redirects. Read-only SQLite `SELECT id FROM questions ORDER BY id` returned only seed ID `101` on each stage. Stopped the three stages with their own `OCR_PHONE_STAGING_TMP` and `tools/stop-phone-staging.sh`; `chromium-cdp stop opencode1` left 9222 down. Physical bookmark installation, Android Brave hardware, live caching/MySQL, and successful or overlapping saves on this candidate were not exercised.

## Externalize-first, deployment and exclusions

Measured `git diff --numstat 521a22b HEAD` and `git diff --numstat 6f235a7 HEAD`, counting LF and bytes directly from `git show <ref>:<file>`. The round diff from `afb3542` has the same production/test changes as the before-ref diff.

| Production file | Base → before → candidate (LF / B); package, round +/− | Responsibility, deployment and direct evidence |
|---|---|---|
| `src/parser/core.js` | 2,637 / 102,091 → 2,721 / 106,390 → 2,729 / 106,800; +100/−8, +13/−5 | Pure OCR parsing and context/body routing. Deploy at site-root `src/parser/core.js`; also inlined into the generated bookmarklet. Real Node core and both browser paste paths executed. |
| `ocr_helper.js` | 131 / 5,221 → 287 / 10,419 → 287 / 10,419; +170/−14, +1/−1 | Site-root manual queue/key/form adapter, delegates parsing to the core. This round changes its core pin only. Actual exports, helper-handler suite, native Add Load/Skip/key checks. |
| `deployed/admin_questions.php` | 1,057 / 62,985 at all three refs; +2/−2, +2/−2 | Deploy as site-root `admin_questions.php`. Narrow wiring: only two script tokens change. Authenticated Add page, ordered requests, and two PHP lints exercise the real entry point. |

**Caps and approvals.** `git diff --numstat HEAD:<archive-path> HEAD:<working-path>` reproduces `archive/live-sources/admin_questions-2026-10-31.php` → `deployed/admin_questions.php` **+99/−88 = +11** (cap +20); `archive/live-sources/cbt-2026-10-31.php` → `deployed/cbt.php` **+78/−37 = +41** (cap +60); `archive/live-sources/answer_details-2026-11-02.php` → `deployed/answer_details.php` **+21/−3 = +18** (cap +30); `archive/live-sources/ocr_helper-2026-11-01.js` → `ocr_helper.js` **+211/−47**, exempt under D-116. No cap exception or new module/include. The [handoff's D1 approval](../live-fixes/lf-02-constant-text-and-helper.md#L620-L624) and [D1 scope](../live-fixes/lf-02-constant-text-and-helper.md#L698-L705) are for these core/helper pin and script-token rotations. The PHP save/validation/CSRF/PRG contract and existing queue/key shapes and stimulus save policy have no round diff.

**Manifest enumeration.** Python extracted the 20 unique rows in [`docs/DEPLOYMENT.md:63–82`](../../DEPLOYMENT.md#L63-L82), including the `(ops)` rows, and compared each LF count, length and `hashlib.sha256` digest with `git show <ref>:<path>` after CRLF normalization. These are the observed candidate triplets; each matched its named row:

```text
deployed/admin_questions.php                      1057  62985  6057fb2ede4220ce387af3f07fccf2d8e6626dd5fd8c00356f56c8593ef912ad
deployed/admin_question_store.php                  113   4918  ff93f0c924159662f843ec83ed9e78c3815dc1549805a8c79a631f702577dc1b
deployed/cbt.php                                  1085  47093  29d734ba18e0737d19a4326e9c0fa2f63b047291935b0a8426f9aff55bde0c96
deployed/cbt_question_order.php                     56   1444  5c0a9b8c125b4a1d72737b3e9a532d6e386c50b7455ba8e1f1df39c122547fb7
deployed/subject_display.php                        12    386  3f8ce0e86787a66d90b8d87fcd0295ac3c7629f899202443068dfd019b044537
deployed/answer_details.php                        268  13672  f8b812f278c2f1982b04a18d150ea50a2fd779d8be818338641d4e67f075e6ea
deployed/render.php                                311  10208  3deed214787b76038158e29d0c97ad1dfd406da4e7b4f22cc8658697c64e8e82
ocr_helper.js                                      287  10419  de46b59e680c0a025a453b1f7c431bda22ab86bab8cafe672c5c33523faf0130
src/parser/core.js                                2729 106800  1f6b55f84cbcf6faa1cfbcc414b14ccc5d17efa7b06d3fbb3e7e0d03b0f68d68
src/underline-toolbar.js                           136   4288  55f3d7f4953e44aac7d911e902b6deb413897e56b35d8669d607e6bab4a47315
src/question-preview.js                           104   3759  472c69fedda6353f5ee1f527b8f5b0591774cd7fd8c837bad1c910268020bec9
src/question-preview.css                          117   2070  dbc136ea6bd26be1363b9ca7f5374e2ae75b68639a1a6bb02107ee672c155ee5
src/math-tool.js                                   660  21427  1cd92542ee44c9736ea06773478032faf3ab0df50f8263e366869dee1ff24719
src/math-tool.css                                  255   4118  fb87dbd9b0654140c3673c338b035a7ea8470274a6485374de8267f54129780f
src/owner-tool/render.js                           449  15377  d930aab35a4f6b3e14e4329af280a1f46ef487f44d40bd2f475f65ecc386fb51
deployed/sql/01-constant-text.sql                   49   1719  7c3666af857f976f444013055e94b2599b85fabf1e050ae08ebda153c5d0cba4
deployed/sql/02-constant-text-rollback.sql          38   1169  09b4293d88f8a4436839ccef740d70e00bbc085c8f49ec60fcc184bfca861d45
deployed/sql/03-english-lexis-structure.sql         82   2728  b7653537170f6e631c8d5715cf9db18052483ea2515d4386bf86c5dd56ce981f
deployed/sql/04-english-lexis-structure-rollback.sql 69  2204  519021bc96c886c39e39a54e6a2db214c2949fc5bb1e0891ead931f1a2740a07
deployed/sql/README.md                              125  5103  1f731a668bbd1f17435949d8e5888c15f06b4bc51bd35f8c73383be356871b5c
```

**Excluded artifacts and scope.** Generated `src/bookmarklet.js` is 1 L / 186,445 B → 1 L / 190,090 B → 1 L / 190,317 B, `+1/−1` in both diffs, candidate SHA-256 `73756fa9b2781e49affd3517a0ee6a301e76777db3542aa1989f998b4dea6ec2`. It is the bookmark-install artifact outside the server manifest; the build inlines the changed core and unchanged `src/ui/ui.js`, `src/bookmarklets/stimulus/autosave.js`, `image-plan.js`, and `save-flight.js`. Ignored `src/bookmarklet.min.js` was not used. The four archived live-origin snapshots named above and the earlier supplied root/snapshot copies of `admin_questions.php`, `cbt.php`, `answer_details.php` and `cbt_practice.php` are outside the product diff. No changes under `archive/`, `fixtures/`, `tests/fixtures/`, `tools/`, `deployed/sql/`, or `release-workspace/`. Remaining package delta: `tests/unit.js` (+384/−0), `tests/ocr-helper.js` (+469/−11 including the earlier D-116 replacements), `docs/DEPLOYMENT.md`, `docs/STATUS.md`, coordinator, phase map, LF02 handoff, the BLOCK-11 prompt/plan/design review, and the six earlier Phase 2 review records (original and re-reviews 1–5).

**Carried `NOTE-1` (non-blocking).** The [coordinator, lines 521–523](../README.md#L521-L523) requires “the test evidence that executes its production path.” The [historical summary](../live-fixes/lf-02-constant-text-and-helper.md#L88-L90) still says “lost the four cloze gaps”; the [base results](../live-fixes/lf-02-constant-text-and-helper.md#L111-L115) and this replay show two missing cloze items out of four total. The independent direct evidence is present, so this historical count does not fail a separate acceptance check.

## Handoff

**Verdict: BLOCK; review complete; commit readiness: not ready to integrate.** `BLOCK-12` and `BLOCK-13` are closed in their second review rounds. `BLOCK-14` is open in its first. This record is the only review-checkout change and remains uncommitted. After separate owner authorization, publish only this record onto `scratch/lf02-constant-text-and-helper` at `5cdfcba`, then run the VM fix session against the single frozen contract above and re-review the next exact pushed candidate.

NEXT COMMAND: @docs/plan/prompts/fix-session.md phase 2 BLOCK-14
