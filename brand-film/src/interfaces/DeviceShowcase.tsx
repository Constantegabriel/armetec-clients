import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE} from '../utils/easing';
import {useLayout} from '../utils/layout';
import {clamp, lerp} from '../utils/math';
import {DesktopDashboard} from './DesktopDashboard';
import {SCREEN as PHONE_SCREEN} from './PhoneScreens';
import {AppLaptop, AppPhone, type SyncState} from './SystemApps';

/**
 * Product showcase in the language of a hardware launch film: one object that
 * *transforms* — the phone turns to landscape and becomes the notebook screen
 * (the keyboard unfolds beneath it), the notebook screen grows into the
 * desktop display (stand rises), then the three settle into one composition.
 * No camera travel between objects → nothing is ever cropped; every device is
 * solid and whole. `t` = frames since the showcase began.
 */

const P = (t: number, a: number, b: number, e = EASE.inOut) => e(clamp((t - a) / (b - a)));

const LAPTOP_NATIVE = {w: 1440, h: 900};
const DESK_NATIVE = {w: 1800, h: 1012};

/** Rounded device glass with a metal edge and live content scaled to fit. */
const Glass: React.FC<{w: number; h: number; r: number; bezel: number; edge: string; children: React.ReactNode; island?: number; glow?: number}> = ({w, h, r, bezel, edge, children, island = 0, glow = 0}) => (
  <div
    style={{
      position: 'absolute',
      left: -w / 2,
      top: -h / 2,
      width: w,
      height: h,
      borderRadius: r,
      background: '#060607',
      boxShadow: `inset 0 0 0 2.5px ${edge}, inset 0 0 0 5px #0b0b0d, 0 ${h * 0.08}px ${h * 0.18}px rgba(0,0,0,0.55), 0 0 ${80 * glow}px rgba(81,112,255,${0.25 * glow})`,
      padding: bezel,
      boxSizing: 'border-box',
    }}
  >
    <div style={{width: '100%', height: '100%', borderRadius: Math.max(4, r - bezel), overflow: 'hidden', position: 'relative', background: '#000'}}>
      {children}
      {island > 0.01 ? <div style={{position: 'absolute', left: '50%', top: '1.6%', width: '30%', height: '3.6%', marginLeft: '-15%', borderRadius: 40, background: '#000', opacity: island, zIndex: 10}} /> : null}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.10), transparent 38%)', pointerEvents: 'none'}} />
    </div>
  </div>
);

/** Content scaled to fill a box of (w,h) from a native size. */
const Fit: React.FC<{nw: number; nh: number; w: number; h: number; children: React.ReactNode; opacity?: number}> = ({nw, nh, w, h, children, opacity = 1}) =>
  opacity <= 0.01 ? null : (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <div style={{width: nw, height: nh, transform: `scale(${w / nw}, ${h / nh})`, transformOrigin: '0 0'}}>{children}</div>
    </div>
  );

/** Keyboard deck seen in perspective, unfolding from the hinge. */
const Deck: React.FC<{w: number; unfold: number}> = ({w, unfold}) => {
  if (unfold <= 0.01) return null;
  const h = w * 0.09;
  return (
    <div style={{position: 'absolute', left: -w * 0.56, top: 0, width: w * 1.12, height: h, transformOrigin: '50% 0%', transform: `scaleY(${unfold})`}}>
      <div style={{width: '100%', height: '100%', clipPath: 'polygon(4% 0, 96% 0, 100% 100%, 0 100%)', background: 'linear-gradient(180deg,#c9ccd1,#e6e8eb 55%,#9fa3a9)'}} />
      <div style={{position: 'absolute', left: '9%', right: '9%', top: '14%', height: '46%', clipPath: 'polygon(2% 0, 98% 0, 100% 100%, 0 100%)', backgroundImage: 'repeating-linear-gradient(90deg, #1b1b1e 0 5.2%, transparent 5.2% 6%)', opacity: 0.9}} />
      <div style={{position: 'absolute', left: '36%', right: '36%', top: '66%', height: '22%', borderRadius: 4, background: 'rgba(0,0,0,0.12)'}} />
    </div>
  );
};

