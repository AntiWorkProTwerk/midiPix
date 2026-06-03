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

      // The webview decodes the image and computes note start times, so it
      // needs the clip duration. Inject it into the HTML before showing it.
      const html = dialogHtml.replace("__CLIP_DURATION__", String(duration));
      const url = `data:text/html,${encodeURIComponent(html)}`;

      const raw = await ctx.ui.showModalDialog(url, 540, 620);
      const result = JSON.parse(raw) as DialogResult;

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
