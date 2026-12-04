import React from 'react';
import {Group, Plane} from '../../components/CssWorld';
import {clamp, lerp} from '../../utils/math';
import {CLIENT} from '../data';
import {LV, ClientMark, Photo} from './atoms';

/**
 * The physical showroom, built as a real volume in CSS camera space: stone
 * facade, a deep shop window with lit slabs inside, a glass door with a hanging
 * OPEN/CLOSED sign that physically flips, backlit lettering, the opening-hours
 * plaque and a street clock. Daylight, sun shadow and colour temperature are
 * driven by the clock time (minutes since midnight) → a real timelapse.
 */
export const pad2 = (n: number) => String(Math.floor(n)).padStart(2, '0');
export const hhmm = (min: number) => `${pad2(((min / 60) % 24 + 24) % 24)}:${pad2(((min % 60) + 60) % 60)}`;

/** Sky / ambient light for a time of day. */
export const daylight = (min: number) => {
  const h = (((min / 60) % 24) + 24) % 24;
  // sun elevation 0 at 6h & 18h30, 1 at 12h15
  const sun = clamp(Math.sin(((h - 6) / 12.5) * Math.PI));
  const warm = clamp(1 - Math.abs(h - 12.2) / 6.2); // 0 at dawn/dusk → warm tint
  const night = clamp((h > 12 ? h - 18.2 : 6.4 - h) / 1.2);
  return {sun, warm: 1 - warm, night, h};
};

export const WallClock: React.FC<{min: number; size: number; glow?: number; digital?: number}> = ({min, size, glow = 0, digital = 0}) => {
  const hA = ((min / 60) % 12) * 30;
  const mA = (min % 60) * 6;
  const sA = ((min * 60) % 60) * 6;
  return (
    <div style={{width: size, height: size, position: 'relative'}}>
      <svg width={size} height={size} viewBox="0 0 200 200" style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="cf" cx="45%" cy="38%" r="75%">
            <stop offset="0%" stopColor="#1d1d20" />
            <stop offset="100%" stopColor="#09090a" />
          </radialGradient>
          <linearGradient id="bz" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d9d6cf" />
            <stop offset="45%" stopColor="#6d6a64" />
            <stop offset="100%" stopColor="#2a2926" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="99" fill="url(#bz)" />
        <circle cx="100" cy="100" r="92" fill="url(#cf)" />
        {Array.from({length: 60}, (_, i) => {
          const a = (i * 6 * Math.PI) / 180;
          const big = i % 5 === 0;
          const r1 = big ? 70 : 80;
          return <line key={i} x1={100 + Math.sin(a) * r1} y1={100 - Math.cos(a) * r1} x2={100 + Math.sin(a) * 86} y2={100 - Math.cos(a) * 86} stroke={big ? '#efe9de' : '#6b675f'} strokeWidth={big ? 3.2 : 1.1} strokeLinecap="round" />;
        })}
        <text x="100" y="64" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontSize="10.5" letterSpacing="1.6" fill="#c9a66b">
          FLORIANÓPOLIS
        </text>
        <g transform={`rotate(${hA} 100 100)`}>
          <path d="M97 112 L98.5 50 L101.5 50 L103 112 Z" fill="#efe9de" />
        </g>
        <g transform={`rotate(${mA} 100 100)`}>
          <path d="M98 114 L99.2 26 L100.8 26 L102 114 Z" fill="#efe9de" />
        </g>
        <g transform={`rotate(${sA} 100 100)`}>
          <line x1="100" y1="122" x2="100" y2="22" stroke="#C9A66B" strokeWidth="1.3" />
          <circle cx="100" cy="100" r="4.5" fill="#C9A66B" />
        </g>
        <circle cx="100" cy="100" r="2" fill="#111" />
      </svg>
      {/* crystal reflection */}
      <div style={{position: 'absolute', inset: size * 0.04, borderRadius: '50%', background: 'linear-gradient(150deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.02) 40%, transparent 60%)'}} />
      {glow > 0 ? <div style={{position: 'absolute', inset: -size * 0.3, borderRadius: '50%', background: `radial-gradient(circle, rgba(201,166,107,${0.25 * glow}), transparent 60%)`}} /> : null}
      {digital > 0 ? (
        <div style={{position: 'absolute', left: '50%', top: size * 0.68, transform: 'translateX(-50%)', fontFamily: "'Geist Variable', sans-serif", fontSize: size * 0.085, fontWeight: 500, letterSpacing: '0.08em', color: `rgba(239,233,222,${0.85 * digital})`, fontVariantNumeric: 'tabular-nums'}}>
          {hhmm(min)}
        </div>
      ) : null}
    </div>
  );
};