/** Chin + stand of the desktop display. */
const Stand: React.FC<{w: number; chin: number; rise: number}> = ({w, chin, rise}) => (
  <>
    {chin > 0.5 ? <div style={{position: 'absolute', left: -w / 2, top: 0, width: w, height: chin, borderRadius: '0 0 14px 14px', background: 'linear-gradient(180deg,#e4e6e9,#b9bcc1)'}} /> : null}
    {rise > 0.01 ? (
      <div style={{position: 'absolute', left: 0, top: chin, transformOrigin: '50% 0', transform: `scaleY(${rise})`}}>
        <div style={{position: 'absolute', left: -w * 0.1, width: w * 0.2, height: w * 0.2, background: 'linear-gradient(90deg,#a9acb1,#e8e9eb 50%,#a9acb1)', clipPath: 'polygon(8% 0, 92% 0, 100% 100%, 0 100%)'}} />
        <div style={{position: 'absolute', left: -w * 0.19, top: w * 0.2, width: w * 0.38, height: w * 0.03, borderRadius: w, background: 'linear-gradient(180deg,#eceef0,#a7aab0)'}} />
      </div>
    ) : null}
  </>
);

/** Soft contact shadow + faint glossy reflection under an object. */
const Ground: React.FC<{w: number; y: number; o?: number}> = ({w, y, o = 1}) => (
  <div style={{position: 'absolute', left: -w * 0.6, top: y, width: w * 1.2, height: w * 0.12, borderRadius: '50%', background: 'radial-gradient(ellipse at 50% 30%, rgba(0,0,0,0.75), transparent 70%)', opacity: o, filter: 'blur(6px)'}} />
);

