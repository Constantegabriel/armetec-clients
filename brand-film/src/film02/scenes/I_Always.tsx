import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {camSmooth, type SmoothKey} from '../../animations/camera';
import {CssWorld} from '../../components/CssWorld';
import {Phone} from '../../interfaces/Devices';
import {StatusBar} from '../../interfaces/PhoneScreens';
import {COLORS, FONTS} from '../../config/theme';
import {Title, keyline} from '../../typography/Title';
import {EASE} from '../../utils/easing';
import {clamp, lerp} from '../../utils/math';
import {prog} from '../../utils/time';
import {b2, s2, sceneEnd2} from '../time';
import {LV} from '../kit/atoms';
import {CatalogView, idsFor} from '../kit/Catalog';
import {Storefront, daylight, hhmm} from '../kit/Storefront';

/**
 * 19 — 24 HORAS POR DIA.
 * Back at the showroom: FECHADO, lights off. In front of it a phone keeps the
 * catalogue lit while the night passes — 18:00, 21:00, 00:00, 03:00, 06:00 —
 * until morning comes and the store opens again at 08:00. 24 HORAS, monumental.
 * 20 — 7 DIAS POR SEMANA.
 * A week, day by day: the showroom keeps its hours (and closes on Sunday);
 * the catalogue line stays lit across all seven days — no promise of human
 * service around the clock, only of a presence that is always available.
 */
const STORE = b2('i_store');
const H24 = b2('i_24');
const LAPSE = b2('i_lapse');
const CAL = b2('i_cal');
const DAYS = b2('i_days');
const T7 = b2('i_title7');
const END19 = sceneEnd2('s19-24h');
const END20 = sceneEnd2('s20-7dias');

// clock stops through the night (absolute minutes; 1440 = midnight)
const STOPS: Array<[number, number]> = [
  [STORE, 1080],
  [LAPSE, 1150],
  [s2(101.0), 1260],
  [s2(101.6), 1440],
  [s2(102.2), 1620],
  [s2(102.8), 1800],
  [s2(103.4), 1920],
];
const nightMinutes = (f: number) => {
  if (f <= STOPS[0][0]) return STOPS[0][1];
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [fa, ma] = STOPS[i];
    const [fb, mb] = STOPS[i + 1];
    if (f <= fb) return lerp(ma, mb, i === 0 ? (f - fa) / (fb - fa) : EASE.inOut((f - fa) / (fb - fa)));
  }
  return STOPS[STOPS.length - 1][1] + (f - STOPS[STOPS.length - 1][0]) / 60;
};

export const I_24h: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  const min = nightMinutes(f);
  const d = daylight(min);
  const morning = prog(f, s2(103.0), s2(103.5), EASE.inOut);
  const lights = morning;
  const open = prog(f, s2(103.45), s2(103.75), EASE.inOut);
  const keys: SmoothKey[] = [
    {f: STORE, pos: [-80, -570, 3700], target: [60, -530, 0], lens: 30, aperture: 0.4},
    {f: LAPSE + 20, pos: [-40, -600, 3500], target: [60, -530, 0], lens: 30, aperture: 0.4},
    {f: END19, pos: [-20, -630, 3300], target: [20, -520, 0], lens: 30, aperture: 0.4},
  ];
  const cam = camSmooth(f, keys, 0.6);
  const enter = prog(f, STORE, STORE + 24, EASE.out);
  const hud = prog(f, H24 + 30, H24 + 60) * (1 - prog(f, END19 - 20, END19));
  const night = d.night;
  return (
    <AbsoluteFill style={{background: '#050505'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 120% 70% at 50% 20%, rgba(${Math.round(60 + 120 * d.sun)},${Math.round(64 + 90 * d.sun - d.warm * 30)},${Math.round(80 + 60 * d.sun - d.warm * 60)},${0.6 * (1 - night * 0.5)}), transparent 75%)`}} />
      <CssWorld cam={cam}>
        <Storefront min={min} lights={lights} open={open} />
        {/* the catalogue stays available */}
        <Phone x={-330} y={80} z={1650} ry={14} rx={4} lit={1} light={1} screen={
          <div style={{width: 386, height: 864, position: 'relative'}}>
            <CatalogView mode="mobile" W={386} H={864} topInset={44} from={{ids: idsFor(0), cat: 0}} scroll={prog(f, STORE + 30, END19, EASE.inOut) * 180} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 0}}>
              <StatusBar time={hhmm(Math.floor(min))} />
            </div>
          </div>
        } />
      </CssWorld>
      {/* the phone glow spills onto the pavement at night */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 40% 18% at 26% 88%, rgba(201,166,107,${0.16 * (1 - morning)}), transparent 70%)`}} />
      <AbsoluteFill style={{background: '#000', opacity: (1 - enter) + 0.25 * night * (1 - morning)}} />
      {/* monumental 24 HORAS (masked rise, flat type) */}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 230, pointerEvents: 'none'}}>
        <MonoTitle f={f} at={H24} out={END19 - 26} />
      </AbsoluteFill>
      {hud > 0.01 ? (
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 640}}>
          <div style={{opacity: hud, display: 'flex', alignItems: 'center', gap: 16, padding: '12px 24px', borderRadius: 99, background: 'rgba(8,9,11,0.7)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12)'}}>
            <div style={{width: 10, height: 10, borderRadius: 10, background: LV.sand, boxShadow: `0 0 16px ${LV.sand}`}} />
            <div style={{fontFamily: FONTS.display, fontSize: 46, fontWeight: 400, letterSpacing: '0.06em', color: '#F5F5F5', fontVariantNumeric: 'tabular-nums'}}>{hhmm(Math.floor(min))}</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const MonoTitle: React.FC<{f: number; at: number; out: number}> = ({f, at, out}) => {
  if (f < at - 10 || f > out + 30) return null;
  const a = prog(f, at, at + 40, EASE.out);
  const b = prog(f, at + 10, at + 52, EASE.out);
  const o = 1 - prog(f, out, out + 26, EASE.inOut);
  const push = 1 + prog(f, at, out + 26, EASE.linear) * 0.04;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o, transform: `scale(${push})`, filter: o < 1 ? `blur(${(1 - o) * 8}px)` : undefined}}>
      <div style={{position: 'absolute', top: -60, width: 1000, height: 520, background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.6), transparent 72%)'}} />
      <div style={{overflow: 'hidden', position: 'relative'}}>
        <div style={{fontFamily: FONTS.display, fontWeight: 750, fontSize: 300, lineHeight: 0.92, letterSpacing: '-0.05em', color: COLORS.white, transform: `translateY(${(1 - a) * 102}%)`}}>24</div>
      </div>
      <div style={{overflow: 'hidden', position: 'relative', marginTop: 6}}>
        <div style={{fontFamily: FONTS.display, fontWeight: 700, fontSize: 104, lineHeight: 1.05, letterSpacing: '0.24em', marginRight: '-0.24em', color: COLORS.accentSoft, transform: `translateY(${(1 - b) * 102}%)`}}>HORAS</div>
      </div>
    </div>
  );
};

