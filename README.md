# MFN Fight Camp

A 19-week boxing camp tracker that installs as an app and works offline.

- `plan.js` holds the plan, `demo.js` the cartoon demos of each move, `app.js` the screens, and `timer.js` the round timer.
- `store.js` saves progress on the phone and syncs it to a private Google Sheet, if one is connected in Settings.
- `shell.js` has the fingerprint lock, settings, backup and install button.
- `google-sheet-script.gs` is the script for that sheet.

No progress, names or health details belong in this repository.

## Sound

The coach and crowd are computer-made voices, mixed for this app. The coaches are the "bm_lewis" and "bm_fable" voices of [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). The crowd is layered from a [Piper](https://github.com/rhasspy/piper) voice trained on the [VCTK corpus](https://datashare.ed.ac.uk/handle/10283/3443) (CC BY 4.0).

## Releasing

Raise the number in `version.json`, `VERSION` in `shell.js` and `CACHE` in `sw.js` together. Open apps then update themselves.