export const DeviceShowcase: React.FC<{t: number; s: SyncState; notify: React.ReactNode}> = ({t, s}) => {
  const L = useLayout();
  const v = L.vertical;
  const u = L.u;
  const cx = L.width / 2;
  const cy = L.height / 2 + (v ? 60 : 40) * u;
  const float = (k: number, amp = 1) => ({ry: Math.sin(t / 70 + k) * 5 * amp, rx: Math.sin(t / 90 + k * 2) * 2 * amp, y: Math.sin(t / 55 + k) * 8 * amp});

  // --- sizes (px) ---
  const PH = v ? 840 * u : 600 * u; // phone height (hero)
  const PW = PH * (410 / 888);
  const LW = v ? 800 * u : 820 * u; // laptop screen width (hero)
  const LH = LW * (10 / 16);
  const MW = v ? 860 * u : 860 * u; // desktop screen width (hero)
  const MH = MW * (9 / 16);
  const CHIN = MW * 0.075;

  // --- phase timeline (frames) ---
  const rot = P(t, 50, 92); // phone turns to landscape
  const grow = P(t, 92, 140); // phone → notebook screen
  const swapPL = P(t, 96, 124, EASE.linear);
  const deck = P(t, 118, 152, EASE.out);
  const fold = P(t, 330, 356);
  const grow2 = P(t, 340, 396); // notebook → desktop
  const swapLD = P(t, 356, 388, EASE.linear);
  const stand = P(t, 380, 420, EASE.out);
  const assemble = P(t, 560, 636);
  const lapIn = P(t, 586, 626, EASE.out);
  const phIn = P(t, 604, 644, EASE.out);

  // main morphing object (phone → laptop → desktop → triad desktop)
  let w: number;
  let h: number;
  let r: number;
  let bezel: number;
  let edge = '#8a877f';
  if (t < 92) {
    w = PW;
    h = PH;
    r = PW * 0.17;
    bezel = PW * 0.03;
  } else if (t < 330) {
    w = lerp(PH, LW, grow);
    h = lerp(PW, LH, grow);
    r = lerp(PW * 0.17, 16 * u, grow);
    bezel = lerp(PW * 0.03, 14 * u, grow);
    edge = grow > 0.5 ? '#b9bcc1' : '#8a877f';
  } else {
    w = lerp(LW, MW, grow2);
    h = lerp(LH, MH, grow2);
    r = lerp(16 * u, 12 * u, grow2);
    bezel = lerp(14 * u, 10 * u, grow2);
    edge = '#c9ccd1';
  }
  const rotation = t < 92 ? -90 * rot : 0;
  // triad placement for the desktop
  const triScale = lerp(1, v ? 0.78 : 0.78, assemble);
  const triY = lerp(v ? -110 * u : -40 * u, v ? -300 * u : -70 * u, assemble);
  const f0 = float(0, t < 560 ? 1 : 0.5);

  const content =
    t < 124 ? (
      <>
        {t < 92 ? (
          <Fit nw={PHONE_SCREEN.w} nh={PHONE_SCREEN.h} w={w - 2 * bezel} h={h - 2 * bezel}>
            <AppPhone s={s} open={1} />
          </Fit>
        ) : (
          // the phone has turned: its (portrait) screen is now seen in landscape
          <Fit nw={PHONE_SCREEN.h} nh={PHONE_SCREEN.w} w={w - 2 * bezel} h={h - 2 * bezel} opacity={1 - swapPL}>
            <div style={{width: PHONE_SCREEN.w, height: PHONE_SCREEN.h, transform: `translateY(${PHONE_SCREEN.w}px) rotate(-90deg)`, transformOrigin: '0 0'}}>
              <AppPhone s={s} open={1} />
            </div>
          </Fit>
        )}
        <Fit nw={LAPTOP_NATIVE.w} nh={LAPTOP_NATIVE.h} w={w - 2 * bezel} h={h - 2 * bezel} opacity={swapPL}>
          <AppLaptop s={s} w={LAPTOP_NATIVE.w} h={LAPTOP_NATIVE.h} />
        </Fit>
      </>
    ) : t < 388 ? (
      <>
        <Fit nw={LAPTOP_NATIVE.w} nh={LAPTOP_NATIVE.h} w={w - 2 * bezel} h={h - 2 * bezel} opacity={1 - swapLD}>
          <AppLaptop s={s} w={LAPTOP_NATIVE.w} h={LAPTOP_NATIVE.h} />
        </Fit>
        <Fit nw={DESK_NATIVE.w} nh={DESK_NATIVE.h} w={w - 2 * bezel} h={h - 2 * bezel} opacity={swapLD}>
          <DesktopDashboard s={s} w={DESK_NATIVE.w} h={DESK_NATIVE.h} t={(t - 360) * 0.9} />
        </Fit>
      </>
    ) : (
      <Fit nw={DESK_NATIVE.w} nh={DESK_NATIVE.h} w={w - 2 * bezel} h={h - 2 * bezel}>
        <DesktopDashboard s={s} w={DESK_NATIVE.w} h={DESK_NATIVE.h} t={(t - 360) * 0.9} />
      </Fit>
    );

  // triad companions (appear in place: scale + light, never from outside the frame)
  const lapPos = {x: v ? -190 * u : -560 * u, y: v ? 380 * u : 190 * u, w: v ? 450 * u : 480 * u};
  const phPos = {x: v ? 290 * u : 580 * u, y: v ? 350 * u : 170 * u, h: v ? 440 * u : 400 * u};
  const f1 = float(1.7, 0.6);
  const f2 = float(3.1, 0.8);

  return (
    <AbsoluteFill>
      {/* clean product stage */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 45% at 50% 42%, rgba(70,84,170,0.32), rgba(20,24,48,0.5) 45%, #050507 80%)'}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, transparent 0%, transparent ${v ? 64 : 66}%, rgba(120,130,200,0.08) ${v ? 64.5 : 66.5}%, rgba(5,5,7,0.0) ${v ? 72 : 76}%)`}} />

      {/* main object */}
      <div style={{position: 'absolute', left: cx, top: cy + triY + f0.y, width: 0, height: 0, transform: `perspective(2200px) rotateY(${f0.ry}deg) rotateX(${f0.rx}deg) scale(${triScale})`}}>
        <Ground w={Math.max(w, h * 0.6)} y={t < 330 ? (t < 92 ? h / 2 + 10 : h / 2 + w * 0.09 * deck) : h / 2 + CHIN * clamp((t - 340) / 40) + MW * 0.23 * stand} o={0.8} />
        <div style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${rotation}deg)`}}>
          <Glass w={w} h={h} r={r} bezel={bezel} edge={edge} island={t < 92 ? 1 - rot : 0} glow={P(t, 330, 420) * (1 - assemble)}>
            {content}
          </Glass>
        </div>
        {/* notebook deck (unfolds, then folds away into the desktop) */}
        {t >= 92 && t < 360 ? (
          <div style={{position: 'absolute', left: 0, top: h / 2}}>
            <Deck w={w} unfold={deck * (1 - fold)} />
          </div>
        ) : null}
        {/* desktop chin + stand */}
        {t >= 340 ? (
          <div style={{position: 'absolute', left: 0, top: h / 2}}>
            <Stand w={w} chin={CHIN * clamp((t - 340) / 40)} rise={stand} />
          </div>
        ) : null}
      </div>

      {/* triad: notebook (left) and phone (right) settle in */}
      {lapIn > 0.01 ? (
        <div style={{position: 'absolute', left: cx + lapPos.x, top: cy + lapPos.y + f1.y, width: 0, height: 0, opacity: clamp(lapIn * 1.6), filter: `brightness(${0.3 + 0.7 * lapIn})`, transform: `perspective(2200px) rotateY(${14 + f1.ry}deg) scale(${0.9 + 0.1 * lapIn})`}}>
          <Ground w={lapPos.w} y={lapPos.w * 0.31 + lapPos.w * 0.09} o={0.8} />
          <Glass w={lapPos.w} h={lapPos.w * 0.625} r={12 * u} bezel={10 * u} edge="#b9bcc1">
            <Fit nw={LAPTOP_NATIVE.w} nh={LAPTOP_NATIVE.h} w={lapPos.w - 20 * u} h={lapPos.w * 0.625 - 20 * u}>
              <AppLaptop s={s} w={LAPTOP_NATIVE.w} h={LAPTOP_NATIVE.h} />
            </Fit>
          </Glass>
          <div style={{position: 'absolute', left: 0, top: (lapPos.w * 0.625) / 2}}>
            <Deck w={lapPos.w} unfold={1} />
          </div>
        </div>
      ) : null}
      {phIn > 0.01 ? (
        <div style={{position: 'absolute', left: cx + phPos.x, top: cy + phPos.y + f2.y, width: 0, height: 0, opacity: clamp(phIn * 1.6), filter: `brightness(${0.3 + 0.7 * phIn})`, transform: `perspective(2200px) rotateY(${-12 + f2.ry}deg) scale(${0.9 + 0.1 * phIn})`}}>
          <Ground w={phPos.h * 0.6} y={phPos.h / 2 + 6} o={0.8} />
          <Glass w={phPos.h * (410 / 888)} h={phPos.h} r={phPos.h * 0.08} bezel={phPos.h * 0.014} edge="#8a877f" island={1} glow={s.notify > 0 && s.notify < 1 ? Math.sin(s.notify * Math.PI) : 0}>
            <Fit nw={PHONE_SCREEN.w} nh={PHONE_SCREEN.h} w={phPos.h * (410 / 888) - 2 * phPos.h * 0.014} h={phPos.h - 2 * phPos.h * 0.014}>
              <AppPhone s={s} open={1} />
            </Fit>
          </Glass>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