const WEEK: Array<{d: string; hours: string; open: boolean}> = [
  {d: 'SEG', hours: '8h–18h', open: true},
  {d: 'TER', hours: '8h–18h', open: true},
  {d: 'QUA', hours: '8h–18h', open: true},
  {d: 'QUI', hours: '8h–18h', open: true},
  {d: 'SEX', hours: '8h–18h', open: true},
  {d: 'SÁB', hours: '8h–12h', open: true},
  {d: 'DOM', hours: 'Fechado', open: false},
];

export const I_7d: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  const enter = prog(f, CAL, CAL + 30, EASE.out);
  const sweep = clamp((f - DAYS) / 46) * 7;
  const line = prog(f, DAYS + 40, DAYS + 90, EASE.inOut);
  const out = prog(f, END20 - 30, END20, EASE.inOut);
  const CW = 128;
  const G = 8;
  const x0 = (1080 - (CW * 7 + G * 6)) / 2;
  const top = 860;
  return (
    <AbsoluteFill style={{background: '#08090b'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 40% at 50% 52%, rgba(201,166,107,0.10), transparent 70%)', opacity: enter}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: enter * (1 - out), transform: `scale(${0.96 + 0.04 * enter})`}}>
        {WEEK.map((w, i) => {
          const k = EASE.out(clamp(sweep - i));
          const x = x0 + i * (CW + G);
          return (
            <div key={w.d} style={{position: 'absolute', left: x, top, width: CW, height: 380, borderRadius: 20, background: '#141416', boxShadow: `inset 0 0 0 1px rgba(255,255,255,${0.06 + 0.1 * k})`, fontFamily: FONTS.sans, opacity: 0.35 + 0.65 * k, transform: `translateY(${(1 - k) * 18}px)`}}>
              <div style={{position: 'absolute', top: 26, width: '100%', textAlign: 'center', fontFamily: FONTS.display, fontSize: 36, fontWeight: 700, letterSpacing: '0.04em', color: COLORS.white}}>{w.d}</div>
              <div style={{position: 'absolute', top: 98, width: '100%', textAlign: 'center', fontSize: 16.5, letterSpacing: '0.16em', color: COLORS.gray}}>SHOWROOM</div>
              <div style={{position: 'absolute', top: 126, width: '100%', textAlign: 'center', fontSize: 25, fontWeight: 600, color: w.open ? '#D4D4D8' : '#71717A'}}>{w.hours}</div>
              <div style={{position: 'absolute', top: 214, width: '100%', textAlign: 'center', fontSize: 16.5, letterSpacing: '0.16em', color: LV.sand}}>CATÁLOGO</div>
              <div style={{position: 'absolute', top: 242, width: '100%', textAlign: 'center', fontSize: 25, fontWeight: 600, color: LV.sandSoft}}>24h</div>
              <div style={{position: 'absolute', left: '50%', top: 306, width: 16, height: 16, marginLeft: -8, borderRadius: 16, background: LV.sand, boxShadow: `0 0 ${10 + 16 * k}px ${LV.sand}`, opacity: k}} />
            </div>
          );
        })}
        {/* the catalogue line, continuous across the week */}
        <div style={{position: 'absolute', left: x0 + CW / 2, top: top + 313, height: 2, width: (CW + G) * 6 * line, background: `linear-gradient(90deg, ${LV.sand}, ${LV.sandSoft})`, boxShadow: `0 0 14px ${LV.sand}`}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: top + 430, display: 'flex', justifyContent: 'center', fontFamily: FONTS.sans, fontSize: 26, color: COLORS.gray, flexDirection: 'column', alignItems: 'center', gap: 12, opacity: prog(f, DAYS + 80, DAYS + 110)}}>
          <span>Showroom: horário comercial</span>
          <span style={{color: LV.sandSoft}}>Catálogo: sempre disponível</span>
        </div>
      </div>
      <Title f={f} at={T7} out={END20 - 34} lines={[keyline('7 DIAS', 150), keyline('POR SEMANA', 96, COLORS.accentSoft)]} offset={60} />
    </AbsoluteFill>
  );
};
