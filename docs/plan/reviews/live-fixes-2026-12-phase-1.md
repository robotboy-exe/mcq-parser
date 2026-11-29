# Live Fixes 2026-12 — Phase 1 Independent Review

- **Date / mode:** 2026-11-29 · original rigorous review, round 1 · OpenCode on Termux.
- **Scope:** [LF01](../live-fixes/lf-01-parser-robustness.md), parser robustness on the deployed manual helper and the stimulus bookmarklet. The [map](../prompts/phase-map.md) resolves Phase 1 to LF01; the candidate package and coordinator mark implementation done, review pending.
- **Exact candidate:** `2407dfbd3ca446743b3f422773983f92be81aa1d`, verified by `git ls-remote --exit-code origin refs/heads/scratch/lf01-parser-robustness refs/heads/scratch/live-fixes-cycle`. Reviewed in a clean detached worktree at that object. The primary checkout and cycle tip are at `6456fcd`; that checkout was not used as the candidate.
- **Reviewed authority:** `INTENT.md`, the coordinator and its externalize-first contract, the package and [Gate 1 B1–B4](../live-fixes/lf-01-gate1-unblock.md), the [PC03 cycle-close deferral](../parser-convergence/pc-03-spaced-initialisms.md#cycle-close-disposition), [PC03 re-review 2](parser-convergence-2026-11-phase-3-re-review-2.md), and [PC08's production handover probes](parser-convergence-2026-11-phase-8.md#independent-boundary-probe-and-scenario-matrix). B2 supersedes the four truncation assertions; the review does not reopen the prior PC03 finding IDs.
- **Verdict: `BLOCK`.** Baseline suites pass. The original civic-list routing and the original uppercase `(see C.)` paste work, but the unchanged civic paste fails Q11 on the manual surface, a named option control still fails, additional supported inputs lose text, and the changed helper still has the old script URL. Five blockers and one required documentation fix are open. LF01 is not review-settled or merge-ready.

## Findings and frozen closure contracts

### BLOCK-1 — The owner sample's answer key reaches native Option D

**Requirement:** LF01 [scope, line 28](../live-fixes/lf-01-parser-robustness.md#L28): “Preserve exact parsing for `tests/fixtures/regressed-bug-civic.txt` Q1–11”; [`docs/SPEC.md:230`](../../SPEC.md#L230) says A–D accept “That option's own text only” and never the “answer key.” This is the required input on a supported Load path, even though the defect also exists on the base.

**Reproduction.** Paste the exact checked-in civic sample into the authenticated Add form's **Load questions** and Skip to Q11. Exported `ocr_helper.js:20–26` and Chromium's `#option_d` (including after reload) both give `I and II 1. A 2. C 3. C 4. A 5. B 6. B 7. D 8. D 9. C 10. D 11. A`, with no flag. Expected `I and II`. Removing just the `OBJECTIVE ANSWERS` footer and its pairs before pasting restores D. `splitRegions` separates the heading, but the remaining pairs fail the single-key-line predicate in `src/parser/core.js:380–399`. The bookmarklet uses `parsePaste` and a section split before question parsing; its actual Load produced clean Q11-D and the exact key separately. The runner's 88 green civic assertions therefore do not cover this leak.

**Closure.** On the full unchanged `tests/fixtures/regressed-bug-civic.txt` (single intact paste with footer), verify in a failing-first regression and a real manual Load/Skip that Q1–11 each have their source stem and A–D and that Q11-D is exactly `I and II`. The footerless control and existing manual divider/key-footer and number-boundary controls retain their values. On the actual generated bookmarklet, Q11-D stays `I and II` and the original 11-entry key still loads. Verify no helper answer-key write, radio preselection, or Constant Text write. Do not add helper key loading or change the queue/POST contract; arbitrary footer formats beyond existing controls are not part of closure.

### BLOCK-2 — A named B2 vector still loses Option C

**Requirement:** LF01 [scope, line 27 and acceptance, line 44](../live-fixes/lf-01-parser-robustness.md#L27) name the updated `tests/unit.js:225–264` vectors and require that “the real A–D boundaries win.” [Gate 1 B2, lines 100–103](../live-fixes/lf-01-gate1-unblock.md#L98) specifically names `Rich in B. vitamins (see`. The candidate assertion at `tests/unit.js:240–241` accepts the wrong A/B and does not assert C/D.

**Reproduction.** Use the B2 input `1. Pick one\nA. Vitamin C.\nB. Rich in B. vitamins (see D.)\nC. other\nD. none`. Core `parsePaste`, exported manual `parseAll`, and both real browser Loads show A=`Vitamin`, B=`Rich in B. vitamins (see D.) C. other`, C=``, D=`none`; flags include `option C missing`. The `(see D.)` filtering (`src/parser/core.js:562–569`) leaves the non-reference `C.` in `Vitamin C.` eligible, and the first-letter selection at `:672–683` does not select the real following C line for this layout. B2 authorizes removing truncation expectations, not asserting misplaced source text as correct.

**Closure.** On this literal four-option layout, both real Loads must show `Pick one` with A–D exactly `Vitamin C.` / `Rich in B. vitamins (see D.)` / `other` / `none`, with no missing-option or duplicate-label flag (the existing short-stem advisory may remain). Assert the exact values in the B2 unit regression and reproduce the failure before fixing. Verify the other three named B2 vectors below and the existing D-91, `(option A. wrong)`, blank-label and spaced-initialism controls. This finding is about the named mixed vector; it does not independently reopen the whole initialism grammar or the archived PC03 closure.

### BLOCK-3 — The same `(see C.)` token still splits options with valid label layouts

**Requirement:** LF01 [goal, line 18 and acceptance, lines 44–45](../live-fixes/lf-01-parser-robustness.md#L18): parenthetical cross-references “inside stems or options do not prematurely split options when real option boundaries exist”; D-91 controls must survive. [`INTENT.md:66–68,88–96`](../../../INTENT.md#L66) preserves single OCR wraps as spaces and case-insensitive option labels. No invalid-input precondition is needed: a complete real A–D set is present in each probe.

**Reproduction and observed values.** All strings below have a complete A–D set; `\n` is an actual input newline. Core and `helper.parseAll` agree with both Chromium Loads for P1, P3 and P4; P2 was also executed through both exported parser paths. These failures have no advisory in the observed vectors.

| ID | Paste | Observed Question / A / B / C / D | Exact expected difference |
|---|---|---|---|
| P1 | `1. Pick the correct answer a. one (see C.) b. two c. three d. four` | `Pick the correct answer` / `one (see` / `two c. three` / `)` / `four` | A=`one (see C.)`, B=`two`, C=`three` |
| P2 | P1 with `(see c.)` | Same field split as P1 | A=`one (see c.)`, B=`two`, C=`three` |
| P3 | `1. Pick the correct answer\nA. one (see\nC.)\nB. two\nC. three\nD. four` | `Pick the correct answer` / `one (see` / `two C. three` / `)` / `four` | A=`one (see C.)`, B=`two`, C=`three` |
| P4 | `1. The best alternative (see\nC.) is\nA. one\nB. two\nC. three\nD. four` | `The best alternative (see` / `one` / `two C. three` / `) is` / `four` | Question=`The best alternative (see C.) is`, B=`two`, C=`three` |

The complete lowercase inline control with the reference removed gives `one/two/three/four`. `optionLabelMatches` at `src/parser/core.js:542–569` filters only its initial candidate set. The later case-insensitive `optionInlineMatches` fallback (`:1470–1477,1571–1580`) can supply or reintroduce candidates without that filter. `parentheticalReference` (`:657–669`) bounds the scan by physical line, so it misses the simple wrap in P3/P4. A separate eight-vector check (see acceptance) proves the basic uppercase same-line path works; it does not cover these interactions.

**Closure.** Freeze P1–P4 (including folded single wraps as shown), the no-reference lowercase inline control, and the original `A. 70 (see C.)` paste. Require exact Question/A–D and no missing-option, false structural or duplicate advisory on these inputs. Reproduce before editing and verify core, exported helper, real native Load and real generated artifact Load, with D-91 baseline green. No general parenthesis parser, new reference vocabulary, multiple-blank-line wrapping, or arbitrary nested notation is required by this finding.

### BLOCK-4 — The region guard loses governed list text at a caption or blank line

**Requirement:** LF01 [scope, line 26](../live-fixes/lf-01-parser-robustness.md#L26): “governed list/body lines inside an active stimulus range cannot be stolen by section-heading heuristics.” This is an explicit intro targeting existing Q8–11, with unchanged questions and key. Leading ranged stimuli are already a supported path (`docs/INVARIANTS.md:228`, baseline leading-stimulus fixtures).

**Reproduction.** In the civic sample (`tests/fixtures/regressed-bug-civic.txt:52–59`), make each change separately; check the core, helper queue metadata, and the actual bookmarklet Constant Text form. The following Q8 state was observed through both real Loads (helper `constantText` is internal; it does not fill the native field):

| ID | Exact change to the owner paste | Observed |
|---|---|---|
| S1 | Replace `I. HIV/AIDS\n    II. Law and order` with `I. HIV/AIDS\n\n    II. LAW AND ORDER`. | `sectionInstruction` becomes `II. LAW AND ORDER`; `constantText` skips the II. line. |
| S2 | Replace `I. HIV/AIDS` with `CIVIC EDUCATION TERMS\n    I. HIV/AIDS` (same indentation as the existing entry). | `sectionInstruction` becomes `CIVIC EDUCATION TERMS\nI. HIV/AIDS`; `constantText` starts at II. |
| S3 | Paste only the substring starting at `Carefully study` (the same full list, Q8–11 and key, no earlier questions). | `constantText` has the list, but `sectionInstruction` contains both the intro and `I. HIV/AIDS`. |

`splitRegions` clears the `inStimulusBlock` body state at a blank and moves an unrecognized heading into the pending structural region (`src/parser/core.js:272–295`). The enumerator exception needs both that state and a matching enumerator. The leading path builds head groups separately (`:198–225,319–330`) while `extractLeadingStimuli` (`:1340–1381`) can independently retain the list, so ownership remains inconsistent. Controls executed in Node: changing only II. to uppercase without the blank retains it; a real `SECTION B` after VII. still governs Q8–11 and leaves the list intact.

**Closure.** Using the original and exactly S1–S3, verify all four targets Q8–11 get the complete seven-entry `constantText` (S1 retains the blank line and case; S2 includes the caption), with the intro removed and no governed body line in heading/instruction regions or `sectionInstruction`. Q7-D remains `Fair play` for the inter-question inputs. Keep the capitalized-without-blank and `SECTION B` controls, Q3 exact body, Q5–6 visual flags, and unchanged native manual form isolation. Require failing-first checks, exact core metadata and real Load evidence (helper queue metadata and bookmarklet DOM). This does not extend to unanchored lists, arbitrary section-heading vocabularies, or LF02 comprehension/cloze mapping.

### BLOCK-5 — The changed helper keeps the previous cache key and disables Load with those bytes

**Requirement:** LF01 [scope, line 29](../live-fixes/lf-01-parser-robustness.md#L29): “rotate `src/parser/core.js` / `ocr_helper.js` version & `?v=` tokens as required if core/helper bytes change.” The handoff pin and core bytes changed; `deployed/admin_questions.php:1050–1051` still requests `ocr_helper.js?v=2.4.14` from the base. Even where release cache purging is performed, that does not satisfy this explicit token requirement.

**Reproduction.** In authenticated disposable Chromium, the real candidate page loaded core `2.5.12`. On just the unchanged helper URL, replay the exact `e7fe12b:ocr_helper.js` bytes (SHA-256 `e5ba62b432d01b72dac3011e9b4616e692f27dd8ba3b28ff12a31f480bee9f5a`). The actual guard at `ocr_helper.js:33–52` displayed `OCR helper disabled: src/parser/core.js reports version 2.5.12 but this helper needs 2.5.11`; `#ocr_load` was absent. Removing the replay restored Load with the fresh helper. This reproduces the stale-response combination, not any claim about actual live cache policy.

**Closure.** Show the two candidate script URLs rotate relative to `src/parser/core.js?v=2.5.11` and `ocr_helper.js?v=2.4.14` in the package base, the served core version and helper pin agree, and the PHP include order remains core then helper. Repeat the real Add page test with the old helper URL primed or replayed: the page must not request that URL and the fresh Load must mount and fill. Pass `php -l`, `node src/build/build.js --check`, and the independently remeasured live-origin cap. Keep the deliberate missing/mismatched-core guard. No CDN configuration, browser-cache purge, release packaging, or live check is required to close this finding.

### FIX-1 — The working deployment manifest still describes the pre-LF01 bytes

**Requirement:** [Coordinator, lines 306–309](../README.md#L306) requires independent verification of measurements and deployment inclusion. [`docs/DEPLOYMENT.md:55–59,92–96`](../../DEPLOYMENT.md#L55) describes checksum-identified files and says to “upload the current bytes.” Rows 63, 70 and 71 match only the package base; candidate lengths/hashes are below. Sections 3/5 and the stale-token guidance (`:103–109,193,249`) still tell the operator to expect core `2.5.11`. This documentation discrepancy is distinct from the runtime token failure. It does not by itself invalidate the executable staging path: release packaging and deployment are separate and explicitly out of LF01 scope (`LF01:36`).

**Closure.** After the fixes, reconcile the three affected working-manifest rows (`deployed/admin_questions.php`, `ocr_helper.js`, `src/parser/core.js`) and their load-order/token references with the actual candidate. Reproduce the current 3 mismatches by computing LF line/byte counts and SHA-256 for those rows, then rerun the same check for the fixed candidate; show those three match and the other seventeen are unchanged and still match. Keep archived/release-workspace snapshots pinned. No ZIP, publishing or live check is needed.

### NOTE-1 — Clarify the strength and identity of the handoff evidence

The coordinator [externalize-first contract, lines 302–305](../README.md#L302) says the handoff reports “the test evidence that executes its production path.” The new tests at `tests/ocr-helper.js:829–852` call real exported `helper.parseAll`; they do not drive the Load button or inspect form fields. The `48 real Load vectors` shorthand in `docs/STATUS.md:26` is inaccurate. `tests/single-source.js:166–219` uses the real generated core, but its parity vector list has no LF01 sample. Actual browser evidence is recorded below; this is not a copied implementation or a second missing behavior finding. The exact failing-first output quoted at `LF01:92` is the `(see C.)` vector, not `(see B.)`.

`LF01:5,42` still uses the original product reference `5e39d69` where the handoff at `:52–53` uses the actual preproduction parent `e7fe12b`. The production bytes match between them, so neither the failing-first probe nor the measurements change. `docs/INVARIANTS.md:225,227` also has two `INV-157` IDs after LF01; keep the original D-112 identity and give the new invariant a unique ID when reconciling the evidence. These are bookkeeping defects, not runtime failures.

## Acceptance coverage and executable commands

Commands ran in the detached candidate worktree:

| Command | Result |
|---|---|
| `node tests/runner.js` | Node `v26.13.0`: 87 PASS, 0 FAIL, 0 PENDING; civic fixture 88 runner assertions. |
| `node tests/unit.js` | 216 PASS, 0 FAIL. The named Vitamin assertion accepts a bad result; see BLOCK-2. |
| `node tests/ocr-helper.js` | 48 PASS; actual helper export and DOM harness, with the two new LF01 cases export-only. |
| `node tests/underline-toolbar.js`, `node tests/question-preview.js`, `node tests/math-tool.js`, `node tests/render-markup.js` | 10 / 7 / 26 / 69 PASS. |
| `node tests/single-source.js` | 10 PASS; real generated artifact, single source and existing parser parity vectors. |
| `node tools/extract-bank.js --check` | Seven output hashes, counts and anchors match. |
| `node src/build/build.js --check`; `wc -l src/bookmarklet.js`; `node -e 'process.stdout.write(require("fs").readFileSync("src/bookmarklet.js","utf8").replace(/^javascript:/,""))' \| node --check` | Current at 182,706 bytes without terminal LF; one line; body syntax passes. |
| `php tests/php-render.php`, `php tests/admin-question-store.php`, `php tests/cbt-question-order.php`; `for file in deployed/*.php; do php -l "$file" \|\| exit; done` | Both Termux PHP 8.5.12 and the local target-series binary `$HOME/tmp/php83-review/php` (8.3.32): 33 / 8 / 14 PASS and 7/7 lint. |
| `git diff --check e7fe12b HEAD` | Exit 0. |

**Failing first:** used `git show <ref>:src/parser/core.js` loaded in a Node `vm` with a CommonJS `module`, then called the real `parsePaste` on the exact owner bytes and `1. This happened in A. D.\nA. 70 (see C.)\nB. 80\nC. 90\nD. 100`. At `5e39d69` and `e7fe12b` the same two failures reproduce: Q8 `sectionInstruction`=`I. HIV/AIDS`, two heading regions, and `constantText` starts at II.; the reference paste has A=`70 (see`, B=`80 C. 90`, C=`)`, D=`100`. At `2407dfb` there is one civic heading region Q1–11 and Q8 has all I–VII; that option paste gives `70 (see C.)` / `80` / `90` / `100`, flags `[]`. Independently verified the before/after behavior, not the chronology of uncommitted implementation tests.

**Provenance and Q1–11 mapping:** `sha256sum tests/fixtures/regressed-bug-civic.txt "$HOME/tmp/regressedBug.txt"` returned the same `e5596565801341951aa7865cf66e39b3ee79467aec10e77fb1bd6daca2c561bf` for each. The source is added in `e7fe12b` (2,403 bytes, no trailing LF); the new `fixtures/expected/regressed-bug-civic.json:3–153` declares `user_sample` and points the runner to it. Compared all eleven exact stems and four options to source text / transcribed JSON. The key was read separately from the original final line, not generated by the parser:

| Q | Source stem and A–D (lines) | Key | Core / generated Load exact? | Helper / manual Load exact? |
|---|---|---|---|---|
| 1 | 4–8 | A | Yes | Yes |
| 2 | 10–14 | C | Yes | Yes |
| 3 | 19–23 | C | Yes | Yes |
| 4 | 25–29 | A | Yes | Yes |
| 5 | 34–38 | B | Yes | Yes |
| 6 | 40–44 | B | Yes | Yes |
| 7 | 46–50 | D | Yes | Yes |
| 8 | 61–65 | D | Yes | Yes |
| 9 | 67–71 | C | Yes | Yes |
| 10 | 73–77 | D | Yes | Yes |
| 11 | 79–83 | A | Yes | D is contaminated (BLOCK-1) |

Q3 body equals line 17 without indentation; Q5/6 have `needsImage: true` and empty Constant Text (source lines 31–32 do not appear in fields). Q8/9/10/11 each get lines 53–59 without indentation or the intro; `sectionInstruction` is source lines 1–2. The bookmarklet rendered three blocks: Q3 text, Q5–6 image, Q8–11 text. With valid metadata and the original key, its real automatic dry run stopped at Q5 after checking four questions, with zero POSTs. The manual form preserved its hand-entered Constant Text sentinel and ticked no radios on Load or Skip; its queue still carries parser metadata.

**B2 and controls:** literal updated vectors from `tests/unit.js:225–265` compare across core and helper: John F. → `Kennedy (see D. note)` / `Adams (option A. wrong)` / `Smith` / `Doe` (pass); Pick one repeat → `value A. B.` / `two (see D. note) B. inside` / `three` / `four` (pass); Vitamin C. → BLOCK-2 (the no-reference version also had the C defect on the base, and is not a new standalone obligation); A. D. → `70 (see C.)` / `80` / `90` / `100` (pass). A separate Node probe used the canonical core, helper export and `vm.runInNewContext` of the exact generated body: each of A/B/C/D after `(see` in the stem and in Option A (eight cases) returned all five expected fields and flags `[]` with a complete vertical A–D set. P1–P4 are the failed nearby layouts, not a failure of those eight cases.

Existing fixture evidence: `git diff --name-status e7fe12b HEAD -- fixtures/ tests/` lists only the new expected civic JSON and the two test programs, so no existing fixture assertions were replaced. The runner's green output includes `spaced-initialism-{ad-stem,bc-stem,cif-stem,inner-option,wrapped}`, `bank-{2021,2022,2023,2024,2025,2026,pre-2026}`, and `anomaly-block{1,2}`. Unit/helper D-91 case/repeat/spacing, blank-C, and `(option A. wrong)` controls ran. The existing fixture passes do not establish parity on unasserted fields.

## Production paths and scenario matrix

- **State ownership:** pasted text is consumed synchronously. The core owns region and boundary selection, attachment and metadata (`src/parser/core.js:228–378,1384–1463,1480–1642,2335–2437`). The manual helper uses `splitQuestions` and direct `parseQuestion` plus `applyStimulusFlags` (`ocr_helper.js:20–26`). The manual UI persists `{items,i}` and form metadata, fills only Question/A–D with no radio tick, and uses `ocrSubmitted` to settle a native POST/redirect (`:59–74,89–130`). It does not load or persist a key and leaves Constant Text alone.
- **Bookmarklet:** builder includes the same core and the unchanged stimulus policy/image/save/UI modules (`src/build/build.js:225–245`). `src/ui/ui.js:93–97,121–171,997–1077` adds batch/key identity, uses the parser's text and image metadata, and renders the native fields; `:1270–1369` binds save and settles/hands over the result. During a save, `busySaving()` protects Load, Skip, and Reset. Real form code and labels were exercised on the actual PHP page. The build/harness alone does not check deployment order or the stale-asset combination.
- **Staging:** `OCR_PHONE_STAGING_TMP=/data/data/com.termux/files/usr/tmp/opencode/lf01-staging-2407dfb OCR_PHONE_STAGING_PORT=18081 bash tools/start-phone-staging.sh`; Chromium CDP (Chromium 157; PHP 8.5.12/SQLite); HTTP staging login with its own CSRF/session via Playwright `page.request`. Read the page's `#ocr_load`, native inputs and localStorage, monitor POSTs, and evaluate the actual `/src/bookmarklet.js` body with the leading `javascript:` stripped. Its HTTP bytes matched the artifact hash below. The cache replay substituted only the old helper response checked against its Git hash. The pending-save probe held and then forwarded the original POST to the real staged PHP endpoint, with no replacement response. Both services were stopped after evidence capture.

| Action | Idle/current | Pending request or asynchronous step | After failure or settlement | State from another product/session |
|---|---|---|---|---|
| Manual Load, Skip, Clear, reload | **Executed:** exact sample, reference and list variants, walk Q1–11, clear/re-paste; compare values before and after reload at Q11. | **Unreachable inside parse:** Load/Skip synchronous; native POST navigates the document. No concurrent manual AJAX path. | **Executed:** empty Load alerted, valid re-paste populated the queue; native success advanced pointer once. | **Executed:** a real 11-answer key left by the bookmarklet remained in storage but did not tick a manual item with the same number. |
| Activate/re-enter bookmarklet; full/key-only Load, Skip/Reset, dry routing | **Executed:** attach real artifact, combined civic Load, all named browser variants, re-enter at civic Q8; key-only `11. D` left current queue unchanged and ticked D; a later full no-key paste cleared the key and Constant Text. | **Executed:** re-entry plus attempted replacement Load during a held real POST left the batch unchanged and disabled Start/Save. Other Skip/Reset interleavings **inspected** via the same guard; dry-stop/Reset evidence is in the artifact unit suite. | **Executed:** image dry-run pause at Q5; key replacement and subsequent full Load; one settled save. Failed parser cases are the findings above, not guessed from test names. | **Executed:** adopt an unbatched manual queue with a well-formed old bookmarklet key; one panel, same pointer, no stale tick. |
| Save a parsed valid reference | **Executed:** one native PRG and one in-place synthetic save on staging. | **Executed:** bookmarklet POST held then released; one pending marker and one request, no replacement, no duplicate POST. Native submit marker/redirect checked on settlement. | **Executed:** both settle once; real PHP rejection not independently replayed for LF01; checked unit rejection/ambiguous handling and the unchanged transport. | **Executed:** manual save explicitly selected B despite the old key's A; the in-place save used its own batch's A, then filled Q2 and ticked C. |
| Open helper with fresh/stale version pair | **Executed:** fresh cold page mounts on exact candidate. | **Inspected:** guarded synchronous script order; no Load controls before helper initialization. | **Executed:** stale replay displays version error and no Load, fresh response restores it. | **Executed:** exact old helper bytes delivered under retained URL while new core loaded (BLOCK-5). No claim about CDN or real cache TTL. |

The two synthetic rows were marked `LF01-review-2407dfb` in the separate SQLite database. A read-only `SELECT ... FROM questions ORDER BY id` found only initial seed #101 and rows #102/#103. Both stored `70 (see C.)` / `80` / `90` / `100` with subject 18, category 4, year 2026 and no image. Native #102 returned HTTP 302 and exact success flash, saved `correct_option=1` and `LF01 native manual passage`, advanced to `i=1` and consumed `ocrSubmitted`. In-place #103 returned `Saved as question #103.`, stored `correct_option=0` and NULL Constant Text, wrote one log entry `[103,1]`, cleared `ocrSaving`, advanced to `i=1`, and rendered Q2/C. No pasted owner or adversarial rows were submitted.

Highest-risk interactions exercised were manual-vs-bookmarklet section handling, final candidate selection after fallback, blank/caption/leading ownership, and old-vs-new adapter bytes. Remaining unverified environments: physical bookmark-manager installation/Brave Android, live server/CDN caching, and native MySQL integration for these parser edits. Browser save failure handling beyond the unit suite and full image-upload autosave were not re-run for this phase. The observed defects do not depend on these deferred checks.

## Externalize-first, deployment and exclusions

**Base and scope:** `8e6fb9c` (implementation) has parent `e7fe12be8906864273a25f75713a2492fbae85dc` (Gate 1 decisions/sample), a child of `2b2e2ab` over product/cycle start `5e39d6990dcdad5b2e449d268c7c52ae8ce96904`. Candidate `2407dfb` merges `8e6fb9c` and `78f4c70` (a docs-only child of `e7fe12b`). The latter contributes changes in `docs/plan/README.md`, four `docs/plan/live-fixes/lf-0{1,2,3,4}-*.md` packages, and `docs/plan/prompts/{fix-session,phase-session,review-session}.md`; `git diff --stat 8e6fb9c HEAD` shows those eight Markdown paths only. The current cycle tip `6456fcd` descends from `78f4c70` and includes a separate NEXT COMMAND docs change. This is recorded as setup history, not LF01 product work. No unrelated worktree edits were present.

**Independent measurements:** `git diff --numstat e7fe12b HEAD`, `git diff --numstat 5e39d69 HEAD`, `git show e7fe12b:<path> | wc -lc`, `wc -lc <path>`, and `sha256sum <path>`. Production numbers were the same against both bases; the test/fixture difference is the Gate 1 copy. B1 records the owner bytes, B2 the exact assertion changes, B3 scratch provisioning, B4 deferred PHP in the implementation environment. No line-cap exception was granted or needed on the reviewed candidate. The initial Gate 1 chat's complete line/byte-plan table is not archived in the package; the table below is independent verification, not inferred owner approval.

| Changed production path | Base L/B → candidate L/B | Package +/− | Candidate SHA-256 | Responsibility / inclusion / executed path |
|---|---:|---:|---|---|
| `src/parser/core.js` | 2,451/92,511 → 2,486/94,394 | +39/−4 | `06cc113b6227e51ae5beef09ce0e15239761ab720f989dc036120d3f90476f35` | Canonical pure parser; `src/parser/core.js` at the site root's `src/parser/`, and bundled by the build. Runner, unit, helper core identity, real page and generated Load. |
| `ocr_helper.js` | 131/5,221 → 131/5,221 | +1/−1 | `8985410c4df17e9ac4a704495f6e49c55f47b547d3f1c46f705797e91e507d45` | Adapter owns Load/queue/native form fill; at site root. Only the core-version pin changed. Export tests and real Add page/PRG exercised. |
| `deployed/admin_questions.php` | 1,057/62,985 → 1,057/62,985 | +1/−1 | `8dbe7551dfbb968020bf647686f271948cf80c66db0a2a45e8afe8311fcf9fd0` | Site-root PHP entry; only core script include token changes. Real HTTP page and PRG, PHP 8.3/8.5 lint, mixed-cache probe. |

There are no new production modules and no new wiring or transaction logic. No PHP form/server contract or storage schema was changed by the diff. Direct blob-to-blob live comparisons with `git diff --numstat HEAD:<archive> HEAD:<working>`: `admin_questions-2026-10-31.php` → `deployed/admin_questions.php` **+99/−88**; `ocr_helper-2026-11-01.js` → `ocr_helper.js` **+55/−47**; controls `cbt-2026-10-31.php` → `deployed/cbt.php` +78/−37 and `answer_details-2026-11-02.php` → `deployed/answer_details.php` +21/−3. All four comparisons use `archive/live-sources/`. There is no current cap breach; carry the original bases and remeasure after the token correction.

**Manifest verification.** Parsed the 20 literal rows at `docs/DEPLOYMENT.md:63–82`, normalized CRLF to LF, counted lines/UTF-8 bytes, and compared SHA-256. Mismatches are exactly the three production rows in the table above; each stale row matches `e7fe12b` instead. The 17 matching rows, in manifest order excluding those three: `deployed/admin_question_store.php`, `deployed/cbt.php`, `deployed/cbt_question_order.php`, `deployed/subject_display.php`, `deployed/answer_details.php`, `deployed/render.php`, `src/underline-toolbar.js`, `src/question-preview.js`, `src/question-preview.css`, `src/math-tool.js`, `src/math-tool.css`, `src/owner-tool/render.js`, and `deployed/sql/{01-constant-text.sql,02-constant-text-rollback.sql,03-english-lexis-structure.sql,04-english-lexis-structure-rollback.sql,README.md}`. This identifies working paths and discrepancies, not a deployment approval.

**Excluded artifacts:**

- `src/bookmarklet.js`: generated, +1/−1, `1 L / 181,588 B` → `1 L / 182,707 B` including LF, SHA-256 `93c7dc37df869924ead2d69af7e4fc3ea2aaf44c26ddc34cf9d7d801bcc65cd4`. Canonical core plus unchanged policy/image/save/UI, published as operator bookmarklet; checked with the real builder and artifact activation. `src/bookmarklet.min.js` was not used.
- Supplied root PHP snapshots (`admin_questions.php`, `answer_details.php`, `cbt.php`, `cbt_practice.php` per `docs/DEPLOYMENT.md:17–23`), `archive/live-sources/` (the four cap snapshots enumerated above), `archive/migration-docs/`, `archive/sql/`, and pinned `release-workspace/` are not LF01 product deltas. `git diff --name-status 5e39d69 HEAD -- archive admin_questions.php answer_details.php cbt.php cbt_practice.php release-workspace deployed/sql` is empty.
- `tests/fixtures/regressed-bug-civic.txt` is the owner sample, governed by the recorded hash, not production code. `fixtures/expected/regressed-bug-civic.json` (+165/−0), `tests/unit.js` (+53/−9), and `tests/ocr-helper.js` (+27/−0) are evidence only. No tools changed. Staging's SQLite database, browser logs and scratch session files are outside the repo and excluded.

## Handoff

**Review status:** original review complete; BLOCK-1 through BLOCK-5 and FIX-1 are open in round 1; NOTE-1 is non-blocking. **Commit readiness:** review record only, uncommitted. Hold LF01 integration and LF02. Publish only this immutable record to `scratch/lf01-parser-robustness` on separate explicit owner authorization, then open the fix Gate 1 from the exact reviewed candidate plus that record. Each blocker or fix must reproduce first and must be independently re-reviewed against its frozen criteria. No package status was edited, and no branch or deployment was advanced by this review.

NEXT COMMAND: @docs/plan/prompts/fix-session.md phase 1 BLOCK-1 BLOCK-2 BLOCK-3 BLOCK-4 BLOCK-5 FIX-1
