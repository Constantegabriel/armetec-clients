import timeline from './timeline.json';

/**
 * Audio routing — no background music in this film.
 * The soundtrack is pure sound design + narration:
 * - sounddesign.wav : ORIGINAL procedural mix of every cue in timeline.json
 *   (`sfx`), synthesized by scripts/generate-audio.py (npm run audio).
 * - narration.wav   : the recorded voice-over (public/audio/narracao-completa.mp3)
 *   placed phrase by phrase on the timeline by scripts/place-narration.py
 *   (only the silences between phrases are lengthened — no word is cut).
 */
export const AUDIO = {
  soundDesign: {enabled: true, file: 'audio/sounddesign.wav', volume: 0.82, /** ducking under the voice */ duckTo: 0.5},
  narration: {enabled: true, file: 'audio/narration.wav', volume: 1, offsetSeconds: 0},
} as const;

export type SfxCue = {t: number; type: string; gain: number; dur?: number};
export const SFX_CUES = timeline.sfx as SfxCue[];
