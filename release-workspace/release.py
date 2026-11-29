"""Prepare and reconcile Skymenu CBT release ZIPs locally."""

import argparse
from datetime import UTC, datetime
import fcntl
import hashlib
import io
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import stat
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parent
OUTBOX = ROOT / "live"
SNAPSHOT = ROOT / "last-deployed"
RELEASES = ROOT / "releases"
PENDING = RELEASES / "pending.json"

WEBSITE = set("""
    admin_question_store.php admin_questions.php answer_details.php cbt.php
    cbt_question_order.php render.php subject_display.php ocr_helper.js
    src/math-tool.css src/math-tool.js src/owner-tool/render.js src/parser/core.js
    src/question-preview.css src/question-preview.js src/underline-toolbar.js
""".split())
OPS = set("""
    sql/README.md sql/01-constant-text.sql sql/02-constant-text-rollback.sql
    sql/03-english-lexis-structure.sql sql/04-english-lexis-structure-rollback.sql
""".split())
MANIFEST = "SHA256SUMS"
RELEASE_NOTE = "RELEASE.md"
SNAPSHOT_NOTE = "SNAPSHOT.md"
ZIP_PREFIX = "skymenu-cbt-"
RELEASE_FILES = WEBSITE | OPS | {"README.md", "DEPLOYMENT.md", MANIFEST, RELEASE_NOTE}
SNAPSHOT_FILES = WEBSITE | {"style.css", SNAPSHOT_NOTE, MANIFEST}
ID_PATTERN = r"\d{8}T\d{6}Z-[a-f0-9]{6}"
HASH_PATTERN = r"[a-f0-9]{64}"


class ReleaseError(Exception):
    pass


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def read_tree(root, allowed):
    if root.is_symlink() or not root.is_dir():
        raise ReleaseError(f"Expected a regular directory at {root}.")
    files = {}
    for path in sorted(root.rglob("*")):
        name = path.relative_to(root).as_posix()
        if path.is_symlink():
            raise ReleaseError(f"Symlink outside the release contract: {name}.")
        if path.is_dir():
            continue
        if name == "style.css" and name not in allowed:
            raise ReleaseError("Exclude the site-wide style.css from the release; it is staging-only.")
        if name not in allowed or not path.is_file():
            raise ReleaseError(f"File outside the release contract: {name}.")
        files[name] = path.read_bytes()
    return files


def checksums(files):
    return {name: sha256(data) for name, data in files.items() if name != MANIFEST}


def add_manifest(files):
    files[MANIFEST] = "".join(
        f"{digest}  {name}\n" for name, digest in sorted(checksums(files).items())
    ).encode("ascii")


def verify_manifest(files, label):
    recorded = {}
    for line in files.get(MANIFEST, b"").decode("ascii").splitlines():
        match = re.fullmatch(rf"({HASH_PATTERN})  (.+)", line)
        if not match or match[2] in recorded:
            raise ReleaseError(f"Invalid {MANIFEST} in {label}.")
        recorded[match[2]] = match[1]
    if MANIFEST not in files or recorded != checksums(files):
        raise ReleaseError(f"{label} does not match {MANIFEST}.")


def read_snapshot():
    files = read_tree(SNAPSHOT, SNAPSHOT_FILES)
    missing = SNAPSHOT_FILES - files.keys()
    if missing:
        raise ReleaseError(f"last-deployed is missing: {', '.join(sorted(missing))}.")
    verify_manifest(files, "last-deployed")
    return files


def atomic_write(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, prefix=f".{path.name}-", delete=False) as tmp:
        temp_path = Path(tmp.name)
        try:
            tmp.write(data)
            tmp.flush()
            os.fsync(tmp.fileno())
            temp_path.replace(path)
        finally:
            temp_path.unlink(missing_ok=True)


def backup_path(target):
    return RELEASES / f".previous-{target.name}"


def recover_previous(target):
    previous = backup_path(target)
    for path in (target, previous):
        if path.is_symlink() or (path.exists() and not path.is_dir()):
            raise ReleaseError(f"Expected a regular directory at {path}.")
    if previous.exists() and not target.exists():
        previous.rename(target)


def publish(target, files, allowed):
    recover_previous(target)
    previous = backup_path(target)
    with tempfile.TemporaryDirectory(dir=ROOT, prefix=f".{target.name}-") as directory:
        prepared = Path(directory) / "prepared"
        prepared.mkdir(mode=0o700)
        for name, data in files.items():
            path = prepared / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        verify_manifest(read_tree(prepared, allowed), target.name)
        if previous.exists():
            shutil.rmtree(previous)
        if target.exists():
            target.rename(previous)
        try:
            prepared.rename(target)
        except BaseException:
            recover_previous(target)
            raise
        if previous.exists():
            shutil.rmtree(previous)


