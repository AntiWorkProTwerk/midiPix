import {
  initialize,
  MidiClip,
  type ActivationContext,
  type Handle,
  type NoteDescription,
} from "@ableton-extensions/sdk";
import dialogHtml from "./interface.html";

type DialogResult = { notes: NoteDescription[] | null };

export function activate(activation: ActivationContext) {
  const ctx = initialize(activation, "1.0.0");

  ctx.commands.registerCommand("midiPix.imageToMidi", (args: unknown) =>
    (async (handle: Handle) => {
      const clip = ctx.getObjectFromHandle(handle, MidiClip);

      // The image columns are spread across the clip's existing length. Fall
      // back to 4 beats (one bar) for zero-length / unset clips.
      const duration = clip.duration > 0 ? clip.duration : 4;

      // Live's currently-selected scale, so the dialog can optionally snap
      // generated pitches onto it. rootNote is 0..11 (C..B); intervals are
      // semitone offsets from the root (e.g. [0,2,4,5,7,9,11] for major).
      const song = ctx.application.song;
      const scale = {
        rootNote: song.rootNote,
        scaleName: song.scaleName,
        scaleMode: song.scaleMode,
        intervals: song.scaleIntervals,
      };

      // The webview decodes the image and computes note start times, so it
      // needs the clip duration and the scale. Inject both before showing it.
      // The scale is injected via a function replacement so a `$` in the JSON
      // isn't treated as a substitution pattern.
      const html = dialogHtml
        .replace("__CLIP_DURATION__", String(duration))
        .replace("__SCALE__", () => JSON.stringify(scale));
      const url = `data:text/html,${encodeURIComponent(html)}`;

      const raw = await ctx.ui.showModalDialog(url, 540, 660);

      // The dialog returns an empty string when it's dismissed without sending
      // a result (e.g. the window is closed via its title bar). Treat that as a
      // cancel instead of letting JSON.parse throw — an uncaught rejection here
      // tears down the whole Extension Host and drops the connection to Live.
      // See ../../notes/devNotes.md.
      if (!raw) return;

      let result: DialogResult;
      try {
        result = JSON.parse(raw) as DialogResult;
      } catch {
        return;
      }

      if (result.notes && result.notes.length > 0) {
        clip.notes = result.notes;
      }
    })(args as Handle),
  );

  ctx.ui.registerContextMenuAction(
    "MidiClip",
    "Image to MIDI…",
    "midiPix.imageToMidi",
  );
}
