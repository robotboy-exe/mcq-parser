# D-105 Delta Deployment Guide

This guide assumes the website files from the original `send` package are
already on production and only its database operations remain pending. This
patch replaces three website files and carries unchanged copies of the pending
SQL operations.

The patch does not authorize a live change. Begin only with the owner's explicit
deployment approval and access to a verified backup.

## 1. Confirm The Scope

The only website replacements in this patch are listed below. They are complete
files to upload at those paths, not instructions to edit individual lines:

```text
admin_questions.php
src/math-tool.js
src/math-tool.css
```

Do not re-upload the other original website files. Do not replace
`cbt_practice.php`; its original one-line renderer token should already be
`src/owner-tool/render.js?v=2.3.3`.

The target must still satisfy the original release requirements:

- PHP 8.3.x and MySQL 8.0.41.
- InnoDB and `utf8mb4_unicode_ci` for `questions`.
- A database connection using `utf8mb4_unicode_ci` for the session.
- The live `cbt_db.php`, `cbt_admin_config.php`, `header.php`, `footer.php`, and
  `cbt_exam_attempts` artifacts.
- An existing `practice_title` setup that does not block normal question saves.

Stop if any assumption is wrong. Reconcile the target before replacing files or
running SQL.

## 2. Check The Patch

From the patch directory, run:

```sh
sha256sum -c SHA256SUMS
```

Every line must end in `OK`.

Before replacement, the three live files should match the uploaded `send`
baseline:

```text
f0ab89c4b09ff21a023ed61eff76d6c9fab9c88fa4ca4c3ee2ad6962f2abac69  admin_questions.php
480ea3c157ba38c21cfececd2ec91848fe4c3bed9af9c2601314f9d960a6c2d6  src/math-tool.js
da630779060a617582da5c2f909e03d9f5883bf3d72348aaf1522cded6828850  src/math-tool.css
```

Run `sha256sum` on those live paths. Stop if a hash differs: do not overwrite an
unknown server-side change.

## 3. Make Backups

Back up these live files while preserving their paths:

```text
admin_questions.php
src/math-tool.js
src/math-tool.css
```

Make a private database backup:

```sh
mysqldump --single-transaction --routines --triggers \
  --default-character-set=utf8mb4 DATABASE_NAME > before-d105-and-sql.sql
```

Replace `DATABASE_NAME` with the real name. Confirm the dump exists, is not
empty, and is readable before continuing.

## 4. Enter Maintenance Mode

Put the site in maintenance mode. Stop web workers, imports, scheduled tasks,
and command-line processes that can write `questions` or `subjects`.

Keep the public CBT unavailable until the database, file, cache, and smoke
checks pass.

## 5. Preflight The Database

Run these read-only checks:

```sql
SELECT VERSION();
SELECT @@character_set_connection, @@collation_connection;
SHOW TABLE STATUS LIKE 'questions';
SHOW TABLES LIKE 'question_contexts';
SHOW COLUMNS FROM questions LIKE 'context_%';
SHOW COLUMNS FROM questions LIKE 'constant_text';
SHOW COLUMNS FROM questions LIKE 'practice_title';
SELECT id, subject_name, is_active
FROM subjects
WHERE HEX(subject_name) = HEX(_utf8mb4'English (Lexis & Structure)');
```

Expected before the pending operations:

- MySQL is 8.0.41 and the connection collation is
  `utf8mb4_unicode_ci`.
- `questions` uses InnoDB.
- No retired context table or `context_%` field exists.
- `constant_text` is absent, or already has the exact compatible shape checked
  by `01-constant-text.sql`.
- There is no byte-different subject name that collates equal to the exact
  English Lexis name.
- `practice_title` does not block the existing native save path.

Stop on a mismatch.

## 6. Run The Pending Original SQL

Keep `sql/` in a private operations directory, never in the public website.
Do not use `mysql --force`.

### Constant Text

Run the unchanged original migration:

```sh
mysql --default-character-set=utf8mb4 DATABASE_NAME \
  < sql/01-constant-text.sql
```

Verify the result:

```sql
SELECT COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT, EXTRA,
       CHARACTER_SET_NAME, COLLATION_NAME, COLUMN_COMMENT
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'questions'
  AND COLUMN_NAME = 'constant_text';
```

Require `text`, nullable `YES`, default `NULL`, no `EXTRA`, charset `utf8mb4`,
collation `utf8mb4_unicode_ci`, and an empty comment. Run `01` a second time and
require a successful no-op.

### English Lexis Subject

Run the unchanged original subject operation:

```sh
mysql --default-character-set=utf8mb4 DATABASE_NAME \
  < sql/03-english-lexis-structure.sql
```

Verify it:

```sh
mysql --default-character-set=utf8mb4 DATABASE_NAME -e \
  "SELECT id, subject_name, is_active FROM subjects WHERE HEX(subject_name) = HEX(_utf8mb4'English (Lexis & Structure)');"
```

