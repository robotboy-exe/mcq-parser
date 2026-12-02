# Live fixes — independent cycle-wide re-review 2 (`LF01`–`LF04`)

**2026-12-02 · Termux · PASS WITH ACCEPTED FINDINGS.** All four mapped phases (`LF01`–`LF04`) of `live-fixes-2026-12` are integrated on `scratch/live-fixes-cycle` at `8dddf342c557125673e114c1d95f1d6601950bd2`, pass the full Node and PHP (8.5.12 and 8.3.32) baselines, pass 20/20 deployment manifest verification, stay within all live-origin caps, and pass cross-phase real-browser workflows on disposable SQLite/Chromium staging at desktop (`1280×800`) and mobile (`390×844`, plus `650×844` / `651×844` breakpoint checks). The standing UI/UX owner browser gate is satisfied by the owner's 2026-12-02 Brave/Android confirmation of `bcf4417` (`src/math-tool.js?v=1.1.6` / `src/math-tool.css?v=1.1.4`). Previously recorded non-blocking `Cycle NOTE-6` and `LF03 NOTE-1` remain carried; `BLOCK-17` stays rejected under `D-117`, and `BLOCK-18` stays closed. No new `BLOCK` or `FIX`.

## Exact scope, entry verification, and history

- **Target reviewed:** local `scratch/live-fixes-cycle` `HEAD` **`8dddf342c557125673e114c1d95f1d6601950bd2`**.
- **Entry checks:** `git rev-parse HEAD` returned `8dddf342c557125673e114c1d95f1d6601950bd2`, and `git status --porcelain=v1` was empty on entry.
- **Remote ref state (`git ls-remote --exit-code origin refs/heads/scratch/lf04-math-tool-targeting refs/heads/scratch/live-fixes-cycle`):**
  - `origin/scratch/lf04-math-tool-targeting` is pushed at **`b3f5458a0895b8a03704e7ff6a696c30abe54b24`**.
  - `origin/scratch/live-fixes-cycle` remains at **`100953304f911ece9d3a47bceb6c0b5ddf13b51e`** (`ahead 6` locally: `902f3c3`, `607e903`, `1e77a76`, `bcf4417`, `b3f5458`, `8dddf34`).
  - `8dddf34` is the local integration docs commit marking `LF04` `done` over `b3f5458` after the owner's 2026-12-02 Brave/Android confirmation.
- **Ancestry verification (`git merge-base --is-ancestor <ref> HEAD`):** passed (`exit 0`) for cycle base `5e39d69`, all phase bases (`e7fe12b`, `521a22b`, `0d79110`, `902f3c3`), and every reviewed/published ref across `LF01`–`LF04` and the prior cycle review/re-review:
  - Cycle base: `5e39d69` (`owner-tool-integration`).
  - `LF01` (`e7fe12b`): `2407dfb`→`a21e20c`, `6d60700`→`df72a07`, `2b62ce9`→`8e34ba1`, `7c0db3e`→`8589a74`, `0a91cfb`→`f4613b0` (`8e6fb9c` and `c24f109` verified in history).
  - `LF02` (`521a22b`): `8ed02bf`→`37ef1a0`, `7f243a8`→`e9eb197`, `2a34aa9`→`c43b23e`, `bf4d4ba`→`115d4c7`, `d5a72b2`→`f5ece40`, `6f235a7`→`afb3542`, `5cdfcba`→`005c898`, `558ef9e`→`88268c0`, `67d212b`→`fe23734`.
  - `LF03` (`0d79110`): `2c9df67`→`75a7e6a`, `79cb48a`→`8b94c76`.
  - Prior cycle review / `BLOCK-18` re-review: `000a638`, `f7e605f`, `1009533`.
  - `LF04` (`902f3c3`): `607e903`→`1e77a76`, `bcf4417`→`b3f5458`, integrated at `8dddf34`.