def archive_path(release_id):
    return RELEASES / f"{ZIP_PREFIX}{release_id}.zip"


def read_record(path):
    if path.is_symlink() or (path.exists() and not path.is_file()):
        raise ReleaseError(f"Invalid release record at {path}.")
    if not path.exists():
        return None
    record = json.loads(path.read_bytes())
    if (
        not isinstance(record, dict)
        or not re.fullmatch(ID_PATTERN, str(record.get("id")))
        or not re.fullmatch(HASH_PATTERN, str(record.get("sha256")))
    ):
        raise ReleaseError(f"Invalid release record at {path}.")
    return record


def save_record(path, record):
    atomic_write(path, (json.dumps(record, indent=2, sort_keys=True) + "\n").encode("utf-8"))


def website_entries(files):
    return sorted(WEBSITE & files.keys())


def release_note(release_id, files):
    upload_list = "\n".join(f"- `{name}`" for name in website_entries(files))
    return (
        f"# Skymenu CBT release {release_id}\n\n"
        f"ZIP: `{archive_path(release_id).name}`\n\n"
        "Verify the bundle with `sha256sum --strict -c SHA256SUMS` and follow `DEPLOYMENT.md`.\n\n"
        "Website files in this release (paths relative to the site root):\n\n"
        f"{upload_list}\n\n"
        "Keep the documentation and any `sql/` operations outside the public web root.\n\n"
        f"After uploading these exact website files, reply in chat: **Uploaded {release_id}**.\n"
    ).encode("utf-8")


def make_zip(files):
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name, data in sorted(files.items()):
            archive.writestr(name, data)
    return output.getvalue()


def archived_files(record):
    path = archive_path(record["id"])
    if path.is_symlink() or not path.is_file():
        raise ReleaseError(f"Archived ZIP missing: {path}.")
    data = path.read_bytes()
    if sha256(data) != record["sha256"]:
        raise ReleaseError(f"Archived ZIP checksum mismatch: {path.name}.")
    files = {}
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        for info in archive.infolist():
            name = info.filename
            if name not in RELEASE_FILES or name in files or stat.S_ISLNK(info.external_attr >> 16):
                raise ReleaseError(f"Unexpected entry in archived ZIP: {name}.")
            files[name] = archive.read(info)
    verify_manifest(files, path.name)
    if not website_entries(files) or {"DEPLOYMENT.md", RELEASE_NOTE} - files.keys():
        raise ReleaseError(f"Incomplete release ZIP: {path.name}.")
    return files


def prepare(source):
    pending = read_record(PENDING)
    if pending is not None:
        raise ReleaseError(f"{pending['id']} is pending. Confirm or cancel it before refreshing live/.")
    source = source.expanduser().resolve()
    if any(
        source.is_relative_to(directory) or directory.is_relative_to(source)
        for directory in (OUTBOX, SNAPSHOT, RELEASES)
    ):
        raise ReleaseError("Choose a separate candidate directory from live/, last-deployed/, and releases/.")
    files = read_tree(source, RELEASE_FILES)
    if not files.get("DEPLOYMENT.md") or not website_entries(files):
        raise ReleaseError("The candidate needs DEPLOYMENT.md and at least one website file.")
    recover_previous(SNAPSHOT)
    read_snapshot()
    recover_previous(OUTBOX)

    now = datetime.now(UTC)
    release_id = f"{now:%Y%m%dT%H%M%SZ}-{secrets.token_hex(3)}"
    archive = archive_path(release_id)
    if archive.exists() or archive.is_symlink():
        raise ReleaseError(f"Archive already exists: {archive}.")
    files[RELEASE_NOTE] = release_note(release_id, files)
    add_manifest(files)
    data = make_zip(files)
    record = {"id": release_id, "sha256": sha256(data), "prepared_at": now.isoformat(timespec="seconds")}
    atomic_write(archive, data)
    archived_files(record)
    save_record(PENDING, record)  # Record the handoff before replacing the outgoing folder.
    publish(OUTBOX, files, RELEASE_FILES)

    print(f"Send this ZIP in chat: {archive}")
    print(f"Ask the Dev to reply: Uploaded {release_id}")