/** Hanging sign that rotates around its cord (0 = FECHADO, 1 = ABERTO). */
const Sign: React.FC<{open: number; lights: number}> = ({open, lights}) => {
  // physical flip around the cord: width follows cos(angle), face swaps at 90°
  const ang = open * Math.PI;
  const c = Math.cos(ang);
  const on = c < 0;
  const b = 0.55 + 0.45 * Math.max(lights, 0.4);
  return (
    <div style={{width: 250, height: 92, transform: `scaleX(${Math.max(0.02, Math.abs(c))}) rotate(${Math.sin(ang * 2) * 4}deg)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 10, background: on ? '#f3efe8' : '#1a1916', boxShadow: `inset 0 0 0 2px ${LV.sand}, 0 10px 24px rgba(0,0,0,0.5)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LV.sans, fontWeight: 700, fontSize: 30, letterSpacing: '0.26em', color: on ? '#16130E' : LV.sandSoft, paddingLeft: 8, filter: `brightness(${b * (0.75 + 0.25 * Math.abs(c))})`}}>
        {on ? 'ABERTO' : 'FECHADO'}
      </div>
    </div>
  );
};

export const STORE = {w: 2600, h: 1700, winW: 1180, winH: 820, doorW: 420, doorH: 980, floorY: 620} as const;

