# PC07 — Stimulus-First Convergence

- **Status:** done — settled by Phase 7 re-review 3 of `984b2f0` (published `3647783`, `PASS WITH ACCEPTED FINDINGS`, closing `BLOCK-24`/`BLOCK-25` and all `BLOCK-10`–`BLOCK-25`) and fast-forward merged into `scratch/parser-convergence-cycle` from `9afe4f8` (product/test/fixture tree matching `984b2f0`)
- **Phase:** 7
- **Depends on:** PC01–PC03 settled (`scratch/parser-convergence-cycle`) and Gate 1 `go` approved (2026-11-26)
- **Package base:** `9afe4f8` (settled `scratch/parser-convergence-cycle` tip)
- **Implementation branch:** `scratch/pc07-stimulus-first` (isolated worktree `/data/data/com.termux/files/home/projects/ocr-parser-pc07`)
- **Donor snapshot ref:** `ed96b11` (owner-confirmed `D1` 2026-11-26: tracked/rebuilt `ed96b11:src/bookmarklet.js` is `119,555 B` LF SHA-256 `dcde1c25172a59506281d46d3d21d0d0d8750bd8b646f8bc453d5a1dc061c1cc`, `119,554 B` URL without LF `3d8d4ca47917fdc1ece5e2845125e0715de143e6825c610149300a76d9fb3632`, superseding the stale `4fa7d907…` prefix; plus `ed14323` cross-verified PC04 candidate)
- **Rollback reference:** `9afe4f8:src/bookmarklets/key/bookmarklet.js` (also retained built on this branch at `src/bookmarklets/key/bookmarklet.js` until desktop + owner Brave/Android verification and a separate reviewed retirement diff)
- **External gate:** [owner acceptance recorded at cycle close](#cycle-close-device-acceptance): installed `src/bookmarklet.js` checked with ordinary MCQ and image saves
- **Start:** [scratch session prompt](../prompts/stimulus-convergence-scratch.md)

## Approved cycle amendment and row mapping

Per the 2026-11-26 Gate 1 `go` approval under `docs/plan/prompts/stimulus-convergence-scratch.md`:

- Converge on two supported products over single canonical `src/parser/core.js` (`2.5.8`):
  1. deployed manual helper (`ocr_helper.js?v=2.4.11` loaded after `src/parser/core.js?v=2.5.8` by `deployed/admin_questions.php`) — manual paste Load/fill/POST only;
  2. one supported stimulus-first bookmarklet (`src/bookmarklet.js`, built from `core.js` + `src/bookmarklets/stimulus/autosave.js` + `src/bookmarklets/stimulus/image-plan.js` + `src/bookmarklets/stimulus/save-flight.js` + `src/ui/ui.js`) preserving all working features of `ed96b11` (Constant Text routing/clearing, RAM-cached PNG upload, ready-image autosave within an attached row's range, `PAUSED (IMAGE)` pause when uncovered/unranged, `[missing text]` block, single/bulk image picker, key-only load, diagnostics `#ans_diag`, anchored `[diagram]`/`constantText`/leading stimulus extraction, gap recovery) alongside PC01 concurrency/storage/provenance hardening.
- `PC01`–`PC03` stay `done` on `scratch/parser-convergence-cycle`. Unfinished `PC04`–`PC06` stay preserved under `docs/plan/parser-convergence/` and `docs/plan/reviews/` as historical evidence and are mapped below to PC07 gates and carried open findings.

| Unfinished item | Mapping in PC07 | Status at handoff |
|---|---|---|
| `PC04` `BLOCK-10` (`V10`: `25 in the table is the cash deposit.` → `[20, 21, 22]`) | Implemented in `stimulusIntroRangeText` locator termination (`core.js`); frozen check + controls verified across core, helper, key comparator, stimulus, and 3-surface staging Load | **Closed** by Phase 7 review (`5711f96`) |
| `PC04` `BLOCK-11` (`V11`: `25 in the same section.` → `[20, 21, 22, 25]`) | Implemented in `stimulusIntroRangeText` (`same` locator added); frozen check + `V11-ctrl` verified across core, helper, key comparator, stimulus, and 3-surface staging Load | **Closed** by Phase 7 review (`5711f96`) |
| `PC04` `BLOCK-1`–`BLOCK-9` & `[diagram]` marker | Implemented (`[diagram]` / `[[diagram]]`, balanced bracket checks, `N1`–`N5`/`V6`/`V9`/`adv-bank`/`S1`–`S5`/`G1`–`G4`/`V8`/`A1`–`A3`/`R1`, Q18–Q23 explicit precedence) | Covered by unit/runner/staging suites |
| `PC05` anchored inter-question stimulus, leading stimulus, gap recovery, wrap safety | Implemented (`extractAnchoredInterQuestionBlocks`, `extractLeadingStimuli`, `applyStimulusFlags`, `inStimulusBlock`, `inferMissingGapNums`, `MISSING_TEXT_RE` / `MISSING_TEXT_FLAG`); `new-edge-inter-question-{text,diagram}` & `new-edge-image-intro-marker` fixtures | Covered by unit/runner/staging suites |
| `PC06` stimulus image/missing policy & PC01 concurrency/provenance | Implemented in `src/bookmarklets/stimulus/autosave.js` and `src/ui/ui.js` (`constantText`, `constant-long`, `missing-text`, `cacheFileInMemory`, `Text block`/`Image block`, `form.__ocrStimulusCleanup()`, `owner.inFlight`, defensive `ocrSubmitted` delete, corrupted storage normalization, `keyAppliesForQueue()`) | Covered by unit Track 2 & real Chromium staging |
| `PC06` key-only retirement & release bundle | Explicitly **deferred**: `src/bookmarklets/key/bookmarklet.js` remains built (`2.5.8` pin) as comparator & rollback reference until Phase 7 settles, owner accepts desktop + Brave/Android checks, and a separate reviewed retirement diff lands | Open external / follow-up gate |

### Owner-confirmed row-by-row acceptance matrix (`BLOCK-21` / `D1`, 2026-11-26)

| Source row | PC07 outcome & code mapping | Named evidence / gate |
|---|---|---|
| PC04 Failing first & `V10`/`V11` (`BLOCK-10`, `BLOCK-11`) | `src/parser/core.js` (`2.5.8` `stimulusIntroRangeText` verb-predicate termination + `same` locator) | **Closed** by Phase 7 review (`5711f96`); `tests/unit.js`, `tests/ocr-helper.js`, `tests/key-bookmarklet.js`, staging 3-surface Load |
| PC04 Range, false positives, field contract, controls | Balanced `[diagram]`/`[[diagram]]`, `stimulusSingleQuestionRef` endpoint guard (`BLOCK-20`), directional-word predicate (`BLOCK-19`), Q18–Q23 explicit precedence | `fixtures/{inputs,expected}/new-edge-image-intro-marker.{txt,json}`, `tests/unit.js`, `tests/runner.js`, staging Attach & POST (`#124`–`#129` in re-review) |
| PC04/PC05/PC06 Surfaces & safety | Canonical `src/parser/core.js` shared by `ocr_helper.js` (`?v=2.4.11`), `src/bookmarklet.js`, and retained comparator `src/bookmarklets/key/bookmarklet.js`; no PHP wire/schema change (`deployed/admin_questions.php` token-only) | `tests/single-source.js`, `tests/ocr-helper.js`, `tests/key-bookmarklet.js`, `php -l`, `php tests/{php-render,admin-question-store,cbt-question-order}.php`, `node tools/extract-bank.js --check` |
| PC05 Anchored inter-question tails & prior blockers | `extractAnchoredInterQuestionBlocks` (`nextMarker` wrap bound `BLOCK-17`), `extractLeadingStimuli`, `inStimulusBlock`, `applyStimulusFlags`; unanchored `leaders`, incomplete sets, duplicate A–D tails, loose E/F, and ordinary lead-ins stay unextracted | `fixtures/{inputs,expected}/new-edge-inter-question-{text,diagram}.{txt,json}`, `new-edge-anchored-option-wrap.{txt,json}`, `tests/runner.js`, `tests/unit.js`, 3-surface staging Load |
| PC05 Missing text & closed RM01 | `MISSING_TEXT_RE`/`MISSING_TEXT_FLAG` pre-extraction & leading-body propagation (`BLOCK-16`); RM01/D-91/PC03 fixtures preserved | `tests/runner.js`, `tests/unit.js`, `tests/ocr-helper.js` (manual advisory-only), staging missing-text & clean controls |
| PC06 No unintended POST / save lifecycle | `src/bookmarklets/stimulus/save-flight.js` (`ocrSaving` kept on transport/timeout `BLOCK-12`, `owner.inFlight` single-flight + adoption `BLOCK-13`) and `src/ui/ui.js` (`form.__ocrStimulusCleanup()`, `isCurrentGen()` guard + `clearConfirm()` on adoption `BLOCK-23`), `autosaveBlockers` (`missing-text`, `constant-long`) | `tests/unit.js` (source + `built: true`), Chromium CDP + SQLite staging (302+reset, invalid PNG, held manual/draft POST + reinject) |
| PC06 Ready-image autosave & pause/resume (amended) | `src/bookmarklets/stimulus/image-plan.js` + `src/ui/ui.js`: ready attached image autosaves within its range; uncovered/unranged (`BLOCK-14` leading `sourceNum: null`) pauses (`PAUSED (IMAGE)`) before POST until hand save + new Start | `tests/unit.js` (source + `built: true`), Chromium CDP + SQLite staging (`new-edge-image-intro-marker` + leading/trailing pause controls + HTTP GET byte SHA-256 checks) |
| PC06 Image plan & bulk picker | In-tab `imagePlan` + `cacheFileInMemory` (no `localStorage`), cleared on full Load/Reset/reload, kept on key-only Load; bulk picker hidden for 1 block, partial bulk never adopts pending single pick (`BLOCK-15` / `D4`) | `tests/unit.js` (source + `built: true` via `BLOCK-15` fix), Chromium CDP + SQLite staging (partial + ordered 2-file bulk + HTTP byte SHA-256 checks) |
| PC06 Deployed manual helper & key comparator | `ocr_helper.js` remains manual Load/fill/POST only with zero `constant_text`/key/autosave/image-plan behavior; `src/bookmarklets/key/bookmarklet.js` remains built as comparator & rollback ref (`9afe4f8:src/bookmarklets/key/bookmarklet.js`) | `tests/ocr-helper.js`, `tests/key-bookmarklet.js`, `tests/single-source.js`, staging 3-surface Load |
| PC06 Builds, device install & key-only retirement | `src/bookmarklet.js` + `src/bookmarklets/key/bookmarklet.js` 1-line/`--check`/`node --check`/`%HH`-free; **deferred external gates:** desktop bookmark-manager install, owner Brave/Android check, separate reviewed key-only retirement diff, cycle-wide review | `node src/build/build.js --check`, `node src/bookmarklets/key/build.js --check`; device/retirement/cycle gates remain open |

### Donor (`ed96b11`) & key-comparator outcome mapping (`BLOCK-21` / `D1`)

- **Pinned donor artifact (`D1`):** `ed96b11:src/bookmarklet.js` (`119,555 B` LF SHA-256 `dcde1c25172a59506281d46d3d21d0d0d8750bd8b646f8bc453d5a1dc061c1cc`, `119,554 B` URL without LF `3d8d4ca47917fdc1ece5e2845125e0715de143e6825c610149300a76d9fb3632`).
- **Donor delta (`d5a62f0..ed96b11`) mapped to candidate & tests:**
  - Canonical parser (`src/parser/core.js`): `compactExamAcronyms`, `[diagram]`/`[[diagram]]`, `REGION_OPTION`/`inStimulusBlock`, `stimulusIntroRangeText` (`V10` verb predicate + `V11` `same` + `BLOCK-19` directional guard + `BLOCK-20` malformed-year guard), anchored `extractAnchoredInterQuestionBlocks` (`BLOCK-17` wrap-safe), `extractLeadingStimuli`, `applyStimulusFlags` (`BLOCK-14` `sourceNum: null`, `BLOCK-16` leading `[missing text]`), `inferMissingGapNums` — verified by `tests/runner.js` (77), `tests/unit.js` (197), and 9 donor sample checks.
  - Stimulus UI/modules (`image-plan.js`, `save-flight.js`, `autosave.js`, `ui.js`): `#constant_text` fill/clear & 60 KB `constant-long` gate, `cacheFileInMemory` RAM File cache, single/bulk picker (`BLOCK-15` strict `picked[pickIdx]`), ready-image autosave + `PAUSED (IMAGE)` pause/resume, `#ans_diag` diagnostics, PC01 `form.__ocrStimulusCleanup()` + `isCurrentGen()` (`BLOCK-23`), `owner.inFlight` + `ocrSaving` (`BLOCK-12`/`BLOCK-13`), `keyAppliesForQueue()` + `how: 'key-paste'` (`BLOCK-18`) — verified by `tests/unit.js` (`built: true`), `tests/single-source.js`, and Chromium CDP + SQLite staging.
- **Explicitly accounted differences (instead of claiming full parity):**
  1. `bugs.txt:293–307` (`D2` intentional exclusion): Q34 uses dotless inline labels without a complete A–D option set; donor pulls the following shared list onto Q35–Q36, whereas canonical `core.js` intentionally leaves it in Q34's stem so wrapped-option safety holds (`tests/unit.js`, Phase 7 re-review `:137`).
  2. `morebugs2.txt`: candidate emits two unnumbered candidate fragments alongside the 50 numbered questions and identical `T`/`I` groups (Phase 7 re-review `:134`).
  3. Key comparator (`src/bookmarklets/key/entry.js`) vs stimulus (`src/bookmarklet.js`): key comparator hard-stops on `needsImage` (`autosaveBlockers` image gate) and never writes/clears `#constant_text`; stimulus routes `constantText` into `#constant_text`, autosaves `needsImage` questions covered by a ready attachment, and pauses (`PAUSED (IMAGE)`) only when uncovered/unranged (`tests/key-bookmarklet.js` 43 vectors vs `tests/unit.js`).
  4. Physical Android content-URI expiry timing and live desktop/Brave-Android bookmark-manager installation are **deferred external gates** (modelled in `tests/unit.js` via `png.arrayBuffer` rejection; device gate runs after Phase 7 settles and before any retirement diff).

## Failing-first summary

Before `src/parser/core.js` changes on `9afe4f8`:
- `ed14323` failed `V10` (`[20, 21, 22, 25]` instead of `[20, 21, 22]`) and `V11` (`[20, 21, 22]` instead of `[20, 21, 22, 25]`), leaked PC05 inter-question tails (`new-edge-inter-question-text` Q19 option D contained `Use the information below...` with `ct=false`), left `new_sample.txt` Q17–Q18 unextracted, and left Q38 unflagged (`[missing text] placeholder`).
- `9afe4f8` failed `new-edge-image-intro-marker` (`nums=[]`) and had no `[diagram]`, `constantText`, `cacheFileInMemory`, ready-image autosave, or PC05 anchored extraction.

## Implementation changes

- `src/parser/core.js` (`PARSER_VERSION = '2.5.7'`, `2,312 L / 85,791 B`, SHA-256 `f9e88c31…`, `+513/-56` vs `9afe4f8`):
  - `compactExamAcronyms`, balanced `[diagram]`/`[[diagram]]` marker support, `REGION_OPTION`, `inStimulusBlock` (`splitRegions` state preserving multi-line stimulus dialogue such as `Mr. Ganaba:`/`Mr. Katoun:` without false unnumbered splits), `stimulusIntroRangeText` verb-predicate termination (`V10`) and `same` locator (`V11`).
  - Anchored-only `extractAnchoredInterQuestionBlocks` (never deleting unanchored tails such as wrapped Option D `leaders`, skipping malformed brackets and bare `[missing text]` lines without a marker or non-placeholder body), `extractLeadingStimuli`, `applyStimulusFlags(items, leadingStimuli)` (`constantText` vs `needsImage`), `inferMissingGapNums`, and `MISSING_TEXT_RE`/`MISSING_TEXT_FLAG` (`'[missing text] placeholder'`).
- `src/bookmarklets/stimulus/autosave.js` (`593 L`, `+12/-11` vs `9afe4f8`):
  - `formMatchesQuestion` compares `constantText`, `autosaveBlockers` checks `missing-text` and `constant-long` (>60,000 B), labels `Text block` vs `Image block`, and defers ready/uncovered `needsImage` control to per-question pause in `ui.js` (while retaining `HELPER_NAMES` single-source parity).
- `src/ui/ui.js` (`1,650 L`, `+314/-95` vs `9afe4f8`):
  - Preserves donor `ed96b11` `fillForm` `#constant_text` write & clear, RAM-cached File upload (`cacheFileInMemory`), ready-image autosave within attached range, `PAUSED (IMAGE)` per-question pause & resume, bulk picker (>=2 image stimuli), `#ans_diag` failure diagnostics, and full/key-only Load.
  - Adds PC01 hardening: `form.__ocrStimulusCleanup()` (cleans `pollId`, `autoHeartbeat`, `visibilitychange`, `submit`, and `FIELDS` listeners on reinjection), shared `owner.inFlight` disabling concurrent Start/manual Save across reinjections to prevent double-POSTs, defensive `store.del('ocrSubmitted')`, corrupted `localStorage` normalization (`isPlainObject`), and `keyAppliesForQueue()` proving `ansKeyBatch === queue.batchId` before ticking radios.
- `ocr_helper.js` (`127 L / 4,917 B`, SHA-256 `75671c2e…`, `+1/-1` vs `9afe4f8`, cumulative `+51/-45` vs `archive/live-sources/ocr_helper.js`): rotates `EXPECTED_CORE_VERSION = '2.5.7'`; manual Load/fill/POST only, zero `constant_text` reference.
- `src/bookmarklets/key/entry.js` (`596 L`, `+1/-1` vs `9afe4f8`): rotates `EXPECTED_CORE_VERSION = '2.5.7'` on the retained comparator/rollback build.
- `deployed/admin_questions.php` (`1,057 L / 62,878 B`, SHA-256 `33165c0b…`, `+2/-2` vs `9afe4f8`, cumulative `+96/-85` vs `archive/live-sources/admin_questions-2026-10-31.php`): rotates `<script>` tokens to `src/parser/core.js?v=2.5.7` and `ocr_helper.js?v=2.4.10`.
- Generated artifacts (1 line, `%HH`-free, deterministic `--check` + `node --check`):
  - `src/bookmarklet.js`: `1 L / 162,516 B` (`162,515` chars), SHA-256 `803a7c55b985148131c0df8f38f25ea0b748056e1a742590847221960651a437`.
  - `src/bookmarklets/key/bookmarklet.js` (comparator/rollback): `1 L / 93,110 B` (`93,109` chars), SHA-256 `0de81329c44a920f163182dd8241abfa87c4c25ee356a5db3ee171c5c9bef5a7`.
- Fixtures & tests:
  - Added `fixtures/{inputs,expected}/new-edge-image-intro-marker.{txt,json}`, `new-edge-inter-question-text.{txt,json}`, `new-edge-inter-question-diagram.{txt,json}`.
  - Updated `tests/ui-harness.js`, `tests/ocr-helper.js`, `tests/key-bookmarklet.js`, `tests/single-source.js`, and `tests/unit.js`.

## Verification evidence

- Automated Node suites (executed after final code/test edits):
  - `node src/build/build.js --check` & `node src/bookmarklets/key/build.js --check` & `node --check`: PASS (1 line each)
  - `node tests/runner.js`: 76 fixtures — 76 PASS, 0 FAIL, 0 PENDING
  - `node tests/unit.js`: 187 PASS, 0 FAIL
  - `node tests/ocr-helper.js`: 42 vectors PASS
  - `node tests/key-bookmarklet.js`: 43 vectors PASS
  - `node tests/single-source.js`: 15 checks PASS (core/facade identity + real-artifact parity)
  - `node tests/underline-toolbar.js`: 10 vectors PASS
  - `node tests/question-preview.js`: 7 vectors PASS
  - `node tests/math-tool.js`: 26 vectors PASS
  - `node tests/render-markup.js`: 69 checks PASS
  - `node tools/extract-bank.js --check`: OK (7 output hashes match)
- Automated PHP suites (both Termux PHP `8.5.12` and static PHP `8.3.32` at `$HOME/tmp/php83-review/php`):
  - `php -l deployed/*.php`: 7/7 clean syntax on both PHP 8.5.12 and PHP 8.3.32
  - `php tests/php-render.php`: 33 vectors PASS on both
  - `php tests/admin-question-store.php`: 8 checks PASS on both
  - `php tests/cbt-question-order.php`: 14 checks PASS on both (`php tests/cbt-staging.php` requires live/staging MYQL env vars and did not run separately because phone staging runs SQLite shim)
- Disposable Chromium CDP + PHP/SQLite phone staging (`http://127.0.0.1:3027/admin_questions.php`, stopped and wiped afterwards):
  - Script load order verified (`src/parser/core.js?v=2.5.7` before `ocr_helper.js?v=2.4.10`), served bytes SHA-256 matched workspace files, zero page/console errors (`appErrors: []`).
  - 3-surface Load parity (`ocr_helper.js`, real `src/bookmarklets/key/bookmarklet.js`, real `src/bookmarklet.js`) matched on all 10 vectors (`V9`, `V9-ctrl`, `V6`, `V10`, `V11`, `V11-ctrl`, `adv-bank`, `new-edge-image-intro-marker`, `new-edge-inter-question-text`, `new-edge-inter-question-diagram`); manual helper & key comparator left `#constant_text` untouched; stimulus bookmarklet attached PNG -> `Ready`, populated `#constant_text` on `Text block` Q20, and cleared `#constant_text` on standalone questions.
  - End-to-end stimulus autosave PNG multipart upload (`new-edge-image-intro-marker`, Q18–Q23): persisted `#111`–`#116` (`#113`–`#115` Q20–Q22 stored uploaded PNG under `uploads/question-images/*.png`, HTTP 200 GET matched uploaded 69-byte PNG SHA-256 `c17acf9f…`; `#111` Q18, `#112` Q19, `#116` Q23 stayed image-free).
  - End-to-end `constant_text` autosave (`new-edge-inter-question-text`, Q19–Q21): persisted `#117` (NULL), `#118`–`#119` (`Opening stock 4,000\nClosing stock 12,000\nPurchases 17,000`), and loading a subsequent standalone paste cleared `#constant_text` (`""`).
  - Pre-POST gating & concurrency: `[missing text]` disabled Start with 0 POSTs; uncovered `needsImage` saved Q1 (`#120`) and paused before Q2 as `PAUSED (IMAGE)` with 0 POSTs for Q2; delayed in-flight POST + immediate reinjection + concurrent resubmit issued `slowPosts = 1` and settled once (`#121`).

## Handoff

- **Commit:** deferred
- **Closed carried findings:** `BLOCK-10` (`V10`) and `BLOCK-11` (`V11`) closed by Phase 7 initial review ([record](../reviews/parser-convergence-2026-11-phase-7.md)).
- **Phase 7 findings (`BLOCK-12`–`BLOCK-22`, resolved in Fix Notes 1–2 and closed by Phase 7 re-reviews 1–2; see Fix Note 3 and settlement below for `BLOCK-24`–`BLOCK-25`):**

## Phase 7 Fix Note (`BLOCK-12`–`BLOCK-22`, 2026-11-26)

- **Owner Gate 1 decisions (`go, approve D1 D2 D3 D4 D5`):**
  - `D1` (`BLOCK-21`): Owner confirmed `ed96b11` (`src/bookmarklet.js` `119,555 B` LF SHA-256 `dcde1c25172a59506281d46d3d21d0d0d8750bd8b646f8bc453d5a1dc061c1cc`, `119,554 B` URL without LF `3d8d4ca47917fdc1ece5e2845125e0715de143e6825c610149300a76d9fb3632`) is the exact donor artifact, replacing the stale `4fa7d907…` prefix.
  - `D2` (`BLOCK-21`): Owner confirmed `bugs.txt:293–307` (Q34 dotless inline labels leaving the list in Q34's stem rather than extracting onto Q35–Q36) is intentionally excluded under the complete-option precondition so wrapped-option safety stays intact.
  - `D3` (`BLOCK-18`): Stimulus bookmarklet stores `how: 'key-paste'` on `ocrQueue` (matching `key/entry.js`) on deliberate key-only Load of an unbatched manual-helper queue while keeping `batchId` unset so autosave stays blocked (`batch-missing`).
  - `D4` (`BLOCK-15`): Partial bulk Attach associates only the explicitly picked files (`picked[pickIdx]`) and leaves omitted rows as `No image`, never adopting an unattached single-file pending selection.
  - `D5` (`BLOCK-22` & test wiring): Updated `tests/ui-harness.js` and `tests/single-source.js` for the two extracted stimulus modules in exact build order, and rotated core/helper version checks (`2.5.8` / `?v=2.4.11`).

### Failing-first reproduction on `5711f96` (`348e5e1` + review)

- `BLOCK-12`: `node tests/unit.js` failed `transport: pending ocrSaving marker kept` (`ocrSaving` deleted on `Failed to fetch`).
- `BLOCK-13`: `node tests/unit.js` failed after delayed save + reinjection (`status shows Q2 book number 2` — gen-2 queue/UI remained stale at Q1).
- `BLOCK-14`: `node tests/unit.js` failed `leading block preserves sourceNum null` (`1 !== null`).
- `BLOCK-15`: `node tests/unit.js` failed `omitted second block stays No image` (`'Ready' !== 'No image'`).
- `BLOCK-16`: `node tests/unit.js` failed `Q1 carries missing-text flag` (leading shared body missed `MISSING_TEXT_FLAG`).
- `BLOCK-17`: `node tests/unit.js` failed `Q19.D preserves leaders` (`'Undergoing mentorship under prominent political'` !== `'Undergoing mentorship under prominent political leaders'`).
- `BLOCK-18`: `node tests/unit.js` failed `deliberate key Load ticks Q1 Option D` (`false !== true`).
- `BLOCK-19`: `node tests/unit.js`, `tests/ocr-helper.js`, and `tests/key-bookmarklet.js` failed `BLOCK-19 neg excludes cash 25` (`[20, 21, 22, 25] !== [20, 21, 22]`).
- `BLOCK-20`: direct core probe on `…questions 20 to 2023.\n[image]` returned `nums: [20], needsImage: true` instead of `nums: []`.
- `BLOCK-21` & `BLOCK-22`: verified in Gate 1 (`ed96b11:src/bookmarklet.js` SHA-256 `dcde1c25…`, `src/ui/ui.js` 1,650 L with inline image-plan and save-flight state).

### Frozen closure mapping (`BLOCK-12`–`BLOCK-22`)

- `BLOCK-12`: `src/bookmarklets/stimulus/save-flight.js` keeps `ocrSaving` on both transport errors and `AbortError` timeouts, classifies them `ambiguous` (`Unknown. It may have saved. Check the list.`), logs nothing, and prevents manual/Start retries until explicitly cleared; real PHP rejection (`pc07-review-invalid.png`) clears `ocrSaving` and permits valid PNG retry. Verified in `tests/unit.js` (harness + real `src/bookmarklet.js`) and staging (`#102` 1 DB row on 302+reset; `#103` after invalid-PNG rejection control).
- `BLOCK-13`: `src/bookmarklets/stimulus/save-flight.js` + `src/ui/ui.js` suppress stale gen-1 DOM mutations once `owner.gen !== flight.gen`, persist storage advancement against live `ocrQueue`/`ocrSavedLog`, and have gen-2 `attachObserver` sync `queue`, `savedLog`, `batchHistory`, form fields, radio tick, and `#ocr_status` from storage upon settlement. Verified in `tests/unit.js` (harness + real artifact) and staging (`#104` Q1 + `#105` Q2 book 2; delayed-rejection control kept `i=0`, `logLen=0`, Q1 radio `0`).
- `BLOCK-14`: `src/parser/core.js` `applyStimulusFlags` keeps `sourceNum: null` on leading stimuli; `unRangedImageBoundary` pauses dry run and Start at Q1 (`0` POSTs). Verified in `tests/unit.js` (harness + real artifact, including supplied range `1` + PNG and trailing Q2–Q3 controls) and staging (`#106`–`#107`).
- `BLOCK-15`: `src/bookmarklets/stimulus/image-plan.js` `applyBulkPick` reads `picked[pickIdx]` only (`D4`), never adopting `imagePending`. Verified in `tests/unit.js` and staging (partial bulk kept block 2 `No image`, saved `#108`–`#109` with Q2 PNG SHA-256 matching `pc07-bulk-picked.png`, paused at Q3; 2-file control saved `#110`–`#112` with exact distinct PNG SHA-256s).
- `BLOCK-16`: `src/parser/core.js` `applyStimulusFlags` propagates `MISSING_TEXT_FLAG` to affected target items (and owner when unranged) whenever stimulus text matches `MISSING_TEXT_RE`. Verified in `tests/unit.js` (harness + real artifact), `tests/ocr-helper.js` (manual helper writes no `constant_text` and keeps manual flags advisory), and staging (`startDisabled: true`, `posts: 0`, manual `#constant_text` empty).
- `BLOCK-17`: `src/parser/core.js` `extractAnchoredInterQuestionBlocks` stops `extractEnd` at `nextMarker` (plus only trailing markers/intros/tables/captions) so trailing wrapped Option D prose (`leaders`) remains in Option D. Verified by new fixture `fixtures/{inputs,expected}/new-edge-anchored-option-wrap.{txt,json}`, `tests/unit.js`, `tests/ocr-helper.js`, `tests/key-bookmarklet.js`, `tests/single-source.js`, and staging 3-surface Load.
- `BLOCK-18`: `src/ui/ui.js` records `queue.how = 'key-paste'` on deliberate key-only Load of an unbatched queue (`D3`), preserves `how` in `normalizeStoredQueue`, clears `how` on `ans_clear`, keeps `keyAppliesForQueue` false when `how` and `batchId` are absent, and leaves `batchId` unset so `autosaveBlockers` keeps `batch-missing`. Verified in `tests/unit.js` (harness + real artifact) and staging (`initialChecked: false`, `q1Checked: "3"`, `q2Checked: "2"`, `afterSecondReplace: false`, Start blocked with `postsAfterStart: 0`).
- `BLOCK-19`: `src/parser/core.js` `stimulusIntroRangeText` requires clause termination or list continuation after trailing directional words (`below`/`above`/`following`/`only`/`respectively`) following `in <location>`, excluding `…25 in the table above is the cash deposit.` while keeping `…25 in the table above.`. Verified across `tests/unit.js`, `tests/ocr-helper.js`, `tests/key-bookmarklet.js`, `tests/single-source.js`, and staging 3-surface Load.
- `BLOCK-20`: `src/parser/core.js` `stimulusSingleQuestionRef` rejects `questions N` immediately followed by a range/list connector (`to`, `-`, `–`, `—`, `and`, `&`, `,`) before digits, yielding `nums: []` on `…20 to 2023.` while keeping `…20.` (`[20]`) and explicit `[image: 21]`. Verified across `tests/unit.js`, `tests/ocr-helper.js`, `tests/key-bookmarklet.js`, `tests/single-source.js`, and staging 3-surface Load + default Attach.
- `BLOCK-21`: Reconciled `ed96b11` artifact SHA-256 (`D1`) and `bugs.txt` Q34–Q36 (`D2`). Donor feature delta (`d5a62f0..ed96b11`: `core.js` acronym/table/gap/stimulus rules, `ui.js` `#constant_text` write/clear, `cacheFileInMemory`, ready-image autosave, bulk picker, `#ans_diag`) and retained `key`-comparator features (`ansKey`, `how: 'key-paste'`, dry run, active/draft verification, `ocrBatchHistory`, `ocrSavedLog`, `autoLock`, PC01 `owner.inFlight`) are all mapped into `core.js`, `autosave.js`, `image-plan.js`, `save-flight.js`, and `ui.js` and tested across `tests/unit.js`, `tests/runner.js`, `tests/single-source.js`, `tests/key-bookmarklet.js`, and staging; desktop + Brave/Android installation checks remain the explicit post-review external gate before any key-only retirement diff.
- `BLOCK-22`: Extracted `src/bookmarklets/stimulus/image-plan.js` (`394 L / 14,990 B`) and `src/bookmarklets/stimulus/save-flight.js` (`358 L / 15,275 B`), wired into `src/build/build.js` (`276 L / 8,377 B`), reducing `src/ui/ui.js` from `1,650 L` back to `1,196 L / 50,830 B` (DOM mounting/painting and event wiring only). `autosave.js` stays pure policy-only (`single-source.js` 15 checks).

### Externalize-first measurements (base `9afe4f8`) & final artifact hashes

| Production file | `9afe4f8` base L / B | `+/-` vs `9afe4f8` | Final L / B / SHA-256 | Responsibility, build/deploy path & direct test |
|---|---:|---:|---|---|
| `src/parser/core.js` | 1,855 / 65,965 | `+538/-56` | 2,337 / 86,964 / `cf55f29681df927aaf9d5ab9b74fbc82e6a5be557a08b6dec40065745d3f270c` | Canonical pure parser `2.5.8`; site root `src/` & both bookmarklets; `runner.js`, `unit.js`, `ocr-helper.js`, `key-bookmarklet.js`, `single-source.js`, staging. |
| `src/bookmarklets/stimulus/autosave.js` | 592 / 24,853 | `+12/-11` | 593 / 25,277 / `6c5e64eed2cdb0eae541f0fe61e51cd355c77c41c7ae826baf04c70b155a94ee` | Pure autosave/log/blocker policy; inlined by `src/build/build.js`; `unit.js`, `single-source.js`. |
| `src/bookmarklets/stimulus/image-plan.js` | — *(new)* | `+394/-0` | 394 / 14,990 / `4f20509856ba6131bc9a776829021cc969bfe1fc3ee52b35dbc1b498ab71464c` | Image-plan state, RAM File cache, single/bulk picker; inlined by `src/build/build.js`; `ui-harness.js` (`unit.js`), `single-source.js`, staging. |
| `src/bookmarklets/stimulus/save-flight.js` | — *(new)* | `+358/-0` | 358 / 15,275 / `93ee22a25d5a6416f4a2adf6669bb13e278e42338fe9912f9da6aa7ed99c0c3e` | Save transport, `ocrSaving` marker lifetime, `owner.inFlight` & cross-activation settlement; inlined by `src/build/build.js`; `ui-harness.js` (`unit.js`), `single-source.js`, staging. |
| `src/ui/ui.js` | 1,431 / 61,701 | `+254/-489` | 1,196 / 50,830 / `a0882761aee772409cbb0fb8f57e209623e23fc09c33ab29ee9c93afba74c96e` | Stimulus DOM mounting/painting & event dispatch; inlined by `src/build/build.js`; `ui-harness.js` (`unit.js`), real artifact + staging. |
| `ocr_helper.js` | 127 / 4,917 | `+1/-1` *(live `+51/-45`)* | 127 / 4,917 / `ed3c6f2999d5dacf2d3ad97b77e05b1fc370b42ba73a565680dbc6885d6f98ca` | Thin manual adapter (`EXPECTED_CORE_VERSION = '2.5.8'`); site root; `ocr-helper.js`, staging. |
| `src/bookmarklets/key/entry.js` | 596 / 24,700 | `+1/-1` | 596 / 24,700 / `862ae2b6758e2816acbb99922116d5170aff09986416b9e7886786eb733eba4e` | Retained comparator entry (`EXPECTED_CORE_VERSION = '2.5.8'`); inlined by `key/build.js`; `key-bookmarklet.js`, staging. |
| `src/build/build.js` | 272 / 8,028 | `+5/-1` | 276 / 8,377 / `f8a0c2942986686253470e4b67a39884ada906c7f7340af7b79327ef2d9a65e9` | Stimulus bookmarklet builder (not deployed); `single-source.js`, `build.js --check`. |
| `deployed/admin_questions.php` | 1,057 / 62,877 | `+2/-2` *(live `+96/-85`)* | 1,057 / 62,878 / `0601928575893882fd776c244eec5c5653743ef455aff96fe67f6bc1a7794c44` | Site-root native page (`?v=2.5.8` / `?v=2.4.11`); PHP 8.5.12 & 8.3.32 lint, `math-tool.js`, staging. |

- **Excluded generated artifacts:**
  - `src/bookmarklet.js`: `1 L / 170,678 B` (`170,677` B without LF), SHA-256 `9d42d5be3ca9ca8726a941e1a1e906a1ffb4b0abf8323a0db7227d0175887c57`.
  - `src/bookmarklets/key/bookmarklet.js`: `1 L / 94,131 B` (`94,130` B without LF), SHA-256 `b482ec789433f792c905cbe94ae804167e95ecca135082341955f76a52ba015f`.
- **Re-verified baseline & staging after final code/test edits:**
  - `node src/build/build.js --check`, `node src/bookmarklets/key/build.js --check`, `node --check` (both stripped bodies), `wc -l` (`1` each): PASS.
  - Node: `runner.js` **77 PASS** (0 fail/pending), `unit.js` **196 PASS**, `ocr-helper.js` **42 PASS**, `key-bookmarklet.js` **43 PASS**, `single-source.js` **15 PASS**, `underline-toolbar.js` **10 PASS**, `question-preview.js` **7 PASS**, `math-tool.js` **26 PASS**, `render-markup.js` **69 PASS**, `extract-bank.js --check` **OK (7 hashes)**.
  - PHP (8.5.12 & 8.3.32 CLI): `php -l deployed/*.php` **7/7**, `php-render.php` **33 PASS**, `admin-question-store.php` **8 PASS**, `cbt-question-order.php` **14 PASS**.
  - Disposable Chromium 157 CDP + PHP/SQLite staging (`http://127.0.0.1:3031/admin_questions.php`, stopped and wiped afterwards): served `core.js?v=2.5.8` and `ocr_helper.js?v=2.4.11` SHA-256 verified, `BLOCK-12`–`BLOCK-20` + controls + 3-surface parity + served PNG SHA-256s verified (`#102`–`#112`, 0 `pageErrors`).
- **Authorized/next external steps:** independent Phase 7 re-review (`@docs/plan/prompts/review-session.md review phase 7`), then owner desktop and Brave/Android checks of `src/bookmarklet.js` before any separate key-only retirement diff.

## Phase 7 Fix Note 2 (`BLOCK-15`, `BLOCK-21`, `BLOCK-23`, 2026-11-26)

- **Owner Gate 1 decisions (`go, approve D1 D2`):**
  - `D1` (`BLOCK-21`): Owner confirmed the restated row-by-row acceptance matrix and donor (`ed96b11`) / key-comparator outcome mapping recorded above (keeping prior `D1` donor hash `dcde1c25…`/`3d8d4ca4…` and `D2` `bugs.txt:293–307` Q34–Q36 exclusion, accounting explicitly for observed differences and deferred gates).
  - `D2` (`BLOCK-23`): Adopting an in-flight save across bookmarklet reinjection (`saveFlight.attachObserver`) clears batch confirmation (`clearConfirm()`), leaving `#ocr_active_mode` checked (`Mode: ACTIVE. Saved questions go live immediately.`) and `#ocr_confirm_tick` unchecked (`I checked the batch and understand these save live.`) so **Start auto-save** remains disabled until the user explicitly confirms Active or switches to Draft and confirms Draft.

### Failing-first reproduction on `cf64cd1` (`0f07512` + re-review)

- `BLOCK-15`: `tests/unit.js` (`Real generated stimulus bookmarklet artifact passes BLOCK-12 to BLOCK-16, BLOCK-18, and BLOCK-22 flows`) omitted partial/pending and ordered two-file bulk Attach assertions on `built: true`.
- `BLOCK-23`: Added `BLOCK-23: real generated stimulus artifact keeps settlement state consistent after held draft reinjection` (`built: true`) in `tests/unit.js` and ran against unfixed `cf64cd1`:
  `[FAIL] BLOCK-23: real generated stimulus artifact keeps settlement state consistent after held draft reinjection` — `progress shows 1/2: 0/2 · draft` (`Summary: PASS: 196, FAIL: 1`).

### Frozen closure mapping (`BLOCK-15`, `BLOCK-21`, `BLOCK-23`)

- `BLOCK-15`: Added `built: true` partial/pending bulk (`Ready` / `No image`, `PAUSED (IMAGE)`, `0` Q3 POSTs before explicit `#ocr_img_attach_1`, then `COMPLETE` with `pc07-stale-not-attached.png`) and ordered two-file bulk control (`bulk-1.png` / `bulk-2.png`) assertions in `tests/unit.js` running `src/bookmarklet.js`, plus disposable Chromium CDP + PHP/SQLite staging (`#124`–`#126` partial + explicit Attach; `#127`–`#129` ordered control) with HTTP GET served PNG SHA-256 verification. No production code, storage, or picker changes.
- `BLOCK-21`: Added owner-confirmed (`D1`) row-by-row acceptance matrix and donor (`ed96b11`) / key-comparator outcome mapping to `docs/plan/parser-convergence/pc-07-stimulus-first.md`, preserving `D1`/`D2` and accounting explicitly for `bugs.txt` Q34–Q36, `morebugs2.txt`, key-comparator `needsImage`/Constant Text policy differences, and deferred device/retirement gates.
- `BLOCK-23`: `src/ui/ui.js` defines `isCurrentGen = () => myGen === owner.gen`, guards `renderAuto`, `renderOCR`, `showOCR`, `renderImagePlan`, `setResult`, `copyText`, `runDry`, `runAuto` `finally`, and `onFormSubmit` `.then`/`.catch` so retired closures cannot overwrite the live panel, and clears batch confirmation (`clearConfirm()`) when `saveFlight.attachObserver` adopts an in-flight save (`D2`). Rebuilt `src/bookmarklet.js`. Verified by `tests/unit.js` (`built: true`, `197 PASS`) and real held-POST Chromium CDP + PHP/SQLite staging (`#116`–`#117` held draft + reinject + explicit Draft Q2 both `active=0`; `#118`–`#119` held draft + reinject + explicit Active confirmation saving Q2 `active=1`; `#120`–`#121` no-reinjection draft control both `active=0`; `#122`–`#123` `BLOCK-13` manual delayed success; `year=2065` `BLOCK-13` manual delayed invalid-PNG rejection with `0` rows).

### Externalize-first measurements (base `9afe4f8`) & final artifact hashes

| Production file | `9afe4f8` base L / B | `+/-` vs `9afe4f8` | Final L / B / SHA-256 | Responsibility, build/deploy path & direct test |
|---|---:|---:|---|---|
| `src/parser/core.js` | 1,855 / 65,965 | `+538/-56` | 2,337 / 86,964 / `cf55f29681df927aaf9d5ab9b74fbc82e6a5be557a08b6dec40065745d3f270c` | Canonical pure parser `2.5.8`; site root `src/` & both bookmarklets; `runner.js`, `unit.js`, `ocr-helper.js`, `key-bookmarklet.js`, `single-source.js`, staging *(unchanged since `0f07512`)*. |
| `src/bookmarklets/stimulus/autosave.js` | 592 / 24,853 | `+12/-11` | 593 / 25,277 / `6c5e64eed2cdb0eae541f0fe61e51cd355c77c41c7ae826baf04c70b155a94ee` | Pure autosave/log/blocker policy; inlined by `src/build/build.js`; `unit.js`, `single-source.js` *(unchanged since `0f07512`)*. |
| `src/bookmarklets/stimulus/image-plan.js` | — *(new)* | `+394/-0` | 394 / 14,990 / `4f20509856ba6131bc9a776829021cc969bfe1fc3ee52b35dbc1b498ab71464c` | Image-plan state, RAM File cache, single/bulk picker; inlined by `src/build/build.js`; `unit.js` (source + `built: true`), `single-source.js`, staging *(unchanged since `0f07512`)*. |
| `src/bookmarklets/stimulus/save-flight.js` | — *(new)* | `+358/-0` | 358 / 15,275 / `93ee22a25d5a6416f9da6aa7ed99c0c3e` *(full: `93ee22a25d5a6416f4a2adf6669bb13e278e42338fe9912f9da6aa7ed99c0c3e`)* | Save transport, `ocrSaving` marker lifetime, `owner.inFlight` & cross-activation settlement; inlined by `src/build/build.js`; `unit.js` (source + `built: true`), `single-source.js`, staging *(unchanged since `0f07512`)*. |
| `src/ui/ui.js` | 1,431 / 61,701 | `+275/-491` | 1,215 / 51,399 / `b26efcb7ea9d1b36efe29bedfe51e9464d7e27cbc70956e34c66c16e79021ba0` | Stimulus DOM mounting/painting, `isCurrentGen()` guard & `D2` adoption confirmation reset; inlined by `src/build/build.js`; `unit.js` (source + `built: true`), staging. |
| `ocr_helper.js` | 127 / 4,917 | `+1/-1` *(live `+51/-45`)* | 127 / 4,917 / `ed3c6f2999d5dacf2d3ad97b77e05b1fc370b42ba73a565680dbc6885d6f98ca` | Thin manual adapter (`EXPECTED_CORE_VERSION = '2.5.8'`); site root; `ocr-helper.js`, staging *(unchanged since `0f07512`)*. |
| `src/bookmarklets/key/entry.js` | 596 / 24,700 | `+1/-1` | 596 / 24,700 / `862ae2b6758e2816acbb99922116d5170aff09986416b9e7886786eb733eba4e` | Retained comparator entry (`EXPECTED_CORE_VERSION = '2.5.8'`); inlined by `key/build.js`; `key-bookmarklet.js`, staging *(unchanged since `0f07512`)*. |
| `src/build/build.js` | 272 / 8,028 | `+5/-1` | 276 / 8,377 / `f8a0c2942986686253470e4b67a39884ada906c7f7340af7b79327ef2d9a65e9` | Stimulus bookmarklet builder (not deployed); `single-source.js`, `build.js --check` *(unchanged since `0f07512`)*. |
| `deployed/admin_questions.php` | 1,057 / 62,877 | `+2/-2` *(live `+96/-85`)* | 1,057 / 62,878 / `0601928575893882fd776c244eec5c5653743ef455aff96fe67f6bc1a7794c44` | Site-root native page (`?v=2.5.8` / `?v=2.4.11`); PHP 8.5.12 & 8.3.32 lint, `math-tool.js`, staging *(unchanged since `0f07512`)*. |

- **Excluded generated artifacts:**
  - `src/bookmarklet.js`: `1 L / 171,163 B` (`171,162` B without LF), SHA-256 `9b42107e2c17bac24441faaa0c90b3ceaab2c7d04d981fb02c6f7283a22b7275`.
  - `src/bookmarklets/key/bookmarklet.js`: `1 L / 94,131 B` (`94,130` B without LF), SHA-256 `b482ec789433f792c905cbe94ae804167e95ecca135082341955f76a52ba015f` (unchanged).
- **Re-verified baseline & staging after final code/test edits:**
  - `node src/build/build.js --check`, `node src/bookmarklets/key/build.js --check`, stripped `node --check` (both), `wc -l` (`1` each): PASS.
  - Node: `runner.js` **77 PASS** (0 fail/pending), `unit.js` **197 PASS**, `ocr-helper.js` **42 PASS**, `key-bookmarklet.js` **43 PASS**, `single-source.js` **15 PASS**, `underline-toolbar.js` **10 PASS**, `question-preview.js` **7 PASS**, `math-tool.js` **26 PASS**, `render-markup.js` **69 PASS**, `extract-bank.js --check` **OK (7 hashes)**.
  - PHP (8.5.12 & 8.3.32 CLI): `php -l deployed/*.php` **7/7**, `php-render.php` **33 PASS**, `admin-question-store.php` **8 PASS**, `cbt-question-order.php` **14 PASS**.
  - Disposable Chromium 157 CDP + PHP/SQLite staging (`http://127.0.0.1:3051/admin_questions.php`, stopped and wiped afterwards): `loadedScripts` verified (`src/parser/core.js?v=2.5.8`, `ocr_helper.js?v=2.4.11`), `pageErrors: []`, `BLOCK-23` held draft Q1 + reinject + settlement (`progressText: "1/2"`, `liveStatus: "INCOMPLETE — queue resumed at 2 of 2"`, `activeChecked: true`, `confirmChecked: false`, `startDisabled: true`, `unconfirmedPosted: 0`) + explicit Draft Q2 (`#116`/`#117` both `active=0`), Active confirmation path (`#118` `active=0` / `#119` `active=1`), no-reinjection draft control (`#120`–`#121` `active=0`), `BLOCK-13` manual success (`#122`–`#123`) + held invalid-PNG rejection (`0` rows, `i=0`), and `BLOCK-15` partial bulk (`Ready`/`No image`, paused with `0` Q3 POSTs, `#124` none / `#125` bulk `64abf93fb4c1…` / `#126` explicit single `b1ff9c8ea3a7…`) + ordered two-file bulk (`#127` none / `#128` `fce481932ea5…` / `#129` `f8b0314d877c…`), all HTTP GET PNG bytes matched exact SHA-256s.
- **Commit:** deferred *(superseded by Fix Note 3: `d65177b`)*

## Phase 7 Fix Note 3 (`BLOCK-24`, `BLOCK-25`, 2026-11-27)

- **Owner Gate 1 decisions (`go, approve D1 D2`):**
  - `D1`: add the two `built: true` regressions for `BLOCK-24` and `BLOCK-25` to `tests/unit.js` (append-only).
  - `D2`: update the two older tests that still asserted the pre-fix re-arm (`UI key-only Load keeps the queue and image plan`, `UI Track 2: constant_text fill/clear, …`); their subject assertions are unchanged.
- **Target / base:** Phase 7 re-review 2 (`docs/plan/reviews/parser-convergence-2026-11-phase-7-re-review-2.md`, `9585eb6`) on candidate `b2344b1`; package base remains `9afe4f8`.

### Failing-first reproduction on `b2344b1`

- Added both regressions first and ran the suite unchanged: **`PASS: 197, FAIL: 2`**
  - `[FAIL] BLOCK-24: real generated stimulus artifact keeps confirmation cleared through a key-only Load` — `key-only Load disables Start until confirmation` (`false !== true`).
  - `[FAIL] BLOCK-25: real generated stimulus artifact keeps confirmation cleared on a same-page re-activation` — `re-activation clears the confirmation` (`true !== false`).
- Both reproduced through `tests/ui-harness.js` running the tracked `src/bookmarklet.js`, and again independently in the real browser replay below.

### Frozen closure mapping (`BLOCK-24`, `BLOCK-25`)

- `BLOCK-24`: `src/ui/ui.js` Load handler no longer resets the mode/confirmation defaults before parsing. The key-only branch now calls `clearConfirm()` (`:882`) so the correction still updates the retained queue (Q2→D, same `batchId`, same `i`) while leaving the selected mode untouched, the confirmation unchecked and Start disabled; the questions branch (`:914`) and the invalid-paste fallback (`:906`) keep `resetConfirm()`, so a new questions paste and a garbage paste behave exactly as before.
- `BLOCK-25`: the module records same-page ownership before cleanup (`const reactivated = Boolean(form.__ocrStimulusOwner)`, `:19`). A re-activation that resumes an existing batch with no in-flight save now clears confirmation and keeps Active displayed (`:1217–1219`), instead of leaving the fresh checked defaults when `attachObserver` returns `false`. First activation, new paste and page reload are unchanged.
- `D2` test updates: the key-only test now asserts the cleared confirmation/disabled Start and re-ticks before checking the retained queue and image plan; the Constant Text test ticks once after its opening re-injection. No production behavior beyond the two frozen criteria changed.

### Externalize-first measurements (base `9afe4f8`) & final artifact

| Production file | `9afe4f8` base L / B | `+/-` vs `9afe4f8` | Final L / B / SHA-256 | Responsibility, deploy path & direct test |
|---|---:|---:|---|---|
| `src/ui/ui.js` | 1,431 / 61,701 | `+282/-492` *(this session `+7/-1`)* | 1,221 / 51,589 / `9f8885ad078a71234ef85e7cb5fcb629d3ebe5965394fa95f2b5ed89e2d7897d` | Stimulus DOM mount/paint, generation guard, confirmation/mode wiring; inlined by `src/build/build.js`; `unit.js` (source + `built: true`) and staging. |
| `src/parser/core.js` | 1,855 / 65,965 | `+538/-56` | 2,337 / 86,964 / `cf55f29681df…` *(unchanged)* | Canonical parser `2.5.8`; site root and both bookmarklets. |
| `src/bookmarklets/stimulus/{autosave,image-plan,save-flight}.js` | — | *(unchanged this session)* | 593 / 25,277; 394 / 14,990; 358 / 15,275 | Pure policy, image plan, save transport; inlined. |
| `ocr_helper.js` | 127 / 4,917 | `+1/-1` *(live `+51/-45`)* | 127 / 4,917 / `ed3c6f2999d5…` *(unchanged)* | Manual adapter `EXPECTED_CORE_VERSION = '2.5.8'`. |
| `src/bookmarklets/key/entry.js` | 596 / 24,700 | `+1/-1` | 596 / 24,700 / `862ae2b6758e…` *(unchanged)* | Retained comparator entry. |
| `src/build/build.js` | 272 / 8,028 | `+5/-1` | 276 / 8,377 / `f8a0c2942986…` *(unchanged)* | Builder, not deployed. |
| `deployed/admin_questions.php` | 1,057 / 62,877 | `+2/-2` *(live `+96/-85`)* | 1,057 / 62,878 / `060192857589…` *(unchanged)* | Native server page; no PHP change in this session. |

- **Excluded generated artifact:** `src/bookmarklet.js` — 1 LF line, 171,327 B (171,326 B without LF), SHA-256 `a8df911c80828e22378cef62dfee3e40e866c9aa7404b9ed295c79c3bdd5f49a`. `src/bookmarklets/key/bookmarklet.js` unchanged (`1 L / 94,131 B`, `b482ec78…`).
- **No new live-origin additions** (D-71 cap unaffected: no `deployed/*.php` change). Deployment tokens stay `src/parser/core.js?v=2.5.8` and `ocr_helper.js?v=2.4.11`.
- **Tests:** `tests/unit.js` 3,437 → 3,583 L / 154,266 → 162,007 B (`+147/-1`), two new `built: true` regressions plus the two owner-approved `D2` updates.

### Re-verified baseline

- Node: `runner.js` **77 PASS** (0 fail/0 pending), `unit.js` **199 PASS** (0 fail), `ocr-helper.js` 42, `key-bookmarklet.js` 43, `single-source.js` 15, `underline-toolbar.js` 10, `question-preview.js` 7, `math-tool.js` 26, `render-markup.js` 69; `tools/extract-bank.js --check` 7 hashes OK.
- Builders: `node src/build/build.js --check` matches (171,326 B URL), `node src/bookmarklets/key/build.js --check` matches (94,130 B URL), `wc -l` 1 each, stripped-body `node --check` passes.
- PHP: `php-render.php` 33, `admin-question-store.php` 8, `cbt-question-order.php` 14, `php -l deployed/*.php` 7/7 on **8.3.32** and **8.5.8**. (8.5.12 has no published static build for this environment; no PHP file changed.)

### Real browser + staging evidence

- Chrome for Testing **158.0.8127.88** (headless shell, locally provisioned shared libraries and fonts) via CDP, against disposable PHP/SQLite phone staging on `127.0.0.1:3055`, real login and the real native Add form. Served `src/parser/core.js?v=2.5.8`. Staging stopped and the disposable root/DB left outside the repository.
- `BLOCK-24` (year 2083): held Q1 → re-activate → settle (Q1 `#102`, inactive) → key-only Load `1. A / 2. D` → state `{ i: 1, radio: D, active: true, confirm: false, startDisabled: true }`, same `batchId`; unconfirmed Start **0 POSTs**; explicit Draft + tick → single POST without `is_active`, `correct_option=3`, `autosave=1` → Q2 `#103` inactive, log `[Q1 draft, Q2 draft]`.
- `BLOCK-25` (year 2094): held Q1 → settle (Q1 `#104`, inactive) → idle same-page re-activation `gen 0 → 1` keeps `i=1`, Q2/C and the single log, 0 POSTs during activation; state `{ active: true, confirm: false, startDisabled: true }`; unconfirmed Start **0 POSTs**; confirmed Draft → single POST without `is_active`, `correct_option=2` → Q2 `#105` inactive.
- SQLite (read-only): `#102` year 2083 option A inactive, `#103` year 2083 option D inactive, `#104` year 2094 option A inactive, `#105` year 2094 option C inactive.
- Not verified here: physical desktop bookmark installation, owner Brave/Android, and the deferred key-only retirement gate.

- **Commit:** `d65177b` on `scratch/pc07-stimulus-first` (reviewed candidate `984b2f0`; Phase 7 re-review 3 published at `3647783`); reconciled to `done` and fast-forward merged into `scratch/parser-convergence-cycle` from `9afe4f8`.

### Phase 7 re-review 3 settlement & scratch merge (2026-11-27)

- **Verdict:** `PASS WITH ACCEPTED FINDINGS` on target `984b2f0` (published
  `3647783`); `BLOCK-24` and `BLOCK-25` are **closed**, with no new
  `BLOCK`/`FIX` (`BLOCK-10`–`BLOCK-25` all closed). `NOTE-1` (build docs
  omitting the two extracted stimulus modules) remains open documentation and
  `NOTE-2` (stale workflow summaries) is reconciled in this handoff.
- **Merge:** `scratch/pc07-stimulus-first` is fast-forward merged into
  `scratch/parser-convergence-cycle` over `9afe4f8`, with `src/`,
  `ocr_helper.js`, `deployed/`, `fixtures/`, and `tests/` byte-identical to
  reviewed candidate `984b2f0`.
- **Reconciliation:** `PC07` is reconciled to `done` in
  [`../README.md`](../README.md), [`../../STATUS.md`](../../STATUS.md),
  [`../prompts/phase-map.md`](../prompts/phase-map.md), root
  [`../../../AGENTS.md`](../../../AGENTS.md), and this package record. No
  product, test, fixture, generated, or review-evidence file was changed.
- **Next step & deferred gates:** the cycle-wide rigorous review on
  `scratch/parser-convergence-cycle` is now the unblocked next step; desktop +
  owner Brave/Android acceptance of `src/bookmarklet.js` and a separately
  reviewed key-only retirement diff (retiring `src/bookmarklets/key/`) remain
  external/deferred gates. No real-branch integration, deploy, or live action is
  authorized.

### Cycle-wide review fix session (2026-11-27)

- **Authority:** the cycle-wide rigorous review
  [`../reviews/parser-convergence-2026-11-cycle-review.md`](../reviews/parser-convergence-2026-11-cycle-review.md)
  returned `FIX` on target `ed2d071` with 12 `BLOCK` and two `FIX` findings.
  Gate 1 passed with owner command `go, approve D1 D2 D3 D4` (D1 `tests/cbt-staging.php`
  token, D2 test changes, D3 new frozen fixtures, D4 token rotation). No finding
  was `NOT REPRODUCED`. The review record was not edited.
- **Line:** this work sits on the cloud review worktree at `3adf0fe` (parent
  `ed2d071`) as **uncommitted** changes on a chat branch, because this VM cannot
  push the scratch cycle ref. `Commit: deferred`; integration into
  `scratch/parser-convergence-cycle` still requires re-review and a separately
  authorized commit.

#### Failing-first reproduction (unfixed code)

- Parser findings reproduced with the real `src/parser/core.js` and the real
  exported `ocr_helper.parseAll`: `items:[null,20,21]` (`BLOCK-31`), stem
  `…mean and [[diagram: 2 oice?` (`BLOCK-32`), manual Option D
  `Nine units ========` (`BLOCK-34`), `a="Ninety (see"` / `d="note)"` (`BLOCK-36`),
  one collapsed block where two were expected (`BLOCK-30`), a default range for
  `20.50`/`20/06` (`BLOCK-33`), and a dropped caption `[missing text]`
  (`BLOCK-29`).
- The seven new frozen fixtures run against a detached worktree of the unfixed
  commit (`$HOME/tmp/gate1/before`, `3adf0fe` plus the new fixtures):
  **77 PASS / 7 FAIL**, every new fixture failing. On the fixed tree:
  **84 PASS / 0 FAIL / 0 PENDING**.
- `FIX-6` reproduced on disposable staging before the edit: **6 PASS / 1 FAIL**
  (obsolete `src/owner-tool/render.js?v=2.3.3` expectation).

#### Closure matrix

| Finding | Production change | Evidence |
| --- | --- | --- |
| `BLOCK-26` | `src/ui/ui.js`: `adoptStoredProgress`, visibility refresh, saveFlight `syncSharedState`/`logHasSaved`; `save-flight.js` already-saved short-circuit | unit `UI completion…`/`BLOCK-26` test; real two tabs: one row `#3033`, B's Start disabled after A finished, B **0 POSTs**, then a second Start **0 POSTs** |
| `BLOCK-27` | `save-flight.js` + `ui.js` classification of a corrected key, `clearConfirm` on key-only Load | unit test; real two tabs: A refuses the stale key with `The ticked answer does not match the key` and **0 POSTs**, reload refills `D`, then exactly one POST stores `#3034` `correct_option=3`, year 2076, draft |
| `BLOCK-28` | `autosave.js` structural logout classification (no stem matching) | unit `accepts a save whose question mentions the login page`; real save of a stem containing `Administrator Login page`: one POST, `#3035`, second Start **0 POSTs** |
| `BLOCK-29` | `core.js` leading-caption absorption keeps `[missing text]` and its flag | fixture `leading-caption-missing-text`; real Load flags Q20 and Q21, a valid PNG attached, Start still disabled, **0 POSTs** |
| `BLOCK-30` | `core.js` `extractOneAnchoredInterQuestionBlock` loop wrapper + stop before the following intro | fixture `tandem-image-blocks`; real Load plans ranges `20` and `21`, both Q20/Q21 flagged `needsImage` |
| `BLOCK-31` | `core.js` `countedOptionMatches` with head/leading counts | fixture `leading-passage-spaced-initials`; real Load queue `[20,21]`, no null item |
| `BLOCK-32` | `core.js` descending inline-marker removal | fixture `inline-marker-pair`; real Load stem `CR32 What does C. I. F. mean and on this invoice?` |
| `BLOCK-33` | `core.js` `stimulusSingleQuestionRef` decimal/slash guard | fixtures `image-ref-decimal-amount`, `image-ref-slash-date`; real Load leaves the plan range empty for both and posts nothing |
| `BLOCK-34` | `core.js` `withoutManualFooter` in `splitQuestions` (manual adapter entry, not `ocr_helper.js`) | helper test; real manual page replay for a `========` divider and an `=== ANSWER KEY ===` footer: stem intact, `d="Nine units"` |
| `BLOCK-35` | `src/bookmarklets/key/entry.js` `itemNeedsImage` hard stop plus dry-run line | key test; real comparator: dry run blocks, Start alerts, **0 POSTs**, no image row; the clean pair still saves 2 rows |
| `BLOCK-36` | `core.js` `preferPhysicalOptionLines` + `bestOptionCandidate`, gated on `isBareOptionLabel` layouts only | fixture `wrapped-option-d-body-mention`; real Load `a=Ninety (see D. note)`, `b=Eighty`, `c=Seventy`, `d=Sixty`; the three D-91 tests stay green |
| `BLOCK-37` | `save-flight.js` `sameItemText` identity for unbatched queues | unit test; real held POST with a replaced list in a second tab: one row `#3038`, shared queue stays `i=0`, new text intact, no `All 1 questions done` |
| `FIX-5` | `ui.js` `batchMeta`, `storedBatchMeta`/`optionTextFor` fallback for the post-reload label | unit test; real five-row draft run: heading `Batch complete: Accounting / JAMB / UTME / 2080 — 5 questions (#1 to #5) · 5 saved.`, history IDs resolve to 5 rows |
| `FIX-6` | `tests/cbt-staging.php` expects `?v=2.3.4` and asserts the stale token is absent | disposable staging: **7 PASS / 0 FAIL** over real HTTP |

- `FIX-5` needed one further change inside its own contract: the native save is a
  PRG reload, so the completion heading is rendered by a fresh instance whose
  `batchMeta` is empty. `batchLabel()` now falls back to the persisted
  `ocrMeta` (resolved against the current `<select>` options) when both the live
  form and `batchMeta` are incomplete. The earlier real run reproduced the
  defect (`-- Select Subject -- / -- Select Exam Category -- / 2026`), the later
  run passes.

#### Owner-approved test, fixture and token changes

- D1: `tests/cbt-staging.php` now expects `src/owner-tool/render.js?v=2.3.4`
  and that `?v=2.3.3` appears nowhere.
- D2: new/updated tests only — `tests/unit.js` (`BLOCK-26`, `BLOCK-27`,
  `BLOCK-37`, `FIX-5`, login-page save), `tests/ocr-helper.js` (`BLOCK-34`
  footer, version assertion from `CORE.version`), `tests/key-bookmarklet.js`
  (`BLOCK-35` no-POST test, version pins made dynamic), `tests/ui-harness.js`
  (`storageMap` option, exported `sharedStorageMap`). No existing assertion was
  weakened.
- D3: seven new frozen fixture pairs (`input_origin: doc`):
  `leading-caption-missing-text`, `tandem-image-blocks`,
  `leading-passage-spaced-initials`, `inline-marker-pair`,
  `image-ref-decimal-amount`, `image-ref-slash-date`,
  `wrapped-option-d-body-mention`.
- D4: tokens rotate to `src/parser/core.js?v=2.5.9` (version `2.5.9`) and
  `ocr_helper.js?v=2.4.12` (`EXPECTED_CORE_VERSION = '2.5.9'`), including the
  retained key comparator's pin.

#### Per-file additions/deletions from `ed2d071`

| File | +/- | Final | Responsibility | Deployed | Direct production-path test |
| --- | --- | --- | --- | --- | --- |
| `src/parser/core.js` | +105/−16 | 2,426 L / 91,154 B / `2626b181…` | region model, leading caption, tandem blocks, counted options, inline markers, range guard, wrapped-option choice, manual footer | yes (`src/`) | runner 84, helper 43, six real Loads |
| `src/ui/ui.js` | +87/−2 | 1,306 L / 55,061 B | shared-progress adoption, batch metadata, saveFlight wiring | via `src/bookmarklet.js` | unit 204, six real browser checks |
| `src/bookmarklets/stimulus/save-flight.js` | +48/−3 | 403 L / 17,618 B | identity checks for held/queued saves | via `src/bookmarklet.js` | unit, `BLOCK-26/27/37` real runs |
| `src/bookmarklets/stimulus/autosave.js` | +11/−1 | 603 L / 25,760 B | structural logout classification | via `src/bookmarklet.js` | unit, `BLOCK-28` real run |
| `src/bookmarklets/key/entry.js` | +18/−1 | 613 L / 25,499 B | image hard stop, dry-run line, version pin | key comparator build | key 44, `BLOCK-35` real run |
| `ocr_helper.js` | +1/−1 | 127 L / 4,917 B / `15024aa2…` | adapter version pin only | yes (site root) | helper 43, manual replay |
| `deployed/admin_questions.php` | +2/−2 | 1,057 L / 62,878 B / `7adc8ded…` | tokens only (`core.js?v=2.5.9`, `ocr_helper.js?v=2.4.12`) | yes (site root) | `php -l`, staging `FIX-6` |
| `tests/unit.js` | +91/−2 | 1,389→ | approved tests | no | unit 204 |
| `tests/ocr-helper.js` | +20/−1 | — | approved tests | no | helper 43 |
| `tests/key-bookmarklet.js` | +29/−3 | — | approved tests | no | key 44 |
| `tests/ui-harness.js` | +14/−4 | — | `storageMap` support | no | unit 204 |
| `tests/cbt-staging.php` | +2/−1 | — | `FIX-6` token | no | staging 7/7 |
| `src/bookmarklet.js` | +1/−1 | 1 L / 178,213 B URL / `daae12d5…` | rebuilt stimulus artifact | distributed | real browser runs |
| `src/bookmarklets/key/bookmarklet.js` | +1/−1 | 1 L / 97,286 B URL / `b2a3f953…` | rebuilt comparator artifact | distributed | key 44, `BLOCK-35` |

Excluded artifacts: none added. Seven fixture input/expected pairs are new
untracked files under `fixtures/`.

#### Baseline after the fixes

- Node: `runner.js` **84 PASS** (0 fail/0 pending), `unit.js` **204 PASS** (0 fail),
  `ocr-helper.js` 43, `key-bookmarklet.js` 44, `single-source.js` 15,
  `underline-toolbar.js` 10, `question-preview.js` 7, `math-tool.js` 26,
  `render-markup.js` 69; `tools/extract-bank.js --check` OK.
- Builders: both `--check` runs match, `wc -l` 1 each, stripped-body
  `node --check` passes, no CR and no `%HH` escapes.
- PHP 8.3.6 (provisioned locally): `php-render.php` 33, `admin-question-store.php` 8,
  `cbt-question-order.php` 14, `php -l deployed/*.php` 7/7, disposable staging
  `tests/cbt-staging.php` **7 PASS / 0 FAIL**.

#### Real staging and browser evidence

- Disposable PHP/SQLite phone staging on `127.0.0.1:18137`
  (`OCR_PHONE_STAGING_TMP=$HOME/tmp/gate1`), real curl login plus cookie,
  headless Chromium 141.0.7390.37 driven by Playwright 1.56.0, real deployed
  admin page and real native Add form, both rebuilt artifacts executed as the
  bookmarklets are.
- **15 of 15** real browser checks pass: nine parser/manual checks
  (`BLOCK-29`–`BLOCK-34`, `BLOCK-36`) and six save/UI checks (`BLOCK-26`,
  `BLOCK-27`, `BLOCK-28`, `BLOCK-35`, `BLOCK-37`, `FIX-5`). Logs:
  `$HOME/tmp/gate1/parser-evidence.log`, `$HOME/tmp/gate1/save-evidence.log`.
- Rows written to the disposable DB during the evidence (duplicate-guard
  interactions were avoided with a per-run marker salt): `#3033`–`#3037`,
  `#3038`, and the five `FIX-5` IDs. Staging was left running for the owner and
  is outside the repository; no live site, live row, deployment, or push was
  touched.
- Not verified here: desktop bookmark installation, owner Brave/Android
  acceptance, the deferred key-only retirement gate, and a re-review verdict.
  The duplicate guard blocked early evidence attempts that re-used the same
  stem and year; those attempts proved nothing and were re-run with unique
  markers.

- **Re-review required:** every finding above is a fixed `BLOCK`/`FIX`, so the
  cycle-wide review must verify this frozen matrix and the failing-first record
  before any commit or merge.

## Cycle re-review 1 fix session (`BLOCK-27`, `BLOCK-29`, `BLOCK-38`–`BLOCK-41`, 2026-11-28)

- **Authority:** cycle re-review 1
  ([`../reviews/parser-convergence-2026-11-cycle-re-review.md`](../reviews/parser-convergence-2026-11-cycle-re-review.md))
  kept `BLOCK-27`/`BLOCK-29` open in round 2 and opened `BLOCK-38`–`BLOCK-41` in
  round 1, each with a recommended fix. Gate 1 restated the six frozen
  contracts and passed with owner command `go, approve d1 d2` plus an explicit
  commit/push request. No finding was `NOT REPRODUCED`; no contract was widened.
- **Target / line:** reviewed candidate `c5bbbf0` on `scratch/cycle-review-fixes`,
  worked in the cloud review worktree (HEAD `372bd43` is that commit plus the
  published re-review record; `git diff c5bbbf0..HEAD` touched only the review
  record). The fix is committed and pushed on `scratch/cycle-review-fixes` only;
  `Commit: committed on the fix branch`, merge deferred to re-review.

### Gate 1 owner decisions

- `D1`: add failing-first regressions (four UI tests, helper/key/BLOCK-40 vectors)
  and one new frozen fixture pair (`wrapped-option-d-repeat`, `input_origin: doc`).
  No existing assertion was weakened.
- `D2`: rotate the deployment tokens to `src/parser/core.js?v=2.5.10`
  (`PARSER_VERSION = '2.5.10'`) and `ocr_helper.js?v=2.4.13`
  (`EXPECTED_CORE_VERSION = '2.5.10'`, retained key comparator pin included) and
  rebuild both generated bookmarklets.

### Failing-first reproduction (unfixed `c5bbbf0`)

- `BLOCK-27`: `node tests/unit.js` → `UI BLOCK-27: a cross-tab key correction needs
  renewed confirmation before posting` failed (`Start stays disabled until the
  correction is confirmed` = `false`).
- `BLOCK-29`: `node tests/ocr-helper.js` → `manual Load reports the leading-caption
  missing-text advisory` failed with `flags: []` where the core already reports
  `['[missing text] placeholder']`.
- `BLOCK-38`: `node tests/unit.js` → both new `BLOCK-38` tests failed (the stale
  `tab B` Save posted Q1 against the advanced pointer).
- `BLOCK-39`: `node tests/unit.js` failed `the save control is released` (the
  already-saved short-circuit threw before `isCurrentGen`/`flight` existed, so
  `saveInProgress` and the disabled button were never released).
- `BLOCK-40`: `node tests/runner.js` → `[FAIL] wrapped-option-d-repeat` with
  `Q.c "Seventy D) The notation"` / `Q.d "stays in Option D"`; the helper and
  key-comparator vectors failed with the same fields.
- `BLOCK-41`: `node tests/unit.js` → `the replacement list keeps i=0` failed
  (equal text at book number 2 was accepted as the same item).

### Closure mapping

- `BLOCK-27`: `src/ui/ui.js` `adoptStoredProgress` now detects a replaced key or
  conflict list and calls `clearConfirm()`, exactly like the same-tab path; the
  corrected answer posts only after a renewed confirmation.
- `BLOCK-29`: `ocr_helper.js` `parseAll` composes the canonical core calls
  (`applyStimulusFlags(splitQuestions(...).map(parseQuestion), extractLeadingStimuli(...))`),
  so the leading-caption `[missing text]` advisory reaches `#ocr_status` with the
  fields clean and `constant_text` untouched. No parser logic lives in the adapter.
- `BLOCK-38`: `adoptStoredProgress` refreshes the visible form to the adopted
  item, clears confirmation, and returns whether this call moved the pointer;
  `save-flight.js` refuses a manual save that discovers that move before POST
  (`This tab was showing an earlier question...`). The next click is a fresh
  action on the correct item; only its payload advances the queue.
- `BLOCK-39`: `save-flight.js` declares the flight, `owner.inFlight` and
  `isCurrentGen` before any branch and moves the already-saved short-circuit
  inside the existing `try/finally`, so a zero-POST settlement releases
  `saveInProgress`, shows `Saved as question #N.`, advances the pointer and
  leaves Save/Skip usable.
- `BLOCK-40`: `src/parser/core.js` `preferPhysicalOptionLines` keeps an inline
  label that continues the previous selected boundary on the same physical line;
  only a mention before its predecessor (the `BLOCK-36` geometry) still yields to
  the later physical line.
- `BLOCK-41`: `save-flight.js` adds the printed-number comparison to the
  unbatched identity check, keeping `BLOCK-37`'s same-number/different-text
  refusal and the unchanged-list advance.

### Per-file additions/deletions from `c5bbbf0`

| File | +/- | Final L / B / SHA-256 | Responsibility | Deployed | Direct production-path test |
| --- | --- | --- | --- | --- | --- |
| `src/parser/core.js` | +8/−2 | 2,432 / 91,574 / `19ea08ce…` | option-boundary choice, version `2.5.10` | site `src/` | runner 85, helper, key comparator, both real Loads |
| `src/ui/ui.js` | +19/−2 | 1,323 / 56,002 / `7ac89aee…` | shared-progress adoption, confirmation reset, manual-save gating | via `src/bookmarklet.js` | unit 209, real two-tab runs |
| `src/bookmarklets/stimulus/save-flight.js` | +44/−31 | 416 / 18,647 / `cdb3d467…` | flight lifetime, stale-save refusal, item identity | via `src/bookmarklet.js` | unit (`built: true`), real held POSTs |
| `ocr_helper.js` | +6/−2 | 131 / 5,221 / `090a7e22…` | canonical advisory composition + pin `2.5.10` | site root | helper 45, real manual Load |
| `src/bookmarklets/key/entry.js` | +1/−1 | 613 / 25,500 / `bbf84622…` | version pin only | key comparator build | key 45, real comparator Load |
| `deployed/admin_questions.php` | +2/−2 | 1,057 / 62,879 / `4a44c6ea…` | tokens only (`core.js?v=2.5.10`, `ocr_helper.js?v=2.4.13`) | site root | `php -l`, served-token check |
| `tests/unit.js` | +183/−0 | — | four new regressions plus the refusal case | no | unit 209 |
| `tests/ocr-helper.js` | +28/−0 | — | `BLOCK-29`/`BLOCK-40` vectors | no | helper 45 |
| `tests/key-bookmarklet.js` | +13/−0 | — | `BLOCK-40` vector | no | key 45 |
| `fixtures/{inputs,expected}/wrapped-option-d-repeat.*` | new | — | `BLOCK-40` frozen evidence | no | runner 85 |
| `src/bookmarklet.js` | +1/−1 | 1 L / 179,171 B / `cbc3d8e0…` | rebuilt stimulus artifact | distributed | real browser runs |
| `src/bookmarklets/key/bookmarklet.js` | +1/−1 | 1 L / 97,403 B / `56be7edb…` | rebuilt comparator artifact | distributed | key 45, real Load |

Cumulative from cycle base `793cb8f`: `core.js` +764/−65, `ui.js` +385/−493,
`save-flight.js` 416/0 (new module), `key/entry.js` 613/0 (new module).
Live-origin caps hold: `ocr_helper.js` **55/45** and `admin_questions.php`
**96/85** additions from their dated live snapshots (cap 100). Generated
artifacts are excluded from line accounting and reported separately above.

### Baseline after the fixes

- Node: `runner.js` **85 PASS** (0 fail/0 pending, new fixture included),
  `unit.js` **209 PASS**, `ocr-helper.js` 45, `key-bookmarklet.js` 45,
  `single-source.js` 15, `underline-toolbar.js` 10, `question-preview.js` 7,
  `math-tool.js` 26, `render-markup.js` 69; `extract-bank.js --check` OK (7 hashes).
- Builders: both `--check` runs current, `wc -l` 1 each, stripped-body
  `node --check` passes, no CR and no `%HH` escapes.
- PHP 8.3.32 (provisioned in this cloud VM): `php -l deployed/*.php` 7/7,
  `php-render.php` 33, `admin-question-store.php` 8, `cbt-question-order.php` 14.

### Real staging and browser evidence

- Disposable PHP/SQLite phone staging on `127.0.0.1:18161`
  (`OCR_PHONE_STAGING_TMP=$HOME/tmp/gate2`), real login, real deployed admin
  page, both rebuilt artifacts injected as bookmarklets, Chromium 141 headless
  via Playwright 1.56.0. Served `src/parser/core.js?v=2.5.10` before
  `ocr_helper.js?v=2.4.13`.
- `BLOCK-27` (year 2076): after the cross-tab key-only correction to D and a
  hand-ticked D, Start was disabled (`confirm:false`), the click sent **0 POSTs**;
  after renewed Draft confirmation exactly one POST carried
  `correct_option=3` with no `is_active` → `#102`-class draft row (year 2076,
  option 3, inactive).
- `BLOCK-29`: manual Load of the two literal captions shows
  `Check this one: [missing text] placeholder` in `#ocr_status` with clean fields
  and `#constant_text` empty.
- `BLOCK-38` (year 2077): tab A saved Q1 (one row/log, shared `i=1`); tab B still
  showed Q1, its Save **refused with 0 POSTs** and refreshed the form to Q2; the
  next click posted **Q2 only** → rows `#112` Q1/A and `#113` Q2/C, log `[1,2]`.
- `BLOCK-39` (year 2078): Q1 saved once, **Go to** 1 then native Save sent
  **0 POSTs**, left `Saved as question #114.`, pointer `1`, form Q2, Save enabled
  with no page error; the next Save posted Q2 once → `#114`/`#115`, log `[1,2]`.
- `BLOCK-40`: core (`2.5.10`), manual helper, key comparator and stimulus
  artifacts all return A `Ninety`, B `Eighty`, C `Seventy`,
  D `The notation D ) stays in Option D`, no flags.
- `BLOCK-41` (unbatched): A's held POST settled Q1 only (`#116`, year 2085); the
  equal-text Q2/2084 replacement stayed at `i=0` with one log entry.
- SQLite check: exactly six rows for the run's marker salt (`#111`–`#116`), no
  duplicates; zero page errors in every scenario.
- Not verified here: desktop bookmark installation, owner Brave/Android
  acceptance, and the deferred key-only retirement gate.

- **Re-review required:** every finding above is a fixed `BLOCK`, so the
  cycle-wide review must verify this frozen matrix and the failing-first record
  before any merge into `scratch/parser-convergence-cycle`.

## Fix session 4 — cycle re-review 2 (`BLOCK-42`, `BLOCK-43`, `BLOCK-44`)

2026-11-28 · reviewed target `7f9c4a5` on `scratch/cycle-review-fixes` (the local
checkout is `ac5f525` = `7f9c4a5` + the published re-review 2 record) · Gate 1
`go, approve D1 D2 D3` · **Commit:** deferred at handoff, then committed and
pushed on the owner's explicit request on the same package branch.

### Failing-first reproduction

Every finding reproduced on the unfixed tree before any product edit:

- `BLOCK-42`: direct core probe of the literal Q19 paste returned
  `c: 'Seventy (see'`, `d: 'note) D. Sixty'`, `flags: []`; the new
  `wrapped-option-c-mention` fixture failed in the runner (**85 PASS / 1 FAIL**),
  in the manual-helper vector and in the key-comparator vector.
- `BLOCK-43`: the new built-artifact unit regression failed while the saved
  single item stayed in the form (`posts.length` grew on the repeat press).
- `BLOCK-44`: the new two-tab built-artifact regression failed with
  `actual='rr2-q1-only.png'` — the Q1 upload survived adoption to Q2.

### Closure mapping

- `BLOCK-42`: `src/parser/core.js` `preferPhysicalOptionLines` keeps the
  `BLOCK-40` same-line inline boundary, but a new `bracketedMention` test puts a
  label inside same-line parentheses back in the option text, so the real
  physical `D.` line wins. `BLOCK-36` (mention before its predecessor), the
  no-mention, mention-after-D, out-of-order `A/D/B/C` and `BLOCK-40`
  `D)`/`D )` controls all still pass.
- `BLOCK-43`: `src/ui/ui.js` `showOCR` clears the item fields when a loaded list
  has no current item, and a click-time refusal on the Save control states
  `Every question in this list is done. Load a new paste or Reset Queue to add
  another.` before native validation can swallow the click;
  `save-flight.js` re-checks the exhausted queue at transport time so no request
  is made. The retained form is never posted as a fresh manual question, and a
  list-free page or Reset Queue keeps hand entry working.
- `BLOCK-44`: `src/ui/ui.js` `fillForm` compares the displayed item's printed
  number and stem and, on a change, clears `question_image`, `answer_video` and
  `answer_explanation` through the shared save-flight clear, so a stale tab's
  native upload and explanation never reach the adopted item. In-RAM image-plan
  rows are untouched, and the current item's own upload still posts.

### Per-file additions/deletions from `7f9c4a5`

| File | +/- | Final L / B / SHA-256 | Responsibility | Deployed | Direct production-path test |
| --- | --- | --- | --- | --- | --- |
| `src/parser/core.js` | +23/−4 | 2,451 / 92,511 / `97cf35f5…` | wrapped-set mention boundary, version `2.5.11` | site `src/` | runner 86, helper 46, key 46, both real Loads |
| `src/ui/ui.js` | +46/−1 | 1,368 / 58,092 / `81fcbc45…` | item-change transient clear, finished-list reset/refusal | via `src/bookmarklet.js` | unit 212 (`built: true`), real single-item and two-tab runs |
| `src/bookmarklets/stimulus/save-flight.js` | +8/−0 | 424 / 19,200 / `0c9b172d…` | exhausted-queue transport refusal | via `src/bookmarklet.js` | unit (`built: true`), real Save replay |
| `ocr_helper.js` | +1/−1 | 131 / 5,221 / `e5ba62b4…` | pin `2.5.11` only | site root | helper 46, real manual Load |
| `src/bookmarklets/key/entry.js` | +1/−1 | 613 / 25,500 / `483fffc9…` | pin `2.5.11` only | key comparator build | key 46, real comparator Load |
| `deployed/admin_questions.php` | +2/−2 | 1,057 / 62,879 / `ce42ee62…` | tokens only (`core.js?v=2.5.11`, `ocr_helper.js?v=2.4.14`) | site root | `php -l`, served-token check |
| `tests/unit.js` | +156/−0 | — | `BLOCK-42` core/full-paste, `BLOCK-43`, `BLOCK-44` regressions | no | unit 212 |
| `tests/ocr-helper.js` | +16/−0 | — | `BLOCK-42` manual vector | no | helper 46 |
| `tests/key-bookmarklet.js` | +13/−0 | — | `BLOCK-42` comparator vector | no | key 46 |
| `fixtures/{inputs,expected}/wrapped-option-c-mention.*` | new | — | `BLOCK-42` frozen evidence | no | runner 86 |
| `src/bookmarklet.js` | +1/−1 | 1 L / 181,567 B / `a70238f6…` | rebuilt stimulus artifact | distributed | real browser runs |
| `src/bookmarklets/key/bookmarklet.js` | +1/−1 | 1 L / 97,964 B / `669607bf…` | rebuilt comparator artifact | distributed | key 46, real Load |

Cumulative from cycle base `793cb8f`: `core.js` +783/−65, `ui.js` +431/−494,
`save-flight.js` 424/0 (new module), `key/entry.js` 613/0 (new module).
Live-origin caps hold: `ocr_helper.js` **22/318** and `admin_questions.php`
**2/2** additions against their dated live snapshots (cap 100). Generated
artifacts are excluded from line accounting and listed separately above.

### Baseline after the fixes

- Node v24.22.1: `runner.js` **86 PASS** (0 fail/0 pending, new fixture
  included), `unit.js` **212 PASS**, `ocr-helper.js` 46, `key-bookmarklet.js` 46,
  `single-source.js` 15, `underline-toolbar.js` 10, `question-preview.js` 7,
  `math-tool.js` 26, `render-markup.js` 69; `extract-bank.js --check` OK (7 hashes).
- Builders: both `--check` runs current, `wc -l` 1 each, stripped-body
  `node --check` passes, no CR and no `%HH` escapes, `git diff --check` clean.
- PHP 8.3.14 static (provisioned in this cloud VM): `php -l deployed/*.php` 7/7,
  `php-render.php` 33, `admin-question-store.php` 8, `cbt-question-order.php` 14,
  `cbt-staging.php` 7/7 against the real disposable route.

### Real staging and browser evidence

Disposable `php -S`/SQLite phone staging on `127.0.0.1:18139`, real login, the
real deployed admin page, both rebuilt artifacts injected, Chromium **157.0.8103.38**
via `playwright-core` 1.65.1. **33/33 checks pass.**

- `BLOCK-42`: the served page reports core `2.5.11`; manual Load and the
  stimulus and comparator artifacts all show `What was agreed in A. D.`,
  `Ninety` / `Eighty` / `Seventy (see D. note)` / `Sixty`, no advisory, and
  `Question 1 of 3 (book number 19)`. The review's Q19 block includes no
  leading head, so the `[20,21]` range is proven through the real helper module
  (`helper.parseAll` → items 20/21 carry `stimuli[0].nums = [20, 21]`) and the
  fixture, not by a browser control. Every native Load strips the printed `19.`
  from `question_text`, exactly as the review noted for the prior round.
- `BLOCK-43` (2089): one native Save → 1 POST, row `#114`, `i=1`, form cleared;
  **Go to** book 1 refilled the saved item; Save sent **0 POSTs** (`Saved as
  question #114.`, one log entry, form cleared); pressing Save again sent
  **0 POSTs**, showed `Every question in this list is done…`, and left Save
  enabled with no page error.
- `BLOCK-44` (2088): tab A saved Q1 (`#115`, option A, active, no media); tab B
  still visibly showed Q1 with `rr2-q1-only.png` and
  `Only Q1 uses this explanation.` selected. Tab B's stale Save sent
  **0 POSTs**, showed the `moved on` refusal, filled Q2, left the file input
  with **0** files and the explanation empty; its next Save posted Q2 once
  (`#116`, option C, active) with `question_image_path` **NULL** and
  `answer_explanation` **NULL**.
- Current-item manual upload control (2087): the same tab's own 73-byte PNG and
  explanation posted together (`#117`, option B, active,
  `uploads/question-images/….png`, SHA-256 `97a3a410…`), and both fields cleared
  after the save.
- Not verified here: desktop bookmark installation, owner Brave/Android
  acceptance, simultaneous arbitration in separate processes, and the deferred
  key-only retirement gate.

### Owner decisions

- `D1` (approved): one new fixture pair plus appended regressions in the unit,
  helper and comparator suites.
- `D2` (approved): version rotation to `2.5.11` / `2.4.14` and both artifact
  rebuilds.
- `D3` (approved): Save refuses while a loaded list is finished; a fresh paste or
  Reset Queue restores hand entry.

**Re-review required:** all three findings are fixed `BLOCK`s, so the frozen
matrix and the failing-first record must be verified before any merge into
`scratch/parser-convergence-cycle`.

## Fix session 5 — cycle re-review 3 (`BLOCK-44`, `FIX-7`)

2026-11-28 · target `dd3c39a` on `scratch/cycle-review-fixes` (local HEAD is
`d5beaaa` = that target + the published re-review 3 record; the product/test tree
is byte-identical to `dd3c39a`) · Gate 1 `go, approve D1` · **Commit:** deferred
at handoff, then committed and pushed on the owner's explicit request on the
same package branch.

### Failing-first reproduction

- `BLOCK-44` (round 2, remaining criterion): the generated-artifact test
  (`tests/unit.js`, `built: true`, two tabs on one storage map) failed
  `the adopted heading names the pending question` with
  `actual='Question 1 of 2 (book number 1)'`,
  `expected='Question 2 of 2 (book number 2)'` — **211 PASS / 1 FAIL**.
- Same defect on the real page: the two-tab Chromium replay failed
  `adopted status names Q2` and `held status names Q2`, both reading
  `Question 1 of 2 (book number 1)` while the Q2 stem was displayed and its POST
  was held — **23/25 checks**, the two failures being exactly the frozen label
  check.
- `FIX-7`: the manifest parity script reported **3 stale rows of 20** (admin,
  root helper, core) and the token scan found `?v=2.5.10` / `?v=2.4.13` in four
  current-facing places.

### Closure mapping

- `BLOCK-44`: `src/ui/ui.js` `adoptStoredProgress` adopts the shared pointer,
  sets `last` and fills the form; it now also calls `renderOCR()` and `tick()`,
  so `#ocr_status` and `#ans_msg` name the item the tab is showing at the same
  moment the form does. The zero-POST stale refusal, the media/explanation
  clearing, the row/log outcomes and the two-item `BLOCK-39` control are
  unchanged; no message text, storage shape or server contract changed.
- `FIX-7`: `docs/DEPLOYMENT.md` now records the candidate bytes and the current
  tokens for `deployed/admin_questions.php` (`ce42ee62…`), `ocr_helper.js`
  (`e5ba62b4…`, requires `2.5.11`) and `src/parser/core.js`
  (`2451 / 92511`, `97cf35f5…`, version `2.5.11`), with `?v=2.5.11` /
  `?v=2.4.14` in the manifest notes, upload/cache step, Tokens smoke row
  (stale ranges moved to helper `?v=2.4.5`–`?v=2.4.13` and core
  `?v=2.4.0`/`?v=2.5.0`–`?v=2.5.10`) and the stop conditions. The amendment date
  says 2026-11-28. No application file was changed to match the old table.

### Per-file additions/deletions from `dd3c39a`

| File | +/- | Final L / B / SHA-256 | Responsibility | Deployed | Direct production-path test |
| --- | --- | --- | --- | --- | --- |
| `src/ui/ui.js` | +4/−0 | 1,372 / 58,294 / `41907dc2…` | panel labels follow the adopted item | via `src/bookmarklet.js` | unit 212 (`built: true`), real two-tab held-POST replay |
| `tests/unit.js` | +20/−1 | 4,030 / 183,950 / `934f65cd…` | `BLOCK-44` heading/answer-line and held-request assertions | no | unit 212 |
| `docs/DEPLOYMENT.md` | +9/−8 | 300 / 26,186 / `77f50e05…` | release manifest and token checks | documentation only | 20-row parity script, served include order |
| `src/bookmarklet.js` | +1/−1 | 1 L / 181,588 B / `b1ac149c…` | rebuilt stimulus artifact | distributed | real two-tab replay |

Cumulative from the cycle base `793cb8f`: `core.js` +783/−65, `ui.js`
**435/494**, `ocr_helper.js` 22/318, `admin_questions.php` 2/2 — all live-origin
caps hold (100 additions). From the PC07 base `9afe4f8`: core 661/65, ui 435/494,
helper 6/2. No new module, no token rotation this round (core and helper are
untouched), and the comparator artifact is unchanged (`669607bf…`).

### Baseline after the fixes

- Node v24.22.1: runner **86**, unit **212**, helper **46**, key comparator **46**,
  single-source **15**, underline **10**, preview **7**, math-tool **26**,
  render-markup **69**; `extract-bank --check` OK (7 hashes).
- PHP 8.3.14 static: render **33**, store **8**, ordering **14/0 FAIL**, `php -l`
  7/7; `cbt-staging` **7/7** on the disposable route.
- Builders `--check` current (181,587-byte stimulus body, 97,963-byte key body),
  one LF line each, stripped bodies pass `node --check`, no CR and no `%HH`,
  `git diff --check` clean.

### Real staging and browser evidence

Disposable PHP/SQLite staging on `127.0.0.1:18161`, real login, the real admin
page, both rebuilt artifacts injected, Chromium 157.0.8103.38 via
`playwright-core` 1.65.1, two tabs in one context sharing `localStorage`.
**25/25 checks pass** on the fixed tree:

- Both tabs load `RR3B-Media` (keyed 1.A / 2.C) and show Q1/A with
  `Question 1 of 2 (book number 1)`.
- Tab B chooses the 73-byte Q1 PNG and `Only Q1 uses this explanation.`
- Tab A's native Save posts Q1 once, shows `Saved as question #3004.` and moves
  the shared pointer to 1.
- Tab B's stale Save sends **0 POSTs**, reports `moved on`, shows the Q2 stem and
  keyed C, clears both native transient fields, and now reports
  `Question 2 of 2 (book number 2)` plus `Question 2: ticked Option C from the
  answer key…`.
- Tab B's next Save is held before PHP: while `#ans_res` reads `Saving...` and
  `ocrSaving.num` is 2, `#ocr_status` still names Q2, the stem is Q2's, and the
  held multipart carries neither the Q1 PNG nor the Q1 explanation. Released, it
  saves `Saved as question #3006.` and the log is `[1, 2]`; settlement then reads
  `All 2 questions done.`
- Read-only SQLite: `#3004`/`#3005` Q1/A with `NULL` media and explanation,
  `#3006` Q2/C with `question_image_path` and `answer_explanation` `NULL`.

`FIX-7` evidence: all **20** manifest rows now match independent LF count, byte
count and SHA-256; the logged-in staging page serves
`src/parser/core.js?v=2.5.11` before `ocr_helper.js?v=2.4.14` exactly once, the
served core/helper/preview/underline bytes equal their Git blobs, and the page
contains no `?v=2.5.10` or `?v=2.4.13`.

Not verified here: desktop bookmark installation, owner Brave/Android
acceptance, simultaneous arbitration in separate processes, the deferred
key-only retirement gate, and any actual deployment (separately authorized).

### Owner decisions

- `D1` (approved): append the generated-artifact heading/answer-line and
  held-request assertions to the existing `BLOCK-44` unit test.

**Re-review required:** `BLOCK-44` is a fixed `BLOCK` and `FIX-7` a corrected
release-evidence defect, so the frozen matrix must be re-verified before any
merge into `scratch/parser-convergence-cycle`.

That [re-review](../reviews/parser-convergence-2026-11-cycle-re-review-4.md)
passed `b4aa9c6`, closed both findings, and was published at `ee3aafa`.

## Cycle-close device acceptance

**2026-11-28 · Owner confirmation.** The owner confirmed they installed the
chosen PC07 stimulus bookmarklet and checked ordinary MCQ saves and image saves.
Cycle close accepts the owner's installed-bookmarklet check. That is owner
evidence; no new agent device run or platform-specific result is claimed. The
independent [Phase 8 review](../reviews/parser-convergence-2026-11-phase-8.md)
verified the retained `src/bookmarklet.js` bytes, and Gate 1 verified the same
bytes at `161e774` and `ee3aafa` (181,588 bytes including the final LF,
SHA-256 `b1ac149c70f380baca55bdd0eeeaad7afae9e20b26ac8836375274202e81fd3f`).

PC08's separately reviewed retirement is integrated on the local scratch line.
The [cycle-close handoff](../README.md#cycle-close-handoff) records the owner
acceptance and the final review checkpoint.
