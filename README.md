# midiPix

An [Ableton Live](https://www.ableton.com/) extension that turns an **image into MIDI notes** on a clip's note grid. Right-click a MIDI clip, drag in an image, and midiPix traces its outline onto the grid using edge detection.

## ⬇️ Download

**[Download midiPix-1.0.0.ablx →](https://github.com/AntiWorkProTwerk/midiPix/releases/latest/download/midiPix-1.0.0.ablx)**

No build step needed — this is the ready-to-install extension file.

**Install:** open Live's **Settings → Extensions** page and **drag the `.ablx` onto it**. Then right-click any MIDI clip → **Image to MIDI…**.

> Requires a build of Ableton Live with Extensions support (Live 12 + the Extensions beta). All other releases are on the [Releases page](https://github.com/AntiWorkProTwerk/midiPix/releases).

> Built with the Ableton Extensions SDK (`1.0.0-beta.0`).

## What it does

- Adds an **"Image to MIDI…"** action to the right-click menu of any MIDI clip.
- Opens a dialog where you **drag in an image** (or click to browse).
- Runs **Sobel edge detection** so only outlines become notes — flat areas stay empty instead of flooding the grid.
- Live controls, with an instant preview:
  - **Width** — number of time steps across the clip (notes span the clip's current length).
  - **Height** — number of pitch rows (top of the image = highest pitch).
  - **Base pitch** — lowest MIDI pitch of the grid.
  - **Edge thresh.** — drops faint edges; raise it for only the boldest outlines.
- **Create Notes** writes them all to the clip in a single assignment.

Note velocity scales with edge strength.

## How it works

Image decoding and edge detection run entirely inside the dialog's WebView (HTML Canvas) — no native image dependencies. The extension itself only receives the finished `NoteDescription[]` and assigns it to `clip.notes`. The SDK has no API for files dropped directly onto a clip in the timeline, so the dialog's drop zone is the supported substitute.

## Develop / run

Requires Node.js 24.14.1+ and the Ableton Extensions SDK distribution (the `.tgz` SDK/CLI packages this depends on are not published to npm).

```bash
npm install
cp .env.example .env      # then edit EXTENSION_HOST_PATH to point at your Live install
npm start                 # builds and runs the extension in Live's Extension Host
```

With Live open in developer mode, right-click a MIDI clip → **Image to MIDI…**.

```bash
npm run build             # production bundle to dist/extension.js
npm run package           # build a .ablx archive
```

## Project layout

| Path | Role |
|------|------|
| `src/extension.ts` | Registers the context-menu command; opens the dialog and writes `clip.notes`. |
| `src/interface.html` | The dialog UI + image processing (drag-drop, sliders, edge detection, preview). |
| `manifest.json` | Extension manifest. |
| `build.ts` | esbuild config (bundles to CommonJS, inlines the HTML). |
