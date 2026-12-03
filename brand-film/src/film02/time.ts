import timeline from './timeline.json';

/** Film 02 timing helpers (its own timeline — film 01 is untouched). */
export const FPS2 = timeline.fps;
export const DURATION2 = Math.round(timeline.fps * timeline.durationSeconds);
export const s2 = (s: number) => Math.round(s * FPS2);
export type Beat2 = keyof typeof timeline.beats;
export const b2 = (name: Beat2) => s2(timeline.beats[name]);
export const SCENES2 = timeline.scenes;
export const sceneEnd2 = (id: (typeof timeline.scenes)[number]['id']) => s2(timeline.scenes.find((s) => s.id === id)!.end);
export const sceneStart2 = (id: (typeof timeline.scenes)[number]['id']) => s2(timeline.scenes.find((s) => s.id === id)!.start);
export const NARRATION2 = timeline.narration;
