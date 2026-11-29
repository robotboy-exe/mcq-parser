# Pending Database Operations

These four SQL scripts are byte-for-byte unchanged from the original `send`
package. They are included in the D-105 delta because the original database
operations have not yet been completed.

Keep this directory private. Do not place it under the public website root.
Target only the approved MySQL 8.0.41 database after a verified backup and while
all writers are stopped. Never use `mysql --force`.

## Files

| File | Purpose |
|---|---|
| `01-constant-text.sql` | Add nullable `questions.constant_text`; rerunnable and guarded |
| `02-constant-text-rollback.sql` | Drop that field only when it contains no data |
| `03-english-lexis-structure.sql` | Insert or reactivate the exact English Lexis subject; rerunnable and guarded |
| `04-english-lexis-structure-rollback.sql` | Deactivate the exact subject; never delete it |

The forward operations are `01` and `03`. The other two files are rollback
operations and must not be run during a normal deployment.

## Forward Commands

Run from the patch directory after completing the backup, maintenance-mode, and
read-only checks in [`../DEPLOYMENT.md`](../DEPLOYMENT.md):

```sh
mysql --default-character-set=utf8mb4 DATABASE_NAME \
  < sql/01-constant-text.sql
mysql --default-character-set=utf8mb4 DATABASE_NAME \
  < sql/03-english-lexis-structure.sql
```

Run and verify each operation separately, then rerun it to prove the guarded
no-op behavior. Stop on the first error or unexpected result.

## Rollback Limits

`04-english-lexis-structure-rollback.sql` only deactivates the exact subject.
It never deletes a subject, question, or attempt.

`02-constant-text-rollback.sql` refuses to drop the field when any non-empty
Constant Text exists. Do not bypass that refusal. Database rollback is not part
of rolling back the D-105 files, because D-105 has no schema change.
