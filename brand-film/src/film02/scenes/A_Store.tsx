import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {camSmooth, type SmoothKey} from '../../animations/camera';
import {CssWorld} from '../../components/CssWorld';
import {EASE} from '../../utils/easing';
import {clamp, lerp} from '../../utils/math';
import {prog} from '../../utils/time';
import {b2, sceneEnd2} from '../time';
import {Storefront, daylight, hhmm} from '../kit/Storefront';

/**
 * 01 + 02 — HORÁRIO PARA ABRIR / PARA FECHAR.
 * Black → a key light finds the street clock at 07:59:56; the second hand
 * reaches 12 (mechanical tick) → 08:00. The camera pulls back from the clock
 * and the showroom wakes up: interior lights, backlit letters, the sign flips
 * to ABERTO. One continuous shot then becomes a timelapse — sun shadow sweeps
 * the stone facade, colour temperature drifts — 12:00, 15:00, 18:00. Lights
 * go out bank by bank, the sign flips to FECHADO, night falls, pull back.
 */
const REVEAL = b2('a_reveal');
const EIGHT = b2('a_eight');
const PULL = b2('a_pull');
const LIGHTS = b2('a_lights');
const OPEN = b2('a_open');
const LAPSE = b2('a_lapse');
const SIX = b2('a_six');
const OFF = b2('a_lightsOff');
const CLOSED = b2('a_closed');
const DARK = b2('a_dark');
const END = sceneEnd2('s02-fechar');

export const CLOCK_POS: [number, number, number] = [720, -430, 70];

/** Clock time (minutes since midnight) at a frame. */
export const storeMinutes = (f: number) => {
  const realtime = (fr: number) => 480 + (fr - EIGHT) / 60 / 60;
  if (f < LAPSE) return realtime(f);
  const m0 = realtime(LAPSE);
  if (f < SIX) {
    // timelapse with gentle holds near 12:00 and 15:00
    const u = (f - LAPSE) / (SIX - LAPSE);
    const eased = EASE.inOut(u);
    return lerp(m0, 1080, eased);
  }
  // after 18:00 the evening falls quickly
  return 1080 + EASE.in(clamp((f - SIX) / (END - SIX))) * 110;
};

export const A_Store: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  const min = storeMinutes(f);
  const lightsOn = EASE.out(prog(f, LIGHTS, LIGHTS + 40, EASE.linear));
  // lights go out in banks (slight stagger + one flicker)
  const offK = prog(f, OFF, OFF + 34, EASE.inOut);
  const flicker = f > OFF + 4 && f < OFF + 10 ? 0.55 : 1;
  const lights = lightsOn * (1 - offK) * (f > OFF ? flicker : 1);
  const open = prog(f, OPEN, OPEN + 30, EASE.inOut) * (1 - prog(f, CLOSED, CLOSED + 30, EASE.inOut));
  const C = CLOCK_POS;
  const keys: SmoothKey[] = [
    {f: 0, pos: [C[0] + 60, C[1] + 30, C[2] + 760], target: [C[0], C[1], C[2]], lens: 50, aperture: 1.4},
    {f: EIGHT, pos: [C[0] + 10, C[1] + 6, C[2] + 600], target: [C[0], C[1], C[2]], lens: 50, aperture: 1.4, stop: true},
    {f: PULL + 20, pos: [C[0] - 40, C[1] + 20, C[2] + 760], target: [C[0] - 60, C[1] + 40, C[2]], lens: 46, aperture: 1.2},
    {f: OPEN + 40, pos: [260, -60, 2100], target: [210, -60, 0], lens: 30, aperture: 0.8},
    {f: SIX, pos: [120, -80, 2040], target: [190, -60, 0], lens: 30, aperture: 0.8},
    {f: CLOSED + 30, pos: [60, -90, 2160], target: [180, -60, 0], lens: 30, aperture: 0.8},
    {f: END + 30, pos: [0, -200, 3400], target: [80, -60, 0], lens: 30, aperture: 0.6},
  ];
  const cam = camSmooth(f, keys, 1.2);
  // key-light reveal from black, centred on the clock
  const reveal = EASE.inOut(prog(f, REVEAL, REVEAL + 150, EASE.linear));
  const spot = prog(f, REVEAL, PULL + 70, EASE.inOut);
  const d = daylight(min);
  // silence & darkness at the end of the day (dramatic pause)
  const night = prog(f, DARK, END, EASE.inOut);
  const lapseHud = prog(f, LAPSE - 10, LAPSE + 14) * (1 - prog(f, SIX + 30, SIX + 60));
  return (
    <AbsoluteFill style={{background: '#050505'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 120% 70% at 50% 20%, rgba(${Math.round(60 + 120 * d.sun)},${Math.round(64 + 90 * d.sun - d.warm * 30)},${Math.round(80 + 60 * d.sun - d.warm * 60)},${0.6 * (1 - night)}), transparent 75%)`}} />
      <CssWorld cam={cam}>
        <Storefront min={min} lights={lights} open={open} clockGlow={reveal * (1 - spot * 0.6)} digital={prog(f, EIGHT - 30, EIGHT) * (1 - prog(f, OPEN + 40, OPEN + 70))} />
      </CssWorld>
      {/* key light: everything outside the clock's pool stays black until the pull-back */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, rgba(0,0,0,0) ${lerp(0, 34, reveal) + spot * 120}%, rgba(0,0,0,${1 - spot}) ${lerp(8, 62, reveal) + spot * 140}%)`,
        }}
      />
      <AbsoluteFill style={{background: '#000', opacity: 1 - reveal}} />
      <AbsoluteFill style={{background: '#000', opacity: night * 0.55}} />
      {/* discreet time marker during the timelapse */}
      {lapseHud > 0.01 ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 470}}>
          <div style={{opacity: lapseHud, fontFamily: "'Geist Variable', sans-serif", fontSize: 64, fontWeight: 300, letterSpacing: '0.06em', color: '#F5F5F5', fontVariantNumeric: 'tabular-nums', textShadow: '0 4px 30px rgba(0,0,0,0.8)'}}>{hhmm(Math.floor(min))}</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
