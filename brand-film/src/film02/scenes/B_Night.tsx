import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {camSmooth, type SmoothKey} from '../../animations/camera';
import {CssWorld, Plane} from '../../components/CssWorld';
import {Phone} from '../../interfaces/Devices';
import {COLORS} from '../../config/theme';
import {Title, eyebrow, keyline} from '../../typography/Title';
import {EASE} from '../../utils/easing';
import {clamp, lerp} from '../../utils/math';
import {prog} from '../../utils/time';
import {b2} from '../time';
import {BrowserChrome, LV, Photo} from '../kit/atoms';
import {CatalogView, idsFor} from '../kit/Catalog';
import {ClientSite} from '../kit/ClientSite';
import {ProductPage} from '../kit/ProductPage';
import {NightLock, SearchScreen} from '../kit/Search';
import {CMP, COMPARE_IDS, CompareCard} from '../kit/Compare';

/**
 * 03 — MAS SEUS CLIENTES NÃO TÊM HORÁRIO PARA PROCURAR.
 * Darkness after closing. A small light: a phone screen, 22:47. It unlocks,
 * "Revestimentos para cozinha" is typed for real, results arrive. The camera
 * rises and reveals the night is full of lit screens — other people, other
 * searches — a constellation hanging in the dark. SEUS CLIENTES CONTINUAM
 * PROCURANDO. Then the camera dives back into the first phone, through the glass.
 */
const GLOW = b2('b_glow');
const PHONE_IN = b2('b_phone');
const TYPE = b2('b_type');
const RESULTS = b2('b_results');
const MORE = b2('b_more');
const TITLE = b2('b_title');
const THROUGH = b2('b_through');

const QUERY = 'Revestimentos para cozinha';
const OTHERS: Array<{q: string; t: string; pos: [number, number, number]; ry: number; delay: number}> = [
  {q: 'Móveis planejados', t: '22:51', pos: [-900, -980, -900], ry: 16, delay: 0},
  {q: 'Catálogo de pedras naturais', t: '23:04', pos: [880, -560, -1500], ry: -18, delay: 10},
  {q: 'Modelos de esquadrias', t: '23:26', pos: [-1080, 520, -2000], ry: 20, delay: 20},
  {q: 'Iluminação para sala', t: '23:40', pos: [980, 980, -1100], ry: -14, delay: 30},
  {q: 'Empresas de acabamento', t: '00:12', pos: [60, -1500, -2600], ry: 4, delay: 40},
  {q: 'Porcelanato para área externa', t: '00:27', pos: [-300, 1500, -3100], ry: 8, delay: 50},
  {q: 'Bancada de quartzito', t: '00:41', pos: [1500, 220, -3300], ry: -20, delay: 60},
];

