import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {StatusBar} from '../../interfaces/PhoneScreens';
import {FONTS} from '../../config/theme';
import {EASE} from '../../utils/easing';
import {lerp} from '../../utils/math';
import {prog} from '../../utils/time';
import {b2, s2, sceneEnd2} from '../time';
import {CLIENT} from '../data';
import {BrowserChrome} from '../kit/atoms';
import {CatalogView, idsFor} from '../kit/Catalog';
import {ChatScreen, type Msg} from '../kit/Chat';
import {SCR} from '../kit/Screen2D';

/**
 * 18 — PELO CELULAR, NOTEBOOK OU TABLET.
 * The phone steps back and becomes part of a product stage: the notebook and
 * the tablet light up beside it, each showing the same catalogue in its own
 * responsive layout; one category change re-flows all three at once.
 * (Every device whole and solid; nothing enters from outside the frame.)
 */
const PULL = b2('h_pull');
const LAP = b2('h_laptop');
const TAB = b2('h_tablet');
const RESP = b2('h_resp');
const FINAL = b2('h_final');
const END = sceneEnd2('s18-dispositivos');

const Glass: React.FC<{x: number; y: number; w: number; h: number; r: number; bezel: number; edge: string; scale?: number; opacity?: number; ry?: number; rx?: number; children: React.ReactNode; island?: boolean}> = ({x, y, w, h, r, bezel, edge, scale = 1, opacity = 1, ry = 0, rx = 0, children, island}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `perspective(2400px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${scale})`, opacity}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: r, background: '#060607', boxShadow: `inset 0 0 0 2.5px ${edge}, inset 0 0 0 5px #0b0b0d, 0 ${h * 0.08}px ${h * 0.2}px rgba(0,0,0,0.6)`, padding: bezel, boxSizing: 'border-box'}}>
      <div style={{width: '100%', height: '100%', borderRadius: Math.max(4, r - bezel), overflow: 'hidden', position: 'relative', background: '#000'}}>
        {children}
        {island ? <div style={{position: 'absolute', left: '50%', top: '1.6%', width: '30%', height: '3.6%', marginLeft: '-15%', borderRadius: 40, background: '#000', zIndex: 10}} /> : null}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.09), transparent 38%)', pointerEvents: 'none'}} />
      </div>
    </div>
  </div>
);

const Fit: React.FC<{nw: number; nh: number; w: number; h: number; children: React.ReactNode}> = ({nw, nh, w, h, children}) => (
  <div style={{position: 'absolute', inset: 0}}>
    <div style={{width: nw, height: nh, transform: `scale(${w / nw}, ${h / nh})`, transformOrigin: '0 0'}}>{children}</div>
  </div>
);

const Ground: React.FC<{x: number; y: number; w: number; o?: number}> = ({x, y, w, o = 1}) => (
  <div style={{position: 'absolute', left: x - w * 0.6, top: y, width: w * 1.2, height: w * 0.12, borderRadius: '50%', background: 'radial-gradient(ellipse at 50% 30%, rgba(0,0,0,0.8), transparent 70%)', opacity: o, filter: 'blur(6px)'}} />
);