- **Integration diff audit:**
  - `git diff --stat bcf4417 b3f5458` changes only `docs/plan/reviews/live-fixes-2026-12-phase-4-re-review.md` (`+110`).
  - `git diff --stat b3f5458 8dddf34` changes only `docs/STATUS.md` (`+15/−7` area, `22` lines), `docs/plan/README.md` (`31` lines), and `docs/plan/live-fixes/lf-04-math-tool-targeting.md` (`12` lines).
  - `git diff --stat 1009533 902f3c3` changes only `docs/STATUS.md`, `docs/plan/README.md`, `docs/plan/history.md`, and `docs/plan/live-fixes/lf-02-constant-text-and-helper.md` (zero product/test diff).
  - `git diff --stat 1009533 HEAD -- src/ deployed/ ocr_helper.js tests/ fixtures/` shows only the reviewed `LF04` changes: `deployed/admin_questions.php` (`+2/−2`), `src/math-tool.css` (`+55/−5`), `src/math-tool.js` (`+102/−25`), and `tests/math-tool.js` (`+405/−18`).
  - `git diff --exit-code 1009533 HEAD` is empty across `src/parser/core.js`, `ocr_helper.js`, `src/question-preview.js`, `src/question-preview.css`, `src/ui/ui.js`, `src/bookmarklet.js`, `deployed/cbt.php`, `deployed/answer_details.php`, `deployed/render.php`, `deployed/admin_question_store.php`, `deployed/cbt_question_order.php`, `deployed/subject_display.php`, `src/underline-toolbar.js`, and `src/owner-tool/render.js`.
  - `git diff --exit-code 5e39d69 HEAD -- archive/ release-workspace/ deployed/sql/` is empty. Zero unreviewed or merge-added production or test changes exist anywhere in the integration line.

## Standing UI/UX owner browser gate and prior dispositions