export const B_Night: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  const typed = prog(f, TYPE, TYPE + QUERY.length * 2.6, EASE.linear);
  const res = prog(f, RESULTS, RESULTS + 40, EASE.linear);
  const unlocked = f >= TYPE - 18;
  const keys: SmoothKey[] = [
    {f: from, pos: [0, 120, 3200], target: [0, 40, 0], lens: 40, aperture: 1.6},
    {f: PHONE_IN + 30, pos: [140, 80, 1900], target: [0, 20, 0], lens: 40, aperture: 1.4},
    {f: TYPE + 20, pos: [40, -30, 1260], target: [0, -40, 0], lens: 42, aperture: 1.2},
    {f: RESULTS + 20, pos: [-20, 0, 1320], target: [0, 0, 0], lens: 42, aperture: 1.2, stop: true},
    {f: TITLE + 10, pos: [260, -240, 4300], target: [0, -160, -1100], lens: 32, aperture: 1.0},
    {f: THROUGH - 30, pos: [160, -140, 3500], target: [0, -80, -600], lens: 34, aperture: 1.0},
    {f: THROUGH + 30, pos: [0, 0, 260], target: [0, 0, -400], lens: 40, aperture: 0.6},
  ];
  const cam = camSmooth(f, keys, 1.4);
  const glow = EASE.out(prog(f, GLOW, GLOW + 60, EASE.linear));
  const constellation = prog(f, MORE - 10, MORE + 50, EASE.out);
  const mainScreen = unlocked ? (
    <SearchScreen query={QUERY} typed={typed} results={res} clock="22:47" hi={prog(f, RESULTS + 60, RESULTS + 80)} />
  ) : (
    <NightLock time="22:47" />
  );
  const through = prog(f, THROUGH, THROUGH + 30, EASE.in);
  // zoom-blur exit: the camera keeps pushing into the phone while the image
  // defocuses until nothing is left (then the next scene emerges from the dark)
  const blurOut = prog(f, THROUGH - 14, THROUGH + 40, EASE.inOut);
  const fadeOut = prog(f, THROUGH + 6, THROUGH + 52, EASE.inOut);
  return (
    <AbsoluteFill style={{background: '#030304'}}>
      {/* the screen's own light on the darkness */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 50% 32% at 50% 50%, rgba(120,140,255,${0.16 * glow * (1 - constellation * 0.6)}), transparent 70%)`}} />
      <div style={{position: 'absolute', inset: 0, filter: blurOut > 0 ? `blur(${blurOut * 40}px) brightness(${1 + blurOut * 0.45})` : undefined, transform: `scale(${1 + blurOut * 0.12})`, opacity: 1 - fadeOut * 0.85}}>
      <CssWorld cam={cam}>
        {OTHERS.map((o, i) => {
          const k = clamp((constellation * 60 - o.delay * 0.3) / 30);
          if (k <= 0.01) return null;
          const tq = prog(f, MORE + o.delay, MORE + o.delay + o.q.length * 2.4, EASE.linear);
          return (
            <React.Fragment key={o.q}>
              <Plane x={o.pos[0]} y={o.pos[1]} z={o.pos[2] - 40} w={900} h={1300} opacity={k * 0.5}>
                <div style={{width: '100%', height: '100%', background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(120,140,255,0.22), transparent 70%)'}} />
              </Plane>
              <Phone x={o.pos[0]} y={o.pos[1]} z={o.pos[2]} ry={o.ry + Math.sin((f + i * 40) / 70) * 4} rz={Math.sin((f + i * 30) / 90) * 2} lit={k} screen={<SearchScreen query={o.q} typed={tq} results={prog(f, MORE + o.delay + 50, MORE + o.delay + 80, EASE.linear)} clock={o.t} />} />
            </React.Fragment>
          );
        })}
        <Plane x={0} y={0} z={-60} w={1100} h={1500} opacity={glow * 0.8}>
          <div style={{width: '100%', height: '100%', background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(140,160,255,0.28), transparent 70%)'}} />
        </Plane>
        <Phone x={0} y={0} z={0} ry={lerp(-14, 0, prog(f, PHONE_IN, TYPE))} rx={lerp(8, 0, prog(f, PHONE_IN, TYPE))} lit={0.25 + 0.75 * glow} light={glow} screen={mainScreen} />
      </CssWorld>
      </div>
      {/* fly-through: the glass fills the frame and dissolves into the dark */}
      <AbsoluteFill style={{background: '#0f1013', opacity: through * through * 0.4}} />
      <Title f={f} at={TITLE} out={THROUGH - 46} anchor="center" scrim={1.1} lines={[eyebrow('SEUS CLIENTES', 40), {...keyline('CONTINUAM', 118), delay: 10}, {...keyline('PROCURANDO.', 118, COLORS.accentSoft), delay: 18}]} />
    </AbsoluteFill>
  );
};

/**
 * 04 — ENQUANTO VOCÊ DESCANSA, ALGUÉM PODE ESTAR PESQUISANDO SEUS PRODUTOS.
 * Inside the phone: a digital space of pages floating in depth — company
 * sites, product photos, catalogue pages. The camera travels through them like
 * a journey of discovery; the night advances discreetly: 22:47 → 23:18 → 00:32.
 */
const T1 = b2('b_t1');
const T2 = b2('b_t2');
const T3 = b2('b_t3');
const COMPARE = b2('c_compare');

const STOPS: Array<{z: number; x: number; y: number}> = [
  {z: -400, x: -60, y: 0},
  {z: -2400, x: 160, y: -40},
  {z: -4400, x: -120, y: 30},
  {z: -6400, x: 0, y: 0},
];

export const B_Tunnel: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  const keys: SmoothKey[] = [
    {f: from, pos: [0, 0, 1400], target: [0, 0, -400], lens: 36, aperture: 0.7},
    {f: T1 + 40, pos: [-60, 0, 520], target: [-60, 0, -400], lens: 36, aperture: 0.7},
    {f: T2, pos: [120, -30, -1300], target: [160, -40, -2400], lens: 36, aperture: 0.7},
    {f: T3, pos: [-110, 20, -3350], target: [-120, 30, -4400], lens: 36, aperture: 0.7},
    {f: COMPARE, pos: [0, 0, STOPS[3].z + CMP.dist], target: [0, 0, STOPS[3].z], lens: CMP.lens, aperture: 0.6, stop: true},
  ];
  const cam = camSmooth(f, keys, 1.0);
  const clock = f < T2 ? '22:47' : f < T3 ? '23:18' : '00:32';
  const tick = (at: number) => Math.exp(-Math.max(0, f - at) / 10) * (f >= at ? 1 : 0);
  const flash = Math.max(tick(T2), tick(T3));
  const enter = prog(f, from, from + 44, EASE.out);
  const unfocus = 1 - prog(f, from, from + 56, EASE.out);
  return (
    <AbsoluteFill style={{background: '#08090b', opacity: enter}}>
      <div style={{position: 'absolute', inset: 0, filter: unfocus > 0.005 ? `blur(${unfocus * 30}px) brightness(${1 + unfocus * 0.35})` : undefined, transform: `scale(${1 + unfocus * 0.08})`}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 45%, rgba(81,112,255,0.10), transparent 70%)'}} />
      <CssWorld cam={cam}>
        {/* stop 1 — a company site */}
        <Plane x={STOPS[0].x} y={STOPS[0].y} z={STOPS[0].z} w={1440} h={900} scale={0.62} sharp>
          <BrowserChrome w={1440} h={900} url="marmorariafloripa.com.br">
            <div style={{transform: `translateY(${-prog(f, T1, T2, EASE.inOut) * 300}px)`}}>
              <ClientSite t={f - from} />
            </div>
          </BrowserChrome>
        </Plane>
        {/* floating photo results around */}
        {[
          ['nero-marquina', -620, -700, -1200, -8],
          ['taj-mahal', 640, 620, -1500, 6],
          ['metro-salvia', -680, 640, -2900, 5],
          ['azul-macaubas', 720, -640, -3300, -6],
          ['verde-alpi', -700, -560, -5000, 4],
          ['travertino-romano', 680, 560, -5400, -4],
        ].map(([id, x, y, z, r]) => (
          <Plane key={id as string} x={x as number} y={y as number} z={z as number} rz={r as number} w={420} h={520}>
            <div style={{width: '100%', height: '100%', borderRadius: 18, overflow: 'hidden', background: LV.panel, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
              <Photo id={id as string} style={{height: 420}} />
              <div style={{padding: '14px 18px', fontFamily: LV.serif, fontSize: 30, color: LV.text}}>{(id as string).split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')}</div>
            </div>
          </Plane>
        ))}
        {/* stop 2 — a product page */}
        <Plane x={STOPS[1].x} y={STOPS[1].y} z={STOPS[1].z} w={386} h={864} scale={1.05} sharp>
          <div style={{borderRadius: 36, overflow: 'hidden', boxShadow: '0 40px 90px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)'}}>
            <ProductPage id="taj-mahal" H={864} topInset={40} reveal={prog(f, T2 - 40, T2 + 40, EASE.linear)} gallery={prog(f, T2 + 20, T2 + 50, EASE.inOut)} />
          </div>
        </Plane>
        {/* stop 3 — a catalogue page */}
        <Plane x={STOPS[2].x} y={STOPS[2].y} z={STOPS[2].z} w={1440} h={900} scale={0.62} sharp>
          <BrowserChrome w={1440} h={900} url="marmorariafloripa.com.br/catalogo">
            <CatalogView mode="desktop" W={1440} H={856} from={{ids: idsFor(0), cat: 0}} scroll={prog(f, T3, T3 + 80) * 120} />
          </BrowserChrome>
        </Plane>
        {/* stop 4 — three cards waiting to be compared (hand-off to scene 05) */}
        {COMPARE_IDS.map((id, i) => (
          <Plane key={id} x={(i - 1) * CMP.dx} y={0} z={STOPS[3].z} w={CMP.w} h={CMP.h} sharp>
            <CompareCard id={id} k={0} />
          </Plane>
        ))}
      </CssWorld>
      </div>
      {/* discreet night clock */}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 22px', borderRadius: 99, background: 'rgba(8,9,11,0.7)', boxShadow: `inset 0 0 0 1px rgba(255,255,255,${0.1 + flash * 0.3})`, opacity: prog(f, from + 20, from + 50) * (1 - prog(f, COMPARE - 30, COMPARE))}}>
          <div style={{width: 10, height: 10, borderRadius: 10, background: COLORS.accentSoft, boxShadow: `0 0 ${10 + flash * 20}px ${COLORS.accent}`}} />
          <div style={{fontFamily: "'Geist Variable', sans-serif", fontSize: 40, fontWeight: 400, color: '#F5F5F5', letterSpacing: '0.06em', fontVariantNumeric: 'tabular-nums', transform: `translateY(${-flash * 6}px)`}}>{clock}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