export const Storefront: React.FC<{min: number; lights: number; open: number; clockGlow?: number; digital?: number; digitalTime?: string}> = ({min, lights, open, clockGlow = 0, digital = 0}) => {
  const d = daylight(min);
  const amb = lerp(0.16, 1, d.sun) * (1 - d.night * 0.85);
  const tint = d.warm;
  // sun shadow sweeping across the facade during the day
  const shadowX = lerp(-30, 130, clamp((d.h - 7) / 11));
  const F = STORE.floorY;
  const inner = (0.12 + 0.88 * lights);
  return (
    <Group x={0} y={0} z={0}>
      {/* sky glow behind the building edges */}
      <Plane x={0} y={-200} z={-900} w={7000} h={4200} sharp>
        <div style={{width: '100%', height: '100%', background: `radial-gradient(ellipse 60% 50% at 50% 40%, rgba(${Math.round(lerp(40, 255, amb) * (1 - tint * 0.1))},${Math.round(lerp(50, 214, amb) - tint * 40)},${Math.round(lerp(80, 170, amb) - tint * 90)},${0.3 + 0.55 * amb}), rgba(5,5,6,0) 72%)`}} />
      </Plane>
      {/* facade (stone) */}
      <Plane x={0} y={STORE.floorY - STORE.h / 2} z={0} w={STORE.w} h={STORE.h} sharp>
        <div style={{width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: '#141312', clipPath: `path(evenodd, 'M0 0 H2600 V1700 H0 Z M290 730 H1470 V1550 H290 Z M1810 720 H2230 V1700 H1810 Z')`}}>
          <Photo id="preto-sao-gabriel" wide style={{position: 'absolute', inset: 0, opacity: 0.55}} sheen={0} />
          {/* stone panel joints */}
          {Array.from({length: 7}, (_, i) => (
            <div key={i} style={{position: 'absolute', left: (i + 1) * (STORE.w / 8), top: 0, bottom: 0, width: 2, background: 'rgba(0,0,0,0.55)'}} />
          ))}
          {Array.from({length: 4}, (_, i) => (
            <div key={i} style={{position: 'absolute', top: (i + 1) * (STORE.h / 5), left: 0, right: 0, height: 2, background: 'rgba(0,0,0,0.45)'}} />
          ))}
          {/* daylight + sun shadow */}
          <div style={{position: 'absolute', inset: 0, background: `rgba(${Math.round(255 - tint * 10)},${Math.round(236 - tint * 70)},${Math.round(215 - tint * 140)},${0.5 * amb})`, mixBlendMode: 'screen'}} />
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, rgba(0,0,0,0) ${shadowX - 30}%, rgba(0,0,0,${0.62 * d.sun}) ${shadowX}%, rgba(0,0,0,${0.62 * d.sun}) 100%)`}} />
          <div style={{position: 'absolute', inset: 0, background: `rgba(2,3,6,${0.55 * (1 - amb)})`}} />
        </div>
      </Plane>
      {/* backlit lettering */}
      <Plane x={-120} y={-760} z={6} w={1200} h={200} sharp>
        <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30}}>
          <div style={{filter: `drop-shadow(0 0 ${26 * lights}px rgba(226,205,164,${0.8 * lights}))`}}>
            <ClientMark size={132} color={lights > 0.05 ? `rgba(226,205,164,${0.35 + 0.65 * lights})` : '#3a352c'} />
          </div>
          <div style={{display: 'flex', flexDirection: 'column', lineHeight: 1}}>
            <div style={{fontFamily: LV.sans, fontWeight: 600, fontSize: 34, letterSpacing: '0.62em', color: `rgba(201,166,107,${0.35 + 0.6 * lights})`, marginBottom: 8}}>MARMORARIA</div>
            <div style={{fontFamily: LV.serif, fontWeight: 600, fontSize: 112, letterSpacing: '0.01em', whiteSpace: 'nowrap', color: `rgba(${Math.round(lerp(70, 243, lights))},${Math.round(lerp(64, 236, lights))},${Math.round(lerp(56, 220, lights))},1)`, textShadow: lights > 0.05 ? `0 0 ${40 * lights}px rgba(226,205,164,${0.6 * lights})` : undefined}}>Florianópolis</div>
          </div>
        </div>
      </Plane>
      <Plane x={-120} y={-650} z={6} w={900} h={50} sharp>
        <div style={{width: '100%', textAlign: 'center', fontFamily: LV.sans, fontSize: 24, letterSpacing: '0.36em', color: `rgba(201,166,107,${0.35 + 0.6 * lights})`}}>MÁRMORES · GRANITOS · QUARTZITOS</div>
      </Plane>
      {/* shop window — deep box */}
      <Group x={-420} y={60} z={0}>
        <Plane x={0} y={0} z={-260} w={STORE.winW} h={STORE.winH} sharp>
          <div style={{width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: '#0b0a09', filter: `brightness(${inner})`}}>
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 70% at 50% 0%, #3a3326, #0e0d0b 70%)'}} />
            {['calacatta-oro', 'taj-mahal', 'nero-marquina', 'verde-alpi'].map((id, i) => (
              <div key={id} style={{position: 'absolute', left: 70 + i * 268, top: 120, width: 230, height: 560, borderRadius: 4, overflow: 'hidden', boxShadow: '0 30px 50px rgba(0,0,0,0.6)'}}>
                <Photo id={id} style={{width: '100%', height: '100%'}} sheen={0.4} />
                <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,240,210,0.25), transparent 45%)'}} />
              </div>
            ))}
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{position: 'absolute', left: 70 + i * 268 + 115 - 160, top: -40, width: 320, height: 420, background: 'radial-gradient(ellipse 50% 60% at 50% 0%, rgba(255,232,190,0.35), transparent 70%)'}} />
            ))}
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 140, background: 'linear-gradient(180deg, #17140f, #0b0a08)'}} />
          </div>
        </Plane>
        {/* window reveal sides */}
        <Plane x={-STORE.winW / 2} y={0} z={-130} ry={90} w={260} h={STORE.winH} sharp>
          <div style={{width: '100%', height: '100%', background: `linear-gradient(90deg, #1b1916, #0d0c0a)`, filter: `brightness(${0.4 + 0.6 * inner})`}} />
        </Plane>
        <Plane x={STORE.winW / 2} y={0} z={-130} ry={-90} w={260} h={STORE.winH} sharp>
          <div style={{width: '100%', height: '100%', background: `linear-gradient(270deg, #1b1916, #0d0c0a)`, filter: `brightness(${0.4 + 0.6 * inner})`}} />
        </Plane>
        <Plane x={0} y={-STORE.winH / 2} z={-130} rx={-90} w={STORE.winW} h={260} sharp>
          <div style={{width: '100%', height: '100%', background: '#100f0d', boxShadow: `inset 0 0 80px rgba(255,226,170,${0.25 * lights})`}} />
        </Plane>
        {/* glass with reflection */}
        <Plane x={0} y={0} z={2} w={STORE.winW} h={STORE.winH} sharp>
          <div style={{width: '100%', height: '100%', boxShadow: 'inset 0 0 0 10px #232220, inset 0 0 0 12px #3a3834', background: `linear-gradient(105deg, rgba(255,255,255,${0.02 + 0.07 * amb}) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,${0.04 + 0.05 * amb}) 52%, rgba(255,255,255,0) 60%)`}} />
        </Plane>
      </Group>
      {/* door */}
      <Group x={720} y={F - STORE.doorH / 2} z={0}>
        <Plane x={0} y={0} z={-30} w={STORE.doorW} h={STORE.doorH} sharp>
          <div style={{width: '100%', height: '100%', background: '#0c0b0a', position: 'relative', overflow: 'hidden', filter: `brightness(${inner})`}}>
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 90% 60% at 50% 10%, #4a4030, #0c0b0a 75%)'}} />
          </div>
        </Plane>
        <Plane x={0} y={0} z={2} w={STORE.doorW} h={STORE.doorH} sharp>
          <div style={{width: '100%', height: '100%', boxShadow: 'inset 0 0 0 12px #232220, inset 0 0 0 14px #3a3834', background: `linear-gradient(110deg, rgba(255,255,255,${0.03 + 0.06 * amb}), transparent 40%)`}}>
            <div style={{position: 'absolute', right: 34, top: '48%', width: 10, height: 160, borderRadius: 6, background: 'linear-gradient(90deg,#8d8a83,#e3dfd7,#7b7871)'}} />
          </div>
        </Plane>
        {/* cord + sign */}
        <Plane x={0} y={-300} z={12} w={4} h={120} sharp>
          <div style={{width: '100%', height: '100%', background: '#8a857b'}} />
        </Plane>
        <Group x={0} y={-200} z={14}>
          <Plane x={0} y={0} z={0} w={250} h={92} sharp>
            <Sign open={open} lights={Math.max(lights, amb)} />
          </Plane>
        </Group>
      </Group>
      {/* opening-hours plaque */}
      <Plane x={340} y={150} z={4} w={300} h={210} sharp>
        <div style={{width: '100%', height: '100%', borderRadius: 8, background: 'rgba(20,19,17,0.9)', boxShadow: `inset 0 0 0 1px rgba(201,166,107,0.4)`, padding: '24px 26px', boxSizing: 'border-box', fontFamily: LV.sans, color: `rgba(243,239,232,${0.5 + 0.5 * Math.max(amb, lights)})`}}>
          <div style={{fontSize: 16, letterSpacing: '0.3em', color: LV.sand}}>HORÁRIO</div>
          <div style={{fontSize: 22, marginTop: 14}}>Seg a Sex</div>
          <div style={{fontSize: 30, fontWeight: 600}}>08:00 – 18:00</div>
          <div style={{fontSize: 18, marginTop: 6, opacity: 0.7}}>{CLIENT.domain}</div>
        </div>
      </Plane>
      {/* street clock on a bracket */}
      <Plane x={720} y={-430} z={70} w={320} h={320} sharp>
        <WallClock min={min} size={320} glow={clockGlow} digital={digital} />
      </Plane>
      <Plane x={720} y={-430} z={34} w={60} h={60} sharp>
        <div style={{width: '100%', height: '100%', borderRadius: 30, background: '#2a2926'}} />
      </Plane>
      {/* pavement: strips (small layers keep the GPU compositor happy) with interior light spill */}
      {Array.from({length: 10}, (_, i) => {
        const z = 90 + i * 180;
        const k = i / 9;
        const spill = (1 - k) * lights;
        return (
          <Plane key={i} x={0} y={F} z={z} rx={90} w={STORE.w + 1600} h={182} sharp>
            <div style={{width: '100%', height: '100%', position: 'relative', background: `rgb(${Math.round(lerp(46, 16, k) + 30 * amb)},${Math.round(lerp(43, 15, k) + 28 * amb)},${Math.round(lerp(38, 14, k) + 24 * amb)})`}}>
              <div style={{position: 'absolute', left: '30%', width: '28%', top: 0, bottom: 0, background: `radial-gradient(ellipse 50% 140% at 50% 50%, rgba(255,226,170,${0.4 * spill}), transparent 70%)`}} />
              <div style={{position: 'absolute', left: '62%', width: '10%', top: 0, bottom: 0, background: `radial-gradient(ellipse 50% 140% at 50% 50%, rgba(255,226,170,${0.32 * spill}), transparent 70%)`}} />
              <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 2, background: 'rgba(0,0,0,0.35)'}} />
            </div>
          </Plane>
        );
      })}
    </Group>
  );
};
