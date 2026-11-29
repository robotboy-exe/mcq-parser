# Live-site file cleanup

For the deployment developer: remove the following paths from the `skymenupake.com` web root. Each URL returned HTTP 200 during the deployment comparison.

## Retired shared-context files

These were retired when Constant Text replaced shared context in `6e301bb`.

- [ ] `admin_context.php`
- [ ] `context_lib.php`
- [ ] `cbt_candidate.php`

## Deployment documentation

- [ ] `README.md`
- [ ] `DEPLOYMENT.md`
- [ ] `sql/README.md`

## Database migration and rollback scripts

Remove the public copies and keep the scripts in the private deployment archive. Removing these files from the web root does not change the database.

- [ ] `sql/01-constant-text.sql`
- [ ] `sql/02-constant-text-rollback.sql`
- [ ] `sql/03-english-lexis-structure.sql`
- [ ] `sql/04-english-lexis-structure-rollback.sql`

After cleanup, confirm each listed URL returns HTTP 404 and that `admin_questions.php` and `cbt.php` still load.
