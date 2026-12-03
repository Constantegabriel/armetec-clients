import timeline from './timeline.json';

/**
 * Film 02 audio routing — no music: sound design + narration only.
 * - film02/sounddesign.wav: synthesised from timeline.json → sfx
 *   (FILM_TIMELINE=src/film02/timeline.json FILM_SFX_OUT=public/film02/audio/sounddesign.wav npm run audio)
 * - film02/narration.wav: the ElevenLabs take placed sentence by sentence
 *   (scripts/film02/place-narration.sh). Disabled until the recording exists.
 */
export const AUDIO2 = {
  soundDesign: {enabled: true, file: 'film02/audio/sounddesign.wav', volume: 0.85, duckTo: 0.55},
  narration: {enabled: false, file: 'film02/audio/narration.wav', volume: 1},
} as const;
export const NARR2 = timeline.narration;
