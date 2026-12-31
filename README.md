# MFN Fight Camp

A 19-week boxing camp tracker that installs as an app and works offline.

- `plan.js` holds the plan and the diagrams, `app.js` the screens, and `timer.js` the round timer.
- `store.js` saves progress on the phone and syncs it to a private Google Sheet, if one is connected in Settings.
- `shell.js` has the fingerprint lock, settings, backup and install button.
- `google-sheet-script.gs` is the script for that sheet.

No progress, names or health details belong in this repository.