const Label: React.FC<{x: number; y: number; text: string; k: number}> = ({x, y, text, k}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - k) * 16}px)`, opacity: k, fontFamily: FONTS.sans, fontSize: 30, letterSpacing: '0.3em', color: '#D4D4D8', fontWeight: 500, whiteSpace: 'nowrap'}}>{text}</div>
);

export const H_Devices: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  const t = f - PULL;
  const fl = (k: number, a = 1) => ({ry: Math.sin(t / 70 + k) * 4 * a, rx: Math.sin(t / 90 + k * 2) * 1.6 * a, y: Math.sin(t / 55 + k) * 7 * a});

  // phone: from the Screen2D hero (scale .94 around 50% 40%, dy 60) → right-front position
  const pull = prog(f, PULL, PULL + 60, EASE.inOut);
  const heroW = SCR.W * 0.94;
  const heroH = SCR.H * 0.94;
  const heroTop = SCR.Y + 60 + SCR.H * 0.4 * (1 - 0.94);
  const heroGW = heroW / 0.94; // Glass content = w − 2·bezel (bezel = 3% of w)
  const hero = {x: 540, y: heroTop + heroH / 2, w: heroGW, h: heroH + heroGW * 0.06};
  const PHh = 700;
  const fin = {x: 815, y: 1300, w: PHh * (410 / 888), h: PHh};
  const ph = {x: lerp(hero.x, fin.x, pull), y: lerp(hero.y, fin.y, pull), w: lerp(hero.w, fin.w, pull), h: lerp(hero.h, fin.h, pull)};
  const phContent = prog(f, PULL + 6, PULL + 34, EASE.linear);

  const lapK = prog(f, LAP, LAP + 40, EASE.out);
  const tabK = prog(f, TAB, TAB + 40, EASE.out);
  const LW = 900;
  const LH = LW * 0.625;
  const TW = 600;
  const TH = TW * (820 / 1120);
  const lap = {x: 540, y: 760};
  const tab = {x: 345, y: 1330};
  const resp = prog(f, RESP, RESP + 50, EASE.linear);
  const scroll = prog(f, FINAL, END, EASE.inOut);
  const st = {from: {ids: idsFor(0), cat: 0}, to: {ids: idsFor(1), cat: 1}, k: resp};
  const f0 = fl(0, 0.7);
  const f1 = fl(1.7, 0.7);
  const f2 = fl(3.1, 0.9 * pull);
  const msgs: Msg[] = [
    {kind: 'text', side: 'out', at: 0, text: 'Olá! Quais modelos vocês têm disponíveis?', time: '23:18'},
    {kind: 'link', side: 'in', at: 0, time: '23:19'},
    {kind: 'quote', side: 'out', at: 0, ids: ['taj-mahal', 'calacatta-oro', 'nero-marquina'], time: '23:31'},
  ];
  const stage = prog(f, PULL + 10, PULL + 60);
  return (
    <AbsoluteFill style={{background: '#08090b'}}>
      {/* product stage */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 45% at 50% 48%, rgba(201,166,107,0.16), rgba(30,26,20,0.4) 45%, #060607 82%)', opacity: stage}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 0%, transparent 74%, rgba(201,166,107,0.06) 74.4%, transparent 84%)', opacity: stage}} />

      {/* notebook */}
      {lapK > 0 ? (
        <>
          <Ground x={lap.x} y={lap.y + LH / 2 + LW * 0.07} w={LW} o={lapK * 0.8} />
          <div style={{position: 'absolute', left: lap.x - LW * 0.56, top: lap.y + LH / 2 + f0.y, width: LW * 1.12, height: LW * 0.075 * lapK, transform: `perspective(2400px) rotateY(${f0.ry}deg)`, clipPath: 'polygon(4% 0, 96% 0, 100% 100%, 0 100%)', background: 'linear-gradient(180deg,#c9ccd1,#e6e8eb 55%,#9fa3a9)', opacity: lapK}} />
          <Glass x={lap.x} y={lap.y + f0.y} w={LW} h={LH} r={16} bezel={14} edge="#b9bcc1" scale={0.9 + 0.1 * lapK} opacity={lapK} ry={f0.ry} rx={f0.rx}>
            <Fit nw={1440} nh={900} w={LW - 28} h={LH - 28}>
              <BrowserChrome w={1440} h={900} url={`${CLIENT.domain}/catalogo`}>
                <CatalogView mode="desktop" W={1440} H={856} from={st.from} to={st.to} k={st.k} scroll={scroll * 160} />
              </BrowserChrome>
            </Fit>
          </Glass>
        </>
      ) : null}

      {/* tablet */}
      {tabK > 0 ? (
        <>
          <Ground x={tab.x} y={tab.y + TH / 2 + 4} w={TW} o={tabK * 0.8} />
          <Glass x={tab.x} y={tab.y + f1.y} w={TW} h={TH} r={30} bezel={16} edge="#8a877f" scale={0.9 + 0.1 * tabK} opacity={tabK} ry={f1.ry + 6} rx={f1.rx}>
            <Fit nw={1120} nh={820} w={TW - 32} h={TH - 32}>
              <CatalogView mode="tablet" W={1120} H={820} topInset={20} from={st.from} to={st.to} k={st.k} scroll={scroll * 140} />
            </Fit>
          </Glass>
        </>
      ) : null}

      {/* phone (the hero, stepping back) */}
      <Ground x={ph.x} y={ph.y + ph.h / 2 + 4} w={ph.w} o={pull * 0.8} />
      <Glass x={ph.x} y={ph.y + f2.y} w={ph.w} h={ph.h} r={ph.w * 0.17} bezel={ph.w * 0.03} edge="#8a877f" ry={f2.ry - 6 * pull} rx={f2.rx} island>
        <Fit nw={386} nh={864} w={ph.w - 2 * ph.w * 0.03} h={ph.h - 2 * ph.w * 0.03}>
          <div style={{position: 'absolute', inset: 0, opacity: 1 - phContent}}>
            <ChatScreen f={f} msgs={msgs} clock="23:31" />
          </div>
          <div style={{position: 'absolute', inset: 0, opacity: phContent}}>
            <CatalogView mode="mobile" W={386} H={864} topInset={SCR.TOP} from={st.from} to={st.to} k={st.k} scroll={scroll * 120} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 0}}>
              <StatusBar time="23:31" />
            </div>
          </div>
        </Fit>
      </Glass>

      <Label x={fin.x} y={fin.y + PHh / 2 + 40} text="CELULAR" k={prog(f, s2(94.7), s2(95.2)) * pull} />
      <Label x={lap.x} y={lap.y - LH / 2 - 70} text="NOTEBOOK" k={prog(f, s2(95.3), s2(95.8))} />
      <Label x={tab.x} y={tab.y + TH / 2 + 40} text="TABLET" k={prog(f, s2(96.0), s2(96.5))} />
    </AbsoluteFill>
  );
};
