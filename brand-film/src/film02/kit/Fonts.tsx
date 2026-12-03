import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {FONT_FILES} from '../../config/theme';

/** Film 01 faces (Geist, Inter, Space Grotesk) + the serif of the conceptual client brand. */
const FILES = [
  ...FONT_FILES.map((f) => ({family: f.family as string, file: f.file as string, weight: f.weight as string, style: 'normal'})),
  {family: 'Cormorant Garamond', file: 'fonts/cormorant-garamond-latin-500-normal.woff2', weight: '500', style: 'normal'},
  {family: 'Cormorant Garamond', file: 'fonts/cormorant-garamond-latin-600-normal.woff2', weight: '600', style: 'normal'},
  {family: 'Cormorant Garamond', file: 'fonts/cormorant-garamond-latin-500-italic.woff2', weight: '500', style: 'italic'},
];

let loaded: Promise<void> | null = null;
const loadAll = () => {
  if (!loaded) {
    loaded = Promise.all(
      FILES.map(async (f) => {
        const face = new FontFace(f.family, `url(${staticFile(f.file)}) format('woff2')`, {weight: f.weight, style: f.style});
        await face.load();
        document.fonts.add(face);
      }),
    ).then(() => undefined);
  }
  return loaded;
};

export const Fonts2: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [handle] = useState(() => delayRender('Loading film 02 fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    loadAll()
      .catch((e) => console.error(e))
      .finally(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready ? <>{children}</> : null;
};
