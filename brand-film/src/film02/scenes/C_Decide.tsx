import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {camSmooth, type SmoothKey} from '../../animations/camera';
import {CssWorld, Plane} from '../../components/CssWorld';
import {COLORS} from '../../config/theme';
import {Title, keyline} from '../../typography/Title';
import {EASE} from '../../utils/easing';
import {clamp, lerp} from '../../utils/math';
import {prog} from '../../utils/time';
import {b2, s2, sceneEnd2} from '../time';
import {CLIENT} from '../data';
import {LV, SI, type SiteIcon} from '../kit/atoms';
import {CMP, COMPARE_IDS, CompareCard, FragAsk, FragChat, FragPdf, FragSheet, SparsePage} from '../kit/Compare';
import {ProductPage} from '../kit/ProductPage';

/**
 * 05 — COMPARANDO OPÇÕES. Three products side by side; the camera glides along
 * the rows (dimensions, variations); one option is swapped for another.
 * 06 — BUSCANDO INFORMAÇÕES. The middle card opens into its detail page. Around
 * it, information arrives the scattered way — a forwarded photo, a PDF, a
 * spreadsheet, loose questions — and is drawn into the organised page.
 * 07 — DECIDINDO ONDE COMPRAR. A sparse page next to a complete one; the camera
 * settles on the complete experience and its trust markers light up.
 */
const COMPARE = b2('c_compare');
const ZOOM = b2('c_zoom');
const SWAP = b2('c_swap');
const PAGE = b2('c_page');
const SCATTER = b2('c_scatter');
const ABSORB = SCATTER + 108;
const DECIDE = b2('c_decide');
const TOPRO = b2('c_toPro');
const TRUST = b2('c_trust');
const END = sceneEnd2('s07-decidindo');

const SWAP_TO = 'preto-sao-gabriel';
const PAGE_ID = COMPARE_IDS[1];
const PRO_X = 240;
const PG = 1.15;
const PAGE_Y = 170; // page sits below the title block while it is alone // page scale in the decision split

type Frag = {el: React.ReactNode; pos: [number, number, number]; rz: number; delay: number; scale?: number};
const FRAGS: Frag[] = [
  {el: <FragChat id="calacatta-oro" caption="É essa aqui?" time="23:06" />, pos: [-400, -560, 220], rz: -6, delay: 0},
  {el: <FragPdf name="catalogo_2023_v4_final.pdf" pages={38} />, pos: [420, -380, -160], rz: 5, delay: 8},
  {el: <FragAsk text="Qual é a espessura mesmo?" />, pos: [-380, 80, 320], rz: -3, delay: 16},
  {el: <FragSheet name="medidas_atualizada (2).xlsx" />, pos: [-380, 700, 80], rz: 4, delay: 24},
  {el: <FragAsk text="Me manda o PDF de novo?" />, pos: [400, 260, 260], rz: 3, delay: 32},
  {el: <FragChat id="taj-mahal" caption="Foto antiga, mas é parecida" time="23:09" />, pos: [420, 820, -60], rz: -4, delay: 40},
];

const TRUST_CHIPS: Array<{icon: SiteIcon; text: string; pos: [number, number, number]}> = [
  {icon: 'pin', text: CLIENT.city.replace('Showroom · ', 'Showroom na '), pos: [PRO_X - 150, -230, 190]},
  {icon: 'clock', text: 'Seg a Sex · 8h às 18h', pos: [PRO_X + 170, -40, 230]},
  {icon: 'ruler', text: 'Especificações técnicas', pos: [PRO_X - 170, 150, 210]},
  {icon: 'image', text: 'Fotos de cada material', pos: [PRO_X + 160, 330, 190]},
  {icon: 'chat', text: 'Atendimento pelo WhatsApp', pos: [PRO_X - 120, 480, 230]},
];

