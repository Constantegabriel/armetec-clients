import React from 'react';
import {Composition} from 'remotion';
import {DURATION_IN_FRAMES, FORMATS, FPS} from './config/video';
import {Film} from './Film';
import {Film02} from './film02/Film02';
import {DURATION2, FPS2} from './film02/time';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id={FORMATS.vertical.id}
      component={Film}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={FORMATS.vertical.width}
      height={FORMATS.vertical.height}
    />
    <Composition
      id={FORMATS.horizontal.id}
      component={Film}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={FORMATS.horizontal.width}
      height={FORMATS.horizontal.height}
    />
    {/* Film 02 — "Sua vitrine digital nunca fecha" (independent composition) */}
    <Composition id="ArmeTecFilm02" component={Film02} durationInFrames={DURATION2} fps={FPS2} width={1080} height={1920} />
  </>
);
