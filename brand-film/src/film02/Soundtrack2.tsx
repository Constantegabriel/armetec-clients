import React from 'react';
import {Audio, interpolate, staticFile, useVideoConfig} from 'remotion';
import {AUDIO2, NARR2} from './audio';

/** Sound design bed (pre-mixed, sample-accurate) + narration, with gentle ducking under the voice. */
export const Soundtrack2: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const volume = (f: number) => {
    const t = f / fps;
    let duck = 1;
    if (AUDIO2.narration.enabled) {
      for (const l of NARR2) {
        const k = interpolate(t, [l.start - 0.2, l.start, l.end, l.end + 0.3], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        duck = Math.min(duck, 1 - k * (1 - AUDIO2.soundDesign.duckTo));
      }
    }
    const tail = interpolate(f, [durationInFrames - 12, durationInFrames - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return AUDIO2.soundDesign.volume * duck * tail;
  };
  return (
    <>
      {AUDIO2.soundDesign.enabled ? <Audio src={staticFile(AUDIO2.soundDesign.file)} volume={volume} /> : null}
      {AUDIO2.narration.enabled ? <Audio src={staticFile(AUDIO2.narration.file)} volume={AUDIO2.narration.volume} /> : null}
    </>
  );
};
