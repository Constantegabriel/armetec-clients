import React from 'react';
import {StatusBar} from '../../interfaces/PhoneScreens';
import {LV} from './atoms';

/**
 * The hero phone of scenes 14–17, drawn in screen space (crisp UI, exact
 * continuity between scenes): a 386×864 UI scaled by S, with a titanium ring.
 */
export const SCR = {S: 1.55, W: 386 * 1.55, H: 864 * 1.55, X: (1080 - 386 * 1.55) / 2, Y: 480, TOP: 44};

export const Screen2D: React.FC<{
  children: React.ReactNode;
  /** extra scale around (50%, 40%) */
  scale?: number;
  dx?: number;
  dy?: number;
  ring?: number;
  clock?: string;
  overlay?: React.ReactNode;
  opacity?: number;
}> = ({children, scale = 0.94, dx = 0, dy = 0, ring = 1, clock = '23:18', overlay, opacity = 1}) => (
  <div style={{position: 'absolute', left: SCR.X, top: SCR.Y, width: SCR.W, height: SCR.H, transform: `translate(${dx}px, ${dy}px) scale(${scale})`, transformOrigin: '50% 40%', opacity}}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 44,
        overflow: 'hidden',
        background: LV.bg,
        boxShadow: `0 60px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08), 0 0 0 ${16 * ring}px #1d1e21, 0 0 0 ${17.5 * ring}px #5a5c61`,
      }}
    >
      <div style={{width: 386, height: 864, transform: `scale(${SCR.S})`, transformOrigin: '0 0', position: 'relative', overflow: 'hidden'}}>
        {children}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, zIndex: 10}}>
          <StatusBar time={clock} />
        </div>
      </div>
    </div>
    {overlay ? <div style={{position: 'absolute', left: 0, top: 0, width: 386, height: 864, transform: `scale(${SCR.S})`, transformOrigin: '0 0'}}>{overlay}</div> : null}
  </div>
);
