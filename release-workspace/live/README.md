# D-105 Production Delta Patch

Prepared 2026-11-18 from `owner-tool-integration` at `9143047` and compared
against `~/projects/send`, the package already uploaded to production.

Start with [`DEPLOYMENT.md`](DEPLOYMENT.md). This is a delta package, not a full
replacement for the original `send` package.

## Website Changes

Only three website files changed after the uploaded package. Each path below is
a complete replacement file, not a diff, patch hunk, or code snippet:

| File | Uploaded `send` SHA-256 | Patch SHA-256 | Change |
|---|---|---|---|
| `admin_questions.php` | `f0ab89c4b09ff21a023ed61eff76d6c9fab9c88fa4ca4c3ee2ad6962f2abac69` | `da2cea1735bd54a80d6c834b06b2a93c62635da938c49926223fdb64f694cb94` | Rotates the math asset cache tokens |
| `src/math-tool.js` | `480ea3c157ba38c21cfececd2ec91848fe4c3bed9af9c2601314f9d960a6c2d6` | `1cd92542ee44c9736ea06773478032faf3ab0df50f8263e366869dee1ff24719` | Adds the `More symbols` drawer |
| `src/math-tool.css` | `da630779060a617582da5c2f909e03d9f5883bf3d72348aaf1522cded6828850` | `fb87dbd9b0654140c3673c338b035a7ea8470274a6485374de8267f54129780f` | Styles the drawer, toggle, and phone targets |

The drawer restores only Greek, set theory and logic, and geometry and vectors
symbols. Exponent, subscript, fraction, and square-root symbols remain in the
five visual shape editors.

Every other website file and SQL script in the original `send` package is
byte-for-byte unchanged in the current release.

## Pending Database Work

The original website files were uploaded, but the original database operations
have not been completed. The four `.sql` files in this patch are unchanged
copies from `send/sql/`; they are included so the remaining work is
self-contained:

- `sql/01-constant-text.sql`: add the nullable `questions.constant_text` field.
- `sql/02-constant-text-rollback.sql`: guarded rollback for that field.
- `sql/03-english-lexis-structure.sql`: add or reactivate the exact English
  Lexis subject.
- `sql/04-english-lexis-structure-rollback.sql`: deactivate that subject
  without deleting it.

Keep `sql/` in a private operations directory. Never upload it to the public
website. The forward operations are `01` and `03`; `02` and `04` are rollback
files only.

Both forward scripts are rerunnable. The deployment guide still requires a
verified backup, read-only preflight, maintenance mode, result checks, and a
safe rerun. Do not use `mysql --force`.

## Package Contents

```text
admin_questions.php
src/math-tool.js
src/math-tool.css
sql/01-constant-text.sql
sql/02-constant-text-rollback.sql
sql/03-english-lexis-structure.sql
sql/04-english-lexis-structure-rollback.sql
sql/README.md
README.md
DEPLOYMENT.md
SHA256SUMS
```

Run `sha256sum -c SHA256SUMS` from this directory before using the package.
No production file, database, or record was changed while this patch was built.