- **Standing UI/UX owner browser gate (`LF04`):** Verified recorded in [`docs/plan/README.md`](../README.md#L760) (`owner confirmed Brave/Android phone check (?v=1.1.6/?v=1.1.4) — passed (2026-12-02)`), [`docs/STATUS.md`](../../STATUS.md#L16-L20) (`owner confirmed the Brave/Android phone check (?v=1.1.6/?v=1.1.4)`), and [`docs/plan/live-fixes/lf-04-math-tool-targeting.md`](../live-fixes/lf-04-math-tool-targeting.md#L3-L10) (`owner confirmed the corrected build in Brave on Android ("phone check was fine", 2026-12-02) — satisfied` on `bcf4417`). Combined with the owner's earlier 2026-12-02 Brave/Android check on `607e903` and the prior phase/cycle checks, the UI/UX owner gate is satisfied.
- **`BLOCK-17` and `BLOCK-18` (from prior cycle review/re-review):** `BLOCK-17` (stacked synthetic layouts) remains rejected under [`D-117`](../../DECISIONS.md#L2076-L2101); `BLOCK-18` remains closed (`2.5.27`/`2.4.30` unmodified since `1009533`).
- **Carried non-blocking notes (unchanged):**
  - `Cycle NOTE-6`: Key-only Load can refill an unsaved draft field while retaining the batch and correcting the key (`ocr_helper.js` and `src/ui/ui.js` unmodified since `1009533`; `#ans_clear` clears radios without wiping edits).
  - `LF03 NOTE-1`: [`docs/DEVELOPER-GUIDE.md`](../../DEVELOPER-GUIDE.md#L23-L29) and its [asset paragraph](../../DEVELOPER-GUIDE.md#L67-L75) still reference older preview/asset versions (`core.js` `2.5.5`, `math-tool.js?v=1.1.2`), while `docs/DEPLOYMENT.md` and actual served HTTP assets match `20/20`. Non-blocking. (Informational observation: `docs/STATUS.md#L9` parenthetical still says "condensed 2026-11-30 from 4 phases to 3", though lines 16–21, 34–38, and 43 document `LF04`, and `docs/plan/README.md#L40-L44` retains the historical `1009533` close note while lines 839–840/863–864 mark cycle close reopened; cycle close updates both files.)

## Cross-phase real-browser verification (disposable staging + Chromium)

Started disposable PHP/SQLite staging (`OCR_PHONE_STAGING_HOST=127.0.0.1 OCR_PHONE_STAGING_TMP="$HOME/tmp/lf-cycle-r2-stage" OCR_PHONE_STAGING_PORT=8199 bash tools/start-phone-staging.sh`, `GET /cbt.php` initialization, `EL01_STAGING_DB="$HOME/tmp/lf-cycle-r2-stage/ocr-phone-staging.sqlite" EL01_STAGING_URL=http://127.0.0.1:8199 php tests/cbt-staging.php` → **7/7 PASS**) and Chromium CDP (`Chrome/157.0.8103.38` via `chromium-cdp start antigravity` on port `9225` and Playwright/CDP). Both were stopped cleanly at the end (`tools/stop-phone-staging.sh`, `chromium-cdp stop antigravity`, confirmed `CDP down on 9225` and clean `git status`).

1. **Served assets, order, and byte parity (authenticated `admin_questions.php`):**
   - Stylesheets in exact document order (HTTP 200): `/style.css` (`25,415` B, pinned staging CSS), `src/question-preview.css?v=1.1.4` (`2,325` B), `src/math-tool.css?v=1.1.4` (`5,148` B).
   - Scripts in exact document order (HTTP 200): `src/owner-tool/render.js?v=2.3.4` (`15,377` B), `src/parser/core.js?v=2.5.27` (`116,200` B), `ocr_helper.js?v=2.4.30` (`10,733` B), `src/underline-toolbar.js` (`4,288` B), `src/question-preview.js?v=1.1.1` (`5,964` B), `src/math-tool.js?v=1.1.6` (`29,606` B).
   - `cbt.php` loaded `src/owner-tool/render.js?v=2.3.4` once; served `src/bookmarklet.js` over HTTP measured `200,721` B (`1` line). Only `favicon.ico` 404 appeared in console.
2. **LF04 breakpoint geometry, `:focus-visible`, and empty-hidden previews:**
   - `1280×800`: `Question` `78.67×28`, `A`–`D` `30×28`, `grpWidth: 264.61`, `docOverflow: 0`, `tbOverflow: 0`, active `rgb(23, 105, 170)`, `:focus-visible` `rgb(23, 105, 170) solid 2px`.
   - `651×844` (desktop control): `Question` `78.67×28`, `A`–`D` `30×28`, `grpWidth: 264.61`, `docOverflow: 0`, `tbOverflow: 0`.
   - `650×844` (inclusive breakpoint): `Question` `82.67×38`, `A`–`D` `38×38`, `grpWidth: 300.61`, `docOverflow: 0`, `tbOverflow: 0`.
   - `390×844` (mobile): `Question` `82.67×38`, `A`–`D` `38×38`, `grpWidth: 300.61` (≤ `319px`, single row), `docOverflow: 0`, `tbOverflow: 0`, `:focus-visible` `rgb(23, 105, 170) solid 2px`.
   - Initial empty state: `#owner_tool_preview_panel` `hidden: true` (`display: none`), `#owner_tool_option_{a..d}_preview` all `hidden: true` (`display: none`).
3. **Cross-phase OCR Load/Skip workflows across `ocr_helper.js` and served `src/bookmarklet.js` (`1280×800` & `390×844`, `0` question POSTs):**
   - **Deployed `ocr_helper.js`:** Confirmed manual-only UI (`hasDryRun: false`, `hasAutoStart: false`, `hasImagePlan: false`). Loaded `tests/fixtures/regressed-bug-civic.txt` (`Q1` `#constant_text=""`, `tick="0"`, `#owner_tool_preview_panel` visible, `#owner_tool_option_a_preview` visible `"Tolerance"`; skipped to `Q8`, `#constant_text` holds full `I. HIV/AIDS`–`VII. Fundamental human right` list, `tick="3"`). Loaded `D-117`-compliant comprehension + `(see C.)` + standalone + answer key: `Q1` kept `#constant_text="Use the passage between the wards to reach the waiting room.\nThe doctor waited by the door."`, `option_a="At the gate (see C.)"`, `tick="1"`; edited `#option_b="Edited B"` and clicked `#ans_clear` → preserved `"Edited B"`, cleared radio (`tick: null`), `"Key cleared."`; clicked `#ocr_show` and loaded key-only `ANSWERS\n1. B 2. B 3. C` → restored `tick="1"`; skipped to `Q3` standalone → cleared `#constant_text` (`""`) and hid `.owner-tool-preview-constant` (`closest('[hidden]') !== null`). Loaded `fixtures/inputs/sample-cloze-mixed.txt` and skipped to `Q81`: `#constant_text="The nurse [[gap:81]] the patient's temperature and [[gap:82]] the doctor immediately."`, stem `"Choose the option that best fills gap 81."`, options `took / measured / checked / wrote`.
   - **Served `src/bookmarklet.js`:** Executed stripped `javascript:` payload over HTTP at both viewports (`postCount: 0`). `regressedBug.txt` dry-run reported `PAUSED — would pause at #5 for an image; 4 of 11 checked.` and `Q8` held the full `I`–`VII` list in `#constant_text`; `D-117` comprehension reported `COMPLETE — all 3 would save as ACTIVE.`, preserved `(see C.)` and full body in `Q1`, cleared `#constant_text` and hid constant preview on standalone `Q3`; `sample-cloze-mixed.txt` `Q81` matched `ocr_helper.js` field-for-field.
4. **LF04 Math Tool interactive pills, touch-scroll stability, backward direction, visual editors, non-scrolling insert, and 500-byte ceiling on OCR-loaded items (`390×844`):**
   - Loaded a 2-item `D-117` comprehension paste (`leftDROPright` in A–D). Clicked pill `A`, selected `(4,8,"backward")` in `#option_a` with keyboard `Home`/`ArrowRight`×8/`Shift+ArrowLeft`×4, clicked pill `B` then pill `A` → restored **`[4,8,"backward"]`**; `Shift+ArrowRight` → **`[5,8,"backward"]`**; clicked `×` → `#option_a` value and `FormData.get('option_a')` both `"leftD×right"`, caret `[6,6,"forward"]` (Chromium collapsed normalization), `data-math-target="option_a"`.
   - Touch-scroll stability (CDP `Input.dispatchTouchEvent` `touchStart`/`touchMove`/`touchEnd` drags): with `Option B` active, touch-dragging from `#question_text` scrolled `scrollDelta: 384` and from `#option_c` scrolled `scrollDelta: 718`; in both drags `data-math-target` remained `"option_b"` and sole `aria-pressed="true"` pill remained `"B"`.
   - `More symbols` drawer (`θ`) with off-screen `#option_d`: `scrollY` / `visualViewport.pageTop` stayed `1285 → 1285` (`noScroll: true`), `#option_d` became `"leftDROPrightθ"`.
   - All 5 visual editors (`Insert Fraction` `3`/`7` on `B`, `Insert Exponent` `x`/`2` on `C`, `Insert Subscript` `y`/`i` on `D`, `Insert Root` `2x+1` on `B`, `Insert 2x2 matrix` `1`/`2`/`3`/`4` on `C`) replaced `DROP` in OCR-loaded options with exact markers and `0px` scroll jump (`1193→1193`, `1120→1120`, `1120→1120`, `1120→1120`, `1120→1120`).
   - Adversarial probe on `390×844`: selected `(4,8,"backward")` in `#option_c`, opened `Insert Root` and entered `"3x+1"`, switched pill `B` → `C` with Root panel still open (`[4,8,"backward"]`), `Shift+ArrowRight`, scrolled to toolbar (`instant`, settled at `1292`), clicked `Insert` → `scrollY` / `pageTop` stayed `1292 → 1292` (`0px` delta), `#option_c` became `"leftD<sqrt>3x+1</sqrt>right"`, `#option_b` stayed untouched, and Root panel stayed open with `"3x+1"`. (An initial diagnostic run with `window.scrollTo(0, ...)` without `behavior: 'instant'` revealed `style.css` `html { scroll-behavior: smooth }` was still mid-animation before the click, while `focusWithoutScroll`/`setSelectionRange`/`execCommand('insertText')` produced zero scroll delta once settled.)
   - `#constant_text` exclusion & 500-byte ceiling: focusing `#constant_text` left `data-math-target` unchanged (`"option_c"`) and no `#constant_text` pill exists; `499×'x'` refused `×` atomically (`499` chars, caret `499`, preview `499`); `498×'x'` + `×` succeeded (`499` chars, `500` UTF-8 bytes, caret `499`, preview ended with `×`). `#constant_text` remained unchanged throughout.
5. **Disposable Save → SQLite → Edit reload → CBT Question Order (`cbt.php`) → Six-marker CBT & `answer_details.php` (`1280×800` & `390×844`):**
   - Selected `English (Comprehension Pages / Lexis & Structure)` (`value="20"`), `JAMB/UTME` (`3`), year `2091`; loaded 2-item OCR comprehension + key paste (`LF-CYCLE-R2-PASSAGE: The river stayed calm at dawn.`); authored Option A on Q1 with Underline + all 5 Math Tool shapes (`<u>Alpha</u> <frac>12345/7</frac> x<sup>2</sup> y<sub>i</sub> <sqrt>2x+1</sqrt> <matrix>1|2|3|4</matrix>`).
   - Native Save PRG returned `"Question saved successfully (Question ID: 3004)."` and auto-advanced to Q2; second Save PRG returned `"Question saved successfully (Question ID: 3005)."`.
   - Read-only `sqlite3` confirmed rows `3004` and `3005` in `ocr-phone-staging.sqlite` (`subject_id=20`, `exam_category_id=3`, `exam_year=2091`, identical `constant_text`, exact six-marker `option_a` on `3004`, `correct_option` `0` and `2`, `is_active=1`) and CBT attempts `1`–`3` in `cbt_exam_attempts`.
   - `?edit=3004` reloaded exact `constant_text`, `question_text`, `option_a`, rendered all 6 markers in `#owner_tool_option_a_preview`, and passed backward-selection `(1,3,"backward")` pill round-trip (`B → C → B`) on Option B.
   - `cbt.php` displayed `English (Comprehension Pages / Lexis & Structure)` with numeric value `20`, started the `2091` exam, delivered `qOrder: [3004, 3005]` (ascending ID order with shared passage), rendered `.constant-text` weight `800` and `.question-text` weight `700`, rendered all 6 markers inside `.option > span` at both `1280×800` and `390×844` (`fracNumW == fracDenW == 57.9375`, `1px` fraction/radical rules, `sqrtOverlap: 0.797px`, `matrixBracketLH: 30.24px`, `fracNumLH: 16.8px`, `docOverflow: 0`), scored `100%` (`Correct: 2`) with markers rendered in `#resultDetails`, and `answer_details.php?id=3004` rendered the passage and all 6 server-rendered markers (`render.php` / `cbt_format_text`) with `docOverflow: 0`.

## Commands, baseline, provenance, and measurements

| Command / check | Result |
|---|---|
| `node tests/runner.js` | Node `v26.13.0`: **87/87 PASS**, `0` FAIL, `0` PENDING, `0` orphan |
| `node tests/unit.js` | **262/262 PASS** (`0` FAIL) |
| `node tests/ocr-helper.js` | **77/77 PASS** |
| `node tests/underline-toolbar.js` | **10/10 PASS** |
| `node tests/question-preview.js` | **9/9 PASS** |
| `node tests/math-tool.js` | **37/37 PASS** |
| `node tests/render-markup.js` | **70/70 PASS** |
| `node tests/single-source.js` | **10/10 PASS** |
| `node tools/extract-bank.js --check` | `OK: source, anchors, counts, and 7 output hashes match` |
| `node src/build/build.js --check`; `wc -l src/bookmarklet.js`; `node --check` (stripped `javascript:`) | Current (`200720` B reported before LF / `200721` LF bytes), `1` line, valid syntax |
| `php tests/php-render.php`; `php tests/admin-question-store.php`; `php tests/cbt-question-order.php` | PHP `8.5.12` **and** `$HOME/tmp/php83-review/php` `8.3.32`: **33 / 8 / 14 PASS** |
| `php -l deployed/*.php` | **7/7 clean** on both PHP `8.5.12` and `8.3.32` (`admin_question_store.php`, `admin_questions.php`, `answer_details.php`, `cbt.php`, `cbt_question_order.php`, `render.php`, `subject_display.php`) |
| `EL01_STAGING_DB=... EL01_STAGING_URL=http://127.0.0.1:8199 php tests/cbt-staging.php` | **7/7 PASS** after `GET /cbt.php` initialization |
| `git diff --check 5e39d69 HEAD` | Exit `0` (zero whitespace errors) |

**Fixture and direct-path provenance:** `fixtures/expected/*.json` enumerates **87** `CONFIRMED` specs (`44` synthetic, `15` doc, `12` bank, `10` user_sample, `6` anomaly), `0` pending, `0` orphan. All unit, helper, preview, underline, math-tool, render-markup, single-source, and PHP suites execute the actual production modules (`src/parser/core.js`, `ocr_helper.js`, `src/math-tool.js`, `src/question-preview.js`, `src/underline-toolbar.js`, `src/owner-tool/render.js`, `src/bookmarklet.js`, `deployed/render.php`, `deployed/admin_question_store.php`, `deployed/cbt_question_order.php`, `deployed/subject_display.php`, `deployed/cbt.php`), corroborated end-to-end by disposable staging and real Chromium execution.

### Cycle-wide production measurements (`5e39d69` → `HEAD` `8dddf34`, LF-normalized)

| Production file | Base L/B → final L/B | Cycle +/− | Phase 4 +/− (`902f3c3`→`HEAD`) | Final LF SHA-256 | Responsibility & deployment |
|---|---|---:|---:|---|---|
| `src/parser/core.js` | 2451/92511 → 2939/116200 | +611/−123 | +0/−0 | `58f8ce5a0802e48a7099187d4df23c3e1d59c74eea10a22ae346726d3be83523` | Canonical parser `2.5.27` & shared ownership; deploys to `src/parser/core.js` & inlined |
| `ocr_helper.js` | 131/5221 → 294/10733 | +177/−14 | +0/−0 | `fe37cb3bfc1d9bcfc254f7440870392d0fdbe1fdb7c47f130d6ebc278949813a` | Manual queue/key/`constant_text`/notification adapter (`2.4.30`, pin `2.5.27`); site root |
| `deployed/admin_questions.php` | 1057/62985 → 1057/62993 | +6/−6 | +2/−2 | `94254664cd1c92857297022d5f004a32b345923afdaeab34b3dcb9bab325d5f5` | Site-root admin entry; asset cache tokens only (`?v=2.5.27`, `?v=2.4.30`, `?v=1.1.6`, `?v=1.1.4`) |
| `deployed/cbt.php` | 1085/47093 → 1085/47095 | +1/−1 | +0/−0 | `db6e3309120fc7768236148071361785847fbfa489ee6f0a5ab5529f070b78ff` | Site-root CBT entry; `.option > span` CSS fix |
| `src/math-tool.js` | 660/21427 → 886/29606 | +256/−30 | +102/−25 | `5c89b6c1cbbc4c72738ff65d78e54cbfadec4fde3c97a73d52d0f23a03fb25c4` | Option targeting, focus-only stability, `preventScroll`, direction-preserving interactive pills, 500-B option cap; `src/math-tool.js?v=1.1.6` |
| `src/math-tool.css` | 255/4118 → 316/5148 | +61/−0 | +55/−5 | `0f227208778ae1b1bd0afee244286f98da04520de6a9ff9927f559e631f9a146` | Toolbar & ≥38px mobile pill styles; `src/math-tool.css?v=1.1.4` |
| `src/question-preview.js` | 104/3759 → 154/5964 | +55/−5 | +0/−0 | `b8e26e14e6f499bbd4461ee187a77ff44ba92ea87d5e0299280bef71f7eddd9e` | Read-only previews + inline Option A–D + empty-hidden hiding; `src/question-preview.js?v=1.1.1` |
| `src/question-preview.css` | 117/2070 → 131/2325 | +14/−0 | +0/−0 | `4bee474975ac17f33422de305cc1891ec0e779490dea782edd66602657da7fc2` | Preview & inline option preview styles; `src/question-preview.css?v=1.1.4` |
| `src/ui/ui.js` | 1372/58294 → 1379/58727 | +7/−0 | +0/−0 | `2ecd71547b27ea07ce4ab0b7ca79f7ca9e13ad434010d5f34afabcb17957fa01` | Bookmarklet field `input` notifications; inlined into `src/bookmarklet.js` |

Unchanged production/ops manifest files verified **20/20** against [`docs/DEPLOYMENT.md`](../../DEPLOYMENT.md#L63-L84) (LF lines, LF bytes, SHA-256): `deployed/admin_question_store.php` (`113` / `4918`), `deployed/cbt_question_order.php` (`56` / `1444`), `deployed/subject_display.php` (`12` / `386`), `deployed/answer_details.php` (`268` / `13672`), `deployed/render.php` (`311` / `10208`), `src/underline-toolbar.js` (`136` / `4288`), `src/owner-tool/render.js` (`449` / `15377`), and the 5 unchanged ops files under `deployed/sql/`.

**Live-origin caps (`HEAD` vs `archive/live-sources/`):**
- `deployed/admin_questions.php` vs `admin_questions-2026-10-31.php`: `+99/−88` = **+11 net ≤ +20 cap** (OK).
- `deployed/cbt.php` vs `cbt-2026-10-31.php`: `+79/−38` = **+41 net ≤ +60 cap** (OK).
- `deployed/answer_details.php` vs `answer_details-2026-11-02.php`: `+21/−3` = **+18 net ≤ +30 cap** (OK).
- `ocr_helper.js` vs `ocr_helper-2026-11-01.js`: `+217/−46` (exempt per `D-116`).
- No new production module, cap exception, or SQL/server-contract change.

**Excluded artifacts:** Generated `src/bookmarklet.js` (`+1/−1` cycle, `1` L / `200,721` B LF, SHA-256 `2bb7075f922c8ebd9ea7f350d045a1b70d4bc09d92c7ce453de7d2931bb20bc3`; `src/bookmarklet.min.js` unused); supplied root snapshots (`admin_questions.php`, `cbt.php`, `answer_details.php`, `cbt_practice.php`), `archive/`, `release-workspace/` (pinned `style.css` staging-only); test/fixture diffs (`fixtures/expected/regressed-bug-civic.json`, `tests/fixtures/{regressed-bug-civic.txt,lf02-passage-boundary.json,shared-ownership.json,lf02-shared-ownership-2.json}`, `tests/{math-tool,ocr-helper,question-preview,render-markup,unit}.js`); docs/prompts/reviews (`AGENTS.md`, `INTENT.md`, `README.md`, `docs/**`).

## Handoff

**Review status: complete. Verdict: PASS WITH ACCEPTED FINDINGS. Commit readiness: ready for cycle close after publishing this record and pushing `scratch/live-fixes-cycle` (`8dddf34`) on separate owner authorization.** Only this uncommitted review record exists in the working tree (`docs/plan/reviews/live-fixes-2026-12-cycle-re-review-2.md`). Do not merge to `owner-tool-integration`/`main`, package `release-workspace`, or deploy without separate explicit owner authorization.

NEXT COMMAND: @docs/plan/prompts/cycle-close.md
