# Release workspace

The owner prompts the agent to prepare a release or relays the Dev's chat reply. The agent runs the commands below from the repo root in the primary `owner-tool-integration` checkout and reports the result.

- `live/` is the outgoing deployment folder. Refresh it with `release.py prepare` below.
- `last-deployed/` is the baseline for reproducing live bugs. Only record an upload there after the deployment Dev confirms the ZIP ID.
- `releases/` holds exact ZIPs, the pending release record, and upload or cancellation receipts. Keep these records with the release workspace in Git; the tool's lock and temporary files are local.
- `retired-context/` and `housekeeping/` preserve historical material. They are separate from current app sources and release instructions.
- The repo's staging launcher runs build staging on port `8080` by default. It copies the pinned `last-deployed/style.css` for local testing; the site-wide stylesheet stays out of `live/` and every deployment ZIP.

## Prepare and send

On an approved release request, the agent checks `status` and puts the chosen files in a separate candidate directory. Use their deployment paths (`admin_questions.php` at the root, assets under `src/`, optional operations under `sql/`) and include release-specific `DEPLOYMENT.md` instructions. A candidate can contain just the files to update. The packaging command accepts the current deployment file list, regenerates the checksums, and replaces `live/` with the clean bundle.

```sh
python release-workspace/release.py prepare ~/path/to/candidate
```

The agent returns the **exact ZIP printed by the command** from `releases/` for the owner to forward in chat. The filename and its `RELEASE.md` carry the same ID. The deployment Dev replies `Uploaded RELEASE_ID` after uploading the website files listed in `RELEASE.md`. The pending record lives in `releases/`, beside the archive. Build and staging work can continue while it is pending.

## When the Dev replies

When the owner relays the Dev's confirmation, the agent runs this with the exact ID from the reply:

```sh
python release-workspace/release.py confirm RELEASE_ID
```

Confirmation verifies the archived ZIP and overlays its website files onto `last-deployed/`. This preserves the unchanged website files and pinned staging stylesheet. It records the upload locally and clears the pending record after the new snapshot verifies. The agent checks `status` and verifies the new manifest before reporting completion.

If the confirmation has not been recorded, the next `prepare` stops and reports the pending ID. The agent can check at any time:

```sh
python release-workspace/release.py status
```

When the owner confirms that no files from an abandoned release were uploaded, the agent clears it with `python release-workspace/release.py cancel RELEASE_ID --not-uploaded`. For a partial upload, reconcile which files went live before confirming the release. The exact ZIP and a receipt stay in `releases/` after either outcome.
