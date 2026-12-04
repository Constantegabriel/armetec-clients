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

export const STORE = {w: 2600, h: 1700, winW: 1180, winH: 820, doorW: 420, doorH: 1080, floorY: 620} as const;

// facade geometry (x: −1300..1300, y: −1080 (top) .. 620 (floor))
const GL = {x0: -1080, x1: 1080, top: -540}; // glass opening
const DEPTH = 760; // interior depth behind the glass
const MULLIONS = [-1080, -640, -200, 240, 500, 940, 1080];
const SLABS: Array<{id: string; x: number; z: number; ry: number; w: number; h: number}> = [
  {id: 'taj-mahal', x: -820, z: -520, ry: 8, w: 330, h: 860},
  {id: 'calacatta-oro', x: -430, z: -600, ry: 3, w: 330, h: 860},
  {id: 'nero-marquina', x: -40, z: -560, ry: -2, w: 330, h: 860},
  {id: 'verde-alpi', x: 330, z: -640, ry: -6, w: 300, h: 820},
  {id: 'azul-macaubas', x: 760, z: -600, ry: -10, w: 300, h: 820},
];

export const Storefront: React.FC<{min: number; lights: number; open: number; clockGlow?: number; digital?: number; digitalTime?: string}> = ({min, lights, open, clockGlow = 0, digital = 0}) => {
  const d = daylight(min);
  const amb = lerp(0.16, 1, d.sun) * (1 - d.night * 0.85);
  const tint = d.warm;
  const shadowX = lerp(-30, 130, clamp((d.h - 7) / 11));
  const F = STORE.floorY;
  const inner = 0.07 + 0.93 * lights;
  const glassH = F - GL.top;
  const glassCY = (F + GL.top) / 2;
  const glassW = GL.x1 - GL.x0;
  const dayWash = `rgba(${Math.round(255 - tint * 10)},${Math.round(236 - tint * 70)},${Math.round(215 - tint * 140)},${0.42 * amb})`;
  const nightDim = `rgba(2,3,6,${0.6 * (1 - amb)})`;
  const warmSpot = (a: number) => `rgba(255,224,178,${a * lights})`;
  return (
    <Group x={0} y={0} z={0}>
      {/* sky glow behind the building */}
      <Plane x={0} y={-200} z={-1400} w={7000} h={4200} sharp>
        <div style={{width: '100%', height: '100%', background: `radial-gradient(ellipse 60% 50% at 50% 40%, rgba(${Math.round(lerp(40, 255, amb) * (1 - tint * 0.1))},${Math.round(lerp(50, 214, amb) - tint * 40)},${Math.round(lerp(80, 170, amb) - tint * 90)},${0.3 + 0.55 * amb}), rgba(5,5,6,0) 72%)`}} />
      </Plane>

      {/* ───────── interior (seen through the glass) */}
      <Group x={0} y={0} z={0}>
        {/* back wall: vein-cut travertine */}
        <Plane x={0} y={glassCY} z={-DEPTH} w={glassW + 40} h={glassH + 40} sharp>
          <div style={{width: '100%', height: '100%', position: 'relative', overflow: 'hidden', filter: `brightness(${inner})`}}>
            <Photo id="travertino-romano" wide style={{position: 'absolute', inset: 0}} sheen={0} />
            {[0.2, 0.4, 0.6, 0.8].map((x) => (
              <div key={x} style={{position: 'absolute', left: `${x * 100}%`, top: 0, bottom: 0, width: 2, background: 'rgba(60,45,30,0.35)'}} />
            ))}
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,14,8,0.15), rgba(20,14,8,0.55))'}} />
          </div>
        </Plane>
        {/* side walls */}
        <Plane x={GL.x0 + 20} y={glassCY + 20} z={-DEPTH / 2 - 30} ry={90} w={DEPTH - 60} h={glassH - 40} sharp>
          <div style={{width: '100%', height: '100%', background: 'linear-gradient(90deg, #2a241d, #4a3f33)', filter: `brightness(${inner})`}} />
        </Plane>
        <Plane x={GL.x1 - 20} y={glassCY + 20} z={-DEPTH / 2 - 30} ry={-90} w={DEPTH - 60} h={glassH - 40} sharp>
          <div style={{width: '100%', height: '100%', background: 'linear-gradient(270deg, #2a241d, #4a3f33)', filter: `brightness(${inner})`}} />
        </Plane>
        {/* ceiling with recessed spots */}
        <Plane x={0} y={GL.top + 20} z={-DEPTH / 2 - 30} rx={-90} w={glassW - 40} h={DEPTH - 60} sharp>
          <div style={{width: '100%', height: '100%', position: 'relative', background: '#1c1814', filter: `brightness(${0.5 + 0.5 * inner})`}}>
            {SLABS.map((sl) => (
              <div key={sl.id} style={{position: 'absolute', left: sl.x - GL.x0 - 14, top: DEPTH + sl.z - 14, width: 28, height: 28, borderRadius: 28, background: lights > 0.05 ? `rgba(255,238,205,${0.3 + 0.7 * lights})` : '#2a2622', boxShadow: `0 0 ${40 * lights}px ${warmSpot(0.9)}`}} />
            ))}
          </div>
        </Plane>
        {/* polished floor */}
        <Plane x={0} y={F} z={-DEPTH / 2} rx={90} w={glassW} h={DEPTH} sharp>
          <div style={{width: '100%', height: '100%', position: 'relative', overflow: 'hidden', filter: `brightness(${inner})`}}>
            <Photo id="cimento-urbano" wide style={{position: 'absolute', inset: 0}} sheen={0} />
            <div style={{position: 'absolute', inset: 0, background: 'rgba(30,24,18,0.55)'}} />
            {SLABS.map((sl) => (
              <div key={sl.id} style={{position: 'absolute', left: sl.x - GL.x0 - 260, top: DEPTH + sl.z - 120, width: 520, height: 460, background: `radial-gradient(ellipse 50% 50% at 50% 30%, rgba(255,226,180,0.45), transparent 70%)`}} />
            ))}
          </div>
        </Plane>
        {/* light cones */}
        {SLABS.map((sl) => (
          <Plane key={`c${sl.id}`} x={sl.x} y={GL.top + 420} z={sl.z + 60} w={560} h={900} opacity={lights} sharp>
            <div style={{width: '100%', height: '100%', background: `radial-gradient(ellipse 40% 60% at 50% 0%, ${warmSpot(0.22)}, transparent 75%)`}} />
          </Plane>
        ))}
        {/* standing slabs on A-frame easels */}
        {SLABS.map((sl) => (
          <React.Fragment key={sl.id}>
            <Plane x={sl.x} y={F - 20 - sl.h / 2} z={sl.z} ry={sl.ry} w={sl.w} h={sl.h} sharp>
              <div style={{width: '100%', height: '100%', position: 'relative', overflow: 'hidden', boxShadow: '0 0 0 3px #15120e', filter: `brightness(${0.1 + 0.95 * lights})`}}>
                <Photo id={sl.id} style={{position: 'absolute', inset: 0}} sheen={0.35} />
                <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,236,200,0.28), rgba(0,0,0,0) 40%, rgba(0,0,0,0.35))'}} />
              </div>
            </Plane>
            <Plane x={sl.x} y={F - 10} z={sl.z + 6} ry={sl.ry} w={sl.w + 30} h={20} sharp>
              <div style={{width: '100%', height: '100%', background: '#0d0b09'}} />
            </Plane>
          </React.Fragment>
        ))}
      </Group>

      {/* ───────── facade shell: fascia band (Nero Marquina) + concrete piers */}
      {(() => {
        const fasciaH = GL.top + 1080;
        const top = F - STORE.h;
        const pierW = 1300 + GL.x0;
        const light = (
          <>
            <div style={{position: 'absolute', inset: 0, background: dayWash, mixBlendMode: 'screen'}} />
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, rgba(0,0,0,0) ${shadowX - 30}%, rgba(0,0,0,${0.5 * d.sun}) ${shadowX}%, rgba(0,0,0,${0.5 * d.sun}) 100%)`}} />
            <div style={{position: 'absolute', inset: 0, background: nightDim}} />
          </>
        );
        return (
          <>
            <Plane x={0} y={top + fasciaH / 2} z={0} w={STORE.w} h={fasciaH} sharp>
              <div style={{width: '100%', height: '100%', position: 'relative', overflow: 'hidden'}}>
                <Photo id="nero-marquina" wide style={{position: 'absolute', inset: 0}} sheen={0.15} />
                <div style={{position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.25)'}} />
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 60, background: 'linear-gradient(180deg, #3a3328, #0c0b0a)'}} />
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 60, height: 4, background: 'linear-gradient(90deg, #6d5a3a, #d6b77e, #6d5a3a)'}} />
                {light}
                <div style={{position: 'absolute', left: pierW, width: GL.x1 - GL.x0, bottom: 0, height: 110, background: `radial-gradient(ellipse 50% 100% at 50% 100%, ${warmSpot(0.35)}, transparent 70%)`}} />
              </div>
            </Plane>
            {[-1, 1].map((side) => (
              <Plane key={side} x={side * (1300 - pierW / 2)} y={GL.top + (F - GL.top) / 2} z={0} w={pierW} h={F - GL.top} sharp>
                <div style={{width: '100%', height: '100%', position: 'relative', overflow: 'hidden'}}>
                  <Photo id="cimento-urbano" wide style={{position: 'absolute', inset: 0}} sheen={0} />
                  {[1, 2].map((i) => (
                    <div key={i} style={{position: 'absolute', left: 0, right: 0, top: i * 386, height: 2, background: 'rgba(0,0,0,0.25)'}} />
                  ))}
                  {light}
                </div>
              </Plane>
            ))}
          </>
        );
      })()}

      {/* backlit lettering on the fascia */}
      <Plane x={-120} y={-800} z={8} w={1300} h={220} sharp>
        <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34}}>
          <div style={{filter: `drop-shadow(0 0 ${26 * lights}px rgba(226,205,164,${0.8 * lights}))`}}>
            <ClientMark size={140} color={lights > 0.05 ? `rgba(226,205,164,${0.45 + 0.55 * lights})` : '#6f6248'} />
          </div>
          <div style={{display: 'flex', flexDirection: 'column', lineHeight: 1}}>
            <div style={{fontFamily: LV.sans, fontWeight: 600, fontSize: 34, letterSpacing: '0.62em', color: `rgba(201,166,107,${0.45 + 0.55 * lights})`, marginBottom: 8}}>MARMORARIA</div>
            <div style={{fontFamily: LV.serif, fontWeight: 600, fontSize: 116, letterSpacing: '0.01em', whiteSpace: 'nowrap', color: `rgba(${Math.round(lerp(150, 246, lights))},${Math.round(lerp(132, 238, lights))},${Math.round(lerp(100, 222, lights))},1)`, textShadow: lights > 0.05 ? `0 0 ${40 * lights}px rgba(226,205,164,${0.6 * lights})` : '0 2px 0 rgba(0,0,0,0.6)'}}>Florianópolis</div>
          </div>
        </div>
      </Plane>

      {/* ───────── glass curtain wall: reflections + slim black frames */}
      <Plane x={0} y={glassCY} z={2} w={glassW} h={glassH} sharp>
        <div style={{width: '100%', height: '100%', position: 'relative', background: `linear-gradient(104deg, rgba(255,255,255,${0.03 + 0.12 * amb}) 0%, rgba(255,255,255,0) 22%, rgba(255,255,255,${0.02 + 0.08 * amb}) 46%, rgba(255,255,255,0) 54%, rgba(180,200,220,${0.05 + 0.1 * amb}) 100%)`}}>
          {MULLIONS.map((x) => (
            <div key={x} style={{position: 'absolute', left: x - GL.x0 - 9, top: 0, bottom: 0, width: 18, background: 'linear-gradient(90deg, #0b0b0c, #2a2a2c, #0b0b0c)'}} />
          ))}
          {/* transom bar + base */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 22, background: '#0d0d0e'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 26, background: '#0d0d0e'}} />
          {/* vinyl hours on the glass, next to the door */}
          <div style={{position: 'absolute', left: 280 - GL.x0 - 260 + 60, top: 640, width: 200, fontFamily: LV.sans, color: `rgba(243,239,232,${0.65 + 0.3 * Math.max(amb, lights)})`, textAlign: 'right'}}>
            <div style={{fontSize: 15, letterSpacing: '0.34em', color: LV.sandSoft}}>HORÁRIO</div>
            <div style={{fontSize: 21, marginTop: 10, fontWeight: 600}}>Seg–Sex 08–18h</div>
            <div style={{fontSize: 21, marginTop: 4, fontWeight: 600}}>Sáb 08–12h</div>
            <div style={{fontSize: 14, marginTop: 10, opacity: 0.75}}>{CLIENT.domain}</div>
          </div>
        </div>
      </Plane>

      {/* door: pivot glass with a long brass pull and the hanging sign */}
      <Group x={720} y={F - STORE.doorH / 2 + 13} z={4}>
        <Plane x={0} y={0} z={0} w={STORE.doorW + 20} h={STORE.doorH - 26} sharp>
          <div style={{width: '100%', height: '100%', position: 'relative', boxShadow: 'inset 0 0 0 14px #0c0c0d', background: `linear-gradient(112deg, rgba(255,255,255,${0.04 + 0.08 * amb}), transparent 40%)`}}>
            <div style={{position: 'absolute', left: 44, top: '30%', width: 14, height: 380, borderRadius: 7, background: 'linear-gradient(90deg,#6d5a3a,#e6c98f,#7a6544)', boxShadow: '4px 0 10px rgba(0,0,0,0.5)'}} />
          </div>
        </Plane>
        <Plane x={0} y={-150} z={10} w={4} h={70} sharp>
          <div style={{width: '100%', height: '100%', background: '#8a857b'}} />
        </Plane>
        <Group x={0} y={-80} z={12}>
          <Plane x={0} y={0} z={0} w={250} h={92} sharp>
            <Sign open={open} lights={Math.max(lights, amb)} />
          </Plane>
        </Group>
      </Group>

      {/* street clock on a bracket from the fascia */}
      <Plane x={720} y={-330} z={70} w={320} h={320} sharp>
        <WallClock min={min} size={320} glow={clockGlow} digital={digital} />
      </Plane>
      <Plane x={720} y={-515} z={60} w={16} h={60} sharp>
        <div style={{width: '100%', height: '100%', background: '#1c1c1e'}} />
      </Plane>

      {/* pavement: large concrete tiles, wet sheen, interior light spill */}
      {Array.from({length: 10}, (_, i) => {
        const z = 90 + i * 180;
        const k = i / 9;
        const spill = (1 - k * 0.8) * lights;
        return (
          <Plane key={i} x={0} y={F} z={z} rx={90} w={STORE.w + 6000} h={182} sharp>
            <div style={{width: '100%', height: '100%', position: 'relative', background: `rgb(${Math.round(lerp(58, 18, k) + 34 * amb)},${Math.round(lerp(56, 17, k) + 32 * amb)},${Math.round(lerp(52, 16, k) + 28 * amb)})`}}>
              <div style={{position: 'absolute', left: '18%', width: '64%', top: 0, bottom: 0, background: `radial-gradient(ellipse 50% 160% at 50% 0%, ${warmSpot(0.42 * (1 - k))}, transparent 70%)`, opacity: spill > 0 ? 1 : 0}} />
              {Array.from({length: 9}, (_, j) => (
                <div key={j} style={{position: 'absolute', left: `${(j + 1) * 10}%`, top: 0, bottom: 0, width: 2, background: 'rgba(0,0,0,0.28)'}} />
              ))}
              <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 2, background: 'rgba(0,0,0,0.3)'}} />
            </div>
          </Plane>
        );
      })}
    </Group>
  );
};