const Chip: React.FC<{icon: SiteIcon; text: string; k: number}> = ({icon, text, k}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      padding: '14px 20px 14px 14px',
      borderRadius: 18,
      background: 'rgba(22,20,17,0.92)',
      boxShadow: `0 24px 50px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(201,166,107,${0.25 + 0.35 * k})`,
      fontFamily: LV.sans,
      fontSize: 21,
      fontWeight: 600,
      color: LV.text,
      whiteSpace: 'nowrap',
      opacity: clamp(k * 1.6),
      transform: `translateY(${(1 - k) * 22}px) scale(${0.92 + 0.08 * k})`,
    }}
  >
    <div style={{width: 40, height: 40, borderRadius: 12, background: 'rgba(201,166,107,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <SI name={icon} size={22} color={LV.sand} />
    </div>
    {text}
    <SI name="check" size={20} color={COLORS.success} />
  </div>
);

export const C_Decide: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  const D = CMP.dist;
  const keys: SmoothKey[] = [
    {f: COMPARE, pos: [0, 0, D], target: [0, 0, 0], lens: CMP.lens, aperture: 0.6, stop: true},
    {f: ZOOM - 10, pos: [0, 30, D - 120], target: [0, 40, 0], lens: CMP.lens, aperture: 0.6},
    {f: ZOOM + 34, pos: [-CMP.dx + 40, 200, 1020], target: [-CMP.dx + 60, 200, 0], lens: CMP.lens, aperture: 0.5},
    {f: SWAP - 16, pos: [CMP.dx - 40, 200, 1020], target: [CMP.dx - 60, 200, 0], lens: CMP.lens, aperture: 0.5},
    {f: SWAP + 40, pos: [0, 20, D - 60], target: [0, 20, 0], lens: CMP.lens, aperture: 0.6},
    {f: PAGE + 20, pos: [0, 60, D], target: [0, 60, 0], lens: CMP.lens, aperture: 0.6},
    {f: PAGE + 90, pos: [0, 110, 1640], target: [0, 110, 0], lens: CMP.lens, aperture: 0.5},
    {f: SCATTER + 6, pos: [0, 110, 1680], target: [0, 110, 0], lens: CMP.lens, aperture: 0.5},
    {f: SCATTER + 70, pos: [80, 90, 2350], target: [0, 90, 0], lens: CMP.lens, aperture: 0.7},
    {f: ABSORB + 20, pos: [30, 80, 2250], target: [0, 80, 0], lens: CMP.lens, aperture: 0.6},
    {f: DECIDE + 30, pos: [0, -120, 2150], target: [0, -120, 0], lens: CMP.lens, aperture: 0.5},
    {f: TOPRO + 50, pos: [PRO_X, -180, 1640], target: [PRO_X, -180, 0], lens: CMP.lens, aperture: 0.5},
    {f: END, pos: [PRO_X + 10, -190, 1580], target: [PRO_X, -180, 0], lens: CMP.lens, aperture: 0.5},
  ];
  const cam = camSmooth(f, keys, 0.8);

  // ── 05 compare
  const rowsK = prog(f, COMPARE + 4, COMPARE + 60, EASE.linear);
  const hiDim = prog(f, ZOOM + 10, ZOOM + 30) * (1 - prog(f, SWAP + 30, SWAP + 50));
  const hiVar = prog(f, SWAP + 34, SWAP + 50) * (1 - prog(f, PAGE - 20, PAGE));
  const flipA = prog(f, SWAP, SWAP + 16, EASE.in);
  const flipB = prog(f, SWAP + 16, SWAP + 34, EASE.out);
  // ── 06 page
  const open = prog(f, PAGE, PAGE + 34, EASE.inOut);
  const sideOut = prog(f, PAGE - 6, PAGE + 30, EASE.inOut);
  const pageReveal = prog(f, PAGE + 14, PAGE + 74, EASE.linear);
  const pageHiRow = Math.floor(clamp((f - (PAGE + 80)) / 22, 0, 4.99));
  const absorbHi = f > ABSORB ? Math.exp(-Math.max(0, f - ABSORB - 30) / 26) * prog(f, ABSORB + 4, ABSORB + 24) : 0;
  // ── 07 decide
  const split = prog(f, DECIDE - 10, DECIDE + 40, EASE.inOut);
  const sparseIn = prog(f, DECIDE, DECIDE + 40, EASE.out);
  const dimSparse = prog(f, TOPRO, TOPRO + 50, EASE.inOut);
  const pageX = lerp(0, PRO_X, split);
  const pageScale = lerp(1, PG, split);
  const pageY = lerp(0, PAGE_Y, open) * (1 - split);

  const title = (at: number, out: number, a: string, b: string) => (
    <Title f={f} at={at} out={out} lines={[keyline(a, 96), keyline(b, 96, COLORS.accentSoft)]} />
  );
  return (
    <AbsoluteFill style={{background: '#08090b'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 45%, rgba(81,112,255,0.10), transparent 70%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 45% at 60% 55%, rgba(201,166,107,0.10), transparent 70%)', opacity: dimSparse}} />
      <CssWorld cam={cam}>
        {/* 05 — the three cards (outer ones leave when the middle one opens) */}
        {COMPARE_IDS.map((id, i) => {
          if (i === 1) return null;
          const dir = i - 1;
          const x = dir * CMP.dx + dir * sideOut * 700;
          const o = 1 - sideOut;
          if (o <= 0.01) return null;
          if (i === 2) {
            return (
              <React.Fragment key={id}>
                {flipA < 1 ? (
                  <Plane x={x} y={0} z={0} ry={flipA * 90} w={CMP.w} h={CMP.h} opacity={o} sharp>
                    <CompareCard id={id} k={rowsK} hi={2} hiK={hiDim} />
                  </Plane>
                ) : null}
                {f >= SWAP + 16 ? (
                  <Plane x={x} y={0} z={0} ry={(1 - flipB) * -90} w={CMP.w} h={CMP.h} opacity={o} sharp>
                    <CompareCard id={SWAP_TO} k={1} hi={hiVar > 0 ? 3 : 2} hiK={Math.max(hiVar, hiDim)} />
                  </Plane>
                ) : null}
              </React.Fragment>
            );
          }
          return (
            <Plane key={id} x={x} y={0} z={0} w={CMP.w} h={CMP.h} opacity={o} sharp>
              <CompareCard id={id} k={rowsK} hi={hiVar > 0 ? 3 : 2} hiK={Math.max(hiDim, hiVar)} />
            </Plane>
          );
        })}
        {/* middle card → detail page (shared element) */}
        {open < 1 ? (
          <Plane x={0} y={pageY} z={0} w={CMP.w} h={CMP.h} scale={lerp(1, 1.3, open)} opacity={1 - clamp(open * 1.6)} sharp>
            <CompareCard id={PAGE_ID} k={rowsK} hi={hiVar > 0 ? 3 : 2} hiK={Math.max(hiDim, hiVar)} sel={prog(f, PAGE - 24, PAGE)} />
          </Plane>
        ) : null}
        {open > 0 ? (
          <Plane x={pageX} y={pageY} z={0} w={386} h={864} scale={lerp(0.78, 1, open) * pageScale} opacity={clamp(open * 1.6 - 0.2)} sharp>
            <div style={{borderRadius: 34, overflow: 'hidden', boxShadow: `0 50px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08), 0 0 0 ${2 * absorbHi}px rgba(201,166,107,${absorbHi})`}}>
              <ProductPage id={PAGE_ID} H={864} topInset={36} reveal={pageReveal} gallery={prog(f, PAGE + 50, PAGE + 80, EASE.inOut)} hi={f > ABSORB ? 1 + (Math.floor((f - ABSORB) / 10) % 4) : pageHiRow} hiK={f > ABSORB ? absorbHi : prog(f, PAGE + 80, PAGE + 96) * (1 - prog(f, SCATTER + 20, SCATTER + 40))} />
            </div>
          </Plane>
        ) : null}
        {/* 06 — scattered information, then drawn into the page */}
        {f > SCATTER - 4 && f < ABSORB + 50
          ? FRAGS.map((fr, i) => {
              const k = prog(f, SCATTER + fr.delay, SCATTER + fr.delay + 26, EASE.out);
              const drift = (f - SCATTER) * 0.35;
              const a = prog(f, ABSORB + i * 3, ABSORB + i * 3 + 30, EASE.inOut);
              const px = lerp(fr.pos[0] + (fr.pos[0] > 0 ? drift : -drift) * 0.4, 0, a);
              const py = lerp(fr.pos[1] + Math.sin((f + i * 40) / 50) * 14, PAGE_Y + 190, a);
              const pz = lerp(fr.pos[2], 30, a);
              return (
                <Plane key={i} x={px} y={py} z={pz} rz={fr.rz * (1 - a)} w={360} h={360} scale={(fr.scale ?? 1.45) * lerp(0.9 + 0.1 * k, 0.15, a)} opacity={k * (1 - clamp((a - 0.6) / 0.4))} sharp>
                  <div style={{width: 360, height: 360, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{fr.el}</div>
                </Plane>
              );
            })
          : null}
        {/* 07 — the limited experience next to the complete one */}
        {sparseIn > 0 ? (
          <Plane x={-PRO_X - (1 - sparseIn) * 260} y={0} z={0} w={386} h={864} scale={PG} opacity={sparseIn * lerp(1, 0.45, dimSparse)} sharp>
            <div style={{borderRadius: 34, overflow: 'hidden', boxShadow: '0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06)', filter: dimSparse > 0.01 ? `brightness(${1 - dimSparse * 0.25})` : undefined}}>
              <SparsePage />
            </div>
          </Plane>
        ) : null}
        {f > TRUST - 4
          ? TRUST_CHIPS.map((c, i) => {
              const k = prog(f, TRUST + i * 9, TRUST + i * 9 + 26, EASE.out);
              return (
                <Plane key={c.text} x={c.pos[0]} y={c.pos[1] - 100} z={c.pos[2]} w={480} h={80} sharp>
                  <div style={{width: 480, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <Chip icon={c.icon} text={c.text} k={k} />
                  </div>
                </Plane>
              );
            })
          : null}
      </CssWorld>
      {title(s2(25.8), s2(27.0), 'COMPARANDO', 'OPÇÕES.')}
      {title(s2(29.7), s2(33.5), 'BUSCANDO', 'INFORMAÇÕES.')}
      {title(s2(34.3), s2(37.9), 'DECIDINDO', 'ONDE COMPRAR.')}
    </AbsoluteFill>
  );
};
