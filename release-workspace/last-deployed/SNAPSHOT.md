# Last-deployed baseline

Captured on 2026-11-29 from the unpatched website files in the outgoing release bundle and the live `https://skymenupake.com/style.css`. `release-workspace/live/` is the outgoing release folder; update this baseline only after the deployment Dev confirms what went live.

The live admin page's inline CSS and asset paths match the local release. All eight referenced application JS/CSS files were verified byte for byte over HTTPS, including core `2.4.0`, OCR helper `2.4.1`, and math CSS/JS `1.1.1`/`1.1.2`. The PHP sources come from the local release package. The Subject width patch is absent from this baseline.

Verify integrity from this directory with `sha256sum --strict -c SHA256SUMS`. For a local repro, copy the website files and `style.css` into a disposable staging root. Use the staging DB and page includes, load `/style.css` from the staging header, and seed the active `English (Lexis & Structure)` subject by its stored name. This snapshot covers the release's website files and shared stylesheet; production database contents and server-side includes are outside that scope.