def pending_for(value, result):
    release_id = value.removeprefix(ZIP_PREFIX).removesuffix(".zip")
    record = read_record(PENDING)
    if record is None:
        raise ReleaseError("No release is pending.")
    if release_id != record["id"]:
        raise ReleaseError(f"ID does not match the pending release: {record['id']}.")
    receipt = read_record(RELEASES / f"{release_id}.json")
    if receipt is not None and (
        receipt.get("result") != result or receipt["id"] != release_id or receipt["sha256"] != record["sha256"]
    ):
        raise ReleaseError(f"The receipt for {release_id} does not match this operation.")
    return record


def finish(record, result):
    receipt = {**record, "result": result, "recorded_at": datetime.now(UTC).isoformat(timespec="seconds")}
    save_record(RELEASES / f"{record['id']}.json", receipt)
    PENDING.unlink()


def snapshot_marker(release_id):
    return f"Release ID: `{release_id}`".encode("utf-8")


def confirm(value):
    record = pending_for(value, "confirmed")
    files = archived_files(record)
    recover_previous(SNAPSHOT)
    recover_previous(OUTBOX)
    snapshot = read_snapshot()
    uploads = website_entries(files)
    for name in uploads:
        snapshot[name] = files[name]
    upload_list = "\n".join(f"- `{name}`" for name in uploads)
    snapshot[SNAPSHOT_NOTE] = (
        b"# Last-deployed baseline\n\n" + snapshot_marker(record["id"]) + b"\n\n"
        + (
            f"Recorded on {datetime.now(UTC):%Y-%m-%d} from the deployment Dev's upload confirmation. "
            f"The archived ZIP is `{archive_path(record['id']).name}` (SHA-256 `{record['sha256']}`).\n\n"
            f"Website files applied from that archive:\n\n{upload_list}\n\n"
            "The other website files and the pinned, staging-only `style.css` carry forward from the previous baseline. "
            "Verify the snapshot with `sha256sum --strict -c SHA256SUMS`. For local reproduction, copy the website files "
            "into disposable staging, load `/style.css` from its header, and seed the active `English (Lexis & Structure)` subject.\n"
        ).encode("utf-8")
    )
    add_manifest(snapshot)
    publish(SNAPSHOT, snapshot, SNAPSHOT_FILES)
    read_snapshot()
    finish(record, "confirmed")
    print(f"Confirmed {record['id']}: last-deployed/ updated and verified. No release is pending.")


def cancel(value):
    record = pending_for(value, "cancelled")
    recover_previous(SNAPSHOT)
    recover_previous(OUTBOX)
    if snapshot_marker(record["id"]) in read_snapshot()[SNAPSHOT_NOTE].splitlines():
        raise ReleaseError("This release is already in last-deployed/. Rerun confirm to finish recording it.")
    finish(record, "cancelled")
    print(f"Cancelled {record['id']}. The archived ZIP is kept; no release is pending.")


def status():
    pending = read_record(PENDING)
    if pending is None:
        print("No release is pending.")
    else:
        print(f"Pending: {pending['id']}")
        print(f"ZIP: {archive_path(pending['id'])}")
        print("Confirm that ID after upload, or cancel it if nothing was uploaded.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("status", help="show the pending release ID")
    pack = commands.add_parser("prepare", help="refresh live/ from a clean candidate and archive the ZIP")
    pack.add_argument("candidate", type=Path)
    confirmed = commands.add_parser("confirm", help="record an ID the deployment Dev confirmed in chat")
    confirmed.add_argument("release_id")
    cancelled = commands.add_parser("cancel", help="clear a release that was never uploaded")
    cancelled.add_argument("release_id")
    cancelled.add_argument("--not-uploaded", action="store_true", required=True)
    args = parser.parse_args()

    try:
        if RELEASES.is_symlink():
            raise ReleaseError(f"Expected a regular directory at {RELEASES}.")
        RELEASES.mkdir(mode=0o700, exist_ok=True)
        with (RELEASES / ".lock").open("a") as lock:
            fcntl.flock(lock.fileno(), fcntl.LOCK_EX)
            if args.command == "prepare":
                prepare(args.candidate)
            elif args.command == "confirm":
                confirm(args.release_id)
            elif args.command == "cancel":
                cancel(args.release_id)
            else:
                status()
    except (ReleaseError, OSError, ValueError, zipfile.BadZipFile) as error:
        parser.exit(1, f"Skymenu CBT release: {error}\n")


if __name__ == "__main__":
    main()
