# LF01 Gate 1 Unblock (Owner Decisions & Missing Input)

This file records the owner's Gate 1 unblock decisions for `LF01` on `scratch/lf01-parser-robustness`.

## B1 — Raw `regressedBug.txt` input

An exact byte-for-byte copy of `$HOME/tmp/regressedBug.txt` is checked into the repository at `tests/fixtures/regressed-bug-civic.txt` (SHA-256 verified against the original file). If a check also expects `$HOME/tmp/regressedBug.txt`, copy `tests/fixtures/regressed-bug-civic.txt` there or read `tests/fixtures/regressed-bug-civic.txt` directly:

```text
WASSCE CIVIC EDUCATION 2070
OBJECTIVE QUESTIONS

1. Which of the following is important for sustainable human relation in a society?
   A. Tolerance
   B. Birth registration
   C. Cultural affinity
   D. Rehabilitation

2. The machinery through which the will of the state is driven is described as
   A. administration
   B. rule of law
   C. government
   D. custom and tradition

    Use the write-up below to answer question 3.
    Driving on the highways entails being very watchful, observant and attentive to one's surrounding; else you may run into an object or someone. Most accidents are caused by human factors.

3. From the above statement, it is clear that accidents can be
    A. discouraged
    B. managed
    C. eliminated
    D. prevented

4. Local government administration promotes
    A. consensus building in governance
    B. responsible government
    C. democracy at the grassroots
    D. responsive government

    Use the image in Figure 1 to answer questions 5 and 6.
        [diagram]

5. The traffic sign indicated in Figure 1 means
    A. no waiting
    B. no stopping
    C. no crossing
    D. no overtaking

6. Where you will likely not find the sign in Figure 1 in Nigeria is
    A. court areas
    B. military zone
    C. presidential villa
    D. shopping malls

7. Which of the following values will likely cause harm to the society?
    A. Tolerance
    B. Indiscipline
    C. Politeness
    D. Fair play

    Carefully study the following list of civic education terms I to VII below and use them to answer questions 8 to 11.
    I. HIV/AIDS
    II. Law and order
    III. Political apathy
    IV. Human trafficking
    V. Popular participation
    VI. Responsible parenting
    VII. Fundamental human right

8. The major reasons some countries are termed developing resulted from
    A. III and V
    B. IV and V
    C. II and VII
    D. V and VI

9. Non-negotiable entitlements of every individual on earth are
    A. II and V
    B. II and VII
    C. VI and VII
    D. III and VI

10. From the list above, the two experiences of individuals that require counselling are
    A. III and V
    B. I and VII
    C. II and III
    D. I and IV

11. The major reasons for citizens reorientation in civic education are
    A. II and V
    B. III and V
    C. VI and VII
    D. I and II

OBJECTIVE ANSWERS
1. A  2. C  3. C  4. A  5. B  6. B  7. D  8. D  9. C  10. D 11. A
```

## B2 — Owner decision on frozen `(see X.)` assertions

**Decision:** `LF01` intentionally **supersedes** the frozen `(see ...)` truncation expectations in `tests/unit.js:225-264` (`Kennedy (see`, `two (see`, `Rich in B. vitamins (see`, `70 (see`) from `BLOCK-1`/`BLOCK-3`.

- Update those four assertions in `tests/unit.js` so parenthetical option-letter cross-references (`(see A.)`–`(see D.)`, `(see D. note)`) stay inside their option text and the real A–D boundaries win.
- Keep all non-parenthetical controls intact (`A. D.`, `C. I. F.`, `Vitamin C.`, `(option A. wrong)`, D-91 spacing/repeat matrices).

## B3 — Branch provisioning in sandbox

**Decision:** Approved — create `scratch/live-fixes-cycle` at the cycle docs base (`2b2e2ab` / current fast-forward commit) and `scratch/lf01-parser-robustness` from it, then run `phase 1` on `scratch/lf01-parser-robustness`.

## B4 — PHP baseline in sandbox

**Decision:** Approved — `LF01` changes no PHP logic (only the `?v=` script token in `deployed/admin_questions.php`). Proceed with full Node + real-surface evidence in the sandbox; PHP 8.3 lint/checks (`php-render`, `admin-question-store`, `cbt-question-order`, `php -l`) will run on Termux/review.