Require exactly one byte-exact active row with a database-generated ID. Run
`03` a second time and require the same row and ID with its non-activation
fields unchanged.

Stop if either script reports an error, a rerun changes data, or a verification
result differs.

## 7. Check And Upload The Patch Files

Using the target PHP 8.3 command, check the supplied PHP file:

```sh
php -l admin_questions.php
```

Require `No syntax errors detected`.

Upload the assets first, preserving paths:

```text
src/math-tool.css
src/math-tool.js
```

Then upload:

```text
admin_questions.php
```

After upload, require these live SHA-256 values:

```text
da2cea1735bd54a80d6c834b06b2a93c62635da938c49926223fdb64f694cb94  admin_questions.php
1cd92542ee44c9736ea06773478032faf3ab0df50f8263e366869dee1ff24719  src/math-tool.js
fb87dbd9b0654140c3673c338b035a7ea8470274a6485374de8267f54129780f  src/math-tool.css
```

Run `php -l` on the uploaded `admin_questions.php` again.

## 8. Clear Caches

Purge server and CDN caches for all three replaced files. Clear the site's
browser cache, close the browser tab, and reopen it.

View the admin page source and require exactly these math asset URLs:

```text
src/math-tool.css?v=1.1.1
src/math-tool.js?v=1.1.2
```

The original release tokens must remain:

```text
src/question-preview.css?v=1.1.2
src/owner-tool/render.js?v=2.3.3
```

Reset the stored OCR queue and paste its source again before using the helper.

## 9. Run Read-Only Checks

Open **Add a New Question** without saving and confirm:

- The basic operator row is still exactly the seven original operators.
- The five visual editors still appear: Fraction, Exponent, Subscript, Root,
  and 2x2 Matrix.
- `More symbols` opens one drawer and changes to `Fewer symbols` while open.
- The drawer has only Greek, Set theory and logic, and Geometry and vectors.
- It has no exponent, subscript, fraction, or square-root character.
- A symbol from each group inserts at the remembered Question caret.
- The drawer closes, restores the `More symbols` label, and reports
  `aria-expanded="false"`.
- Phone-sized controls remain at least 38px and there is still only one
  square-root control, the visual Root editor.
- No missing-file, JavaScript, PHP, or content-security error appears.

The D-105 patch itself needs no live save. Any save check is a separate live
write and requires owner approval naming the exact record and fields. Record any
created ID and leave cleanup to the owner.

## 10. Reopen The Site

Leave maintenance mode only after all of these pass:

- Patch checksums and baseline checks.
- File and database backups.
- Database preflight, both forward operations, result checks, and safe reruns.
- PHP lint and post-upload hashes.
- Cache-token and read-only browser checks.

Restart paused workers and watch PHP and database logs during the first normal
admin and CBT requests.

## Rollback

### D-105 Files

To roll back only this delta:

1. Re-enter maintenance mode.
2. Restore the backed-up `admin_questions.php`, `src/math-tool.js`, and
   `src/math-tool.css` together.
3. Run `php -l admin_questions.php`.
4. Purge caches and confirm the three restored baseline hashes.
5. Repeat the original palette smoke check before reopening.

Do not roll back the database merely because D-105 is rolled back. D-105 has no
database change.

### Original Database Operations

Only roll back the original database work as part of an approved rollback of
the original release:

```sh
mysql --default-character-set=utf8mb4 DATABASE_NAME \
  < sql/04-english-lexis-structure-rollback.sql
```

`04` deactivates the exact subject and never deletes it.

Before considering the Constant Text rollback, count values:

```sh
mysql --default-character-set=utf8mb4 DATABASE_NAME -e \
  "SELECT COUNT(*) AS values_to_preserve FROM questions WHERE constant_text IS NOT NULL AND constant_text <> '';"
```

If the count is not zero, do not remove the field. If it is zero and removal is
explicitly approved, run:

```sh
mysql --default-character-set=utf8mb4 DATABASE_NAME \
  < sql/02-constant-text-rollback.sql
```

Never delete the English Lexis subject or live questions as cleanup.

## Stop Immediately If

Stop and keep maintenance mode on if:

- a backup is missing, empty, or unreadable;
- a live baseline hash differs from the uploaded `send` package;
- PHP or MySQL differs from the required target;
- a PHP lint check fails;
- a database script errors, a safe rerun changes data, or a verification result
  differs;
- `constant_text` has the wrong type, nullability, charset, or collation;
- the English Lexis operation does not leave exactly one active byte-exact row;
- an uploaded hash or asset token differs;
- the drawer contains a shape-covered symbol, inserts at the wrong place,
  appears twice, submits the form, or leaves a second square-root control;
- any rollback would remove saved Constant Text or delete production records.
