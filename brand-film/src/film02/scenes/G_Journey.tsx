import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {WA} from '../../interfaces/PhoneScreens';
import {COLORS} from '../../config/theme';
import {Title, keyline} from '../../typography/Title';
import {EASE} from '../../utils/easing';
import {clamp} from '../../utils/math';
import {prog} from '../../utils/time';
import {b2, s2} from '../time';
import {CLIENT, P} from '../data';
import {Btn, LV, Photo, SI} from '../kit/atoms';
import {CatalogView, idsFor} from '../kit/Catalog';
import {ChatScreen, type Msg} from '../kit/Chat';
import {ProductPage} from '../kit/ProductPage';
import {SCR, Screen2D} from '../kit/Screen2D';

/**
 * 17 — SEU CLIENTE ENCONTRA O QUE PROCURA, CONHECE SEUS PRODUTOS E CHEGA ATÉ
 * VOCÊ MAIS PREPARADO PARA COMPRAR.
 * One continuous journey on the phone: catalogue → category → filter → product
 * → photos → specs → add to the quote list (three items) → SOLICITAR ORÇAMENTO
 * → WhatsApp opens with the request already written → send. (A request, not a
 * guaranteed sale.)
 */
const OPEN = b2('g_open');
const CAT = b2('g_cat');
const FILTER = b2('g_filter');
const SELECT = b2('g_select');
const SPECS = b2('g_specs');
const ADD = b2('g_add');
const QUOTE = b2('g_quote');
const WAO = b2('g_wa');
const SEND = b2('g_send');

const QUOTE_IDS = ['taj-mahal', 'calacatta-oro', 'nero-marquina'];
const PREFILL = 'Olá! Estava navegando pelo catálogo de vocês e gostaria de solicitar um orçamento para os seguintes produtos:';

const Tap: React.FC<{x: number; y: number; at: number; f: number}> = ({x, y, at, f}) => {
  const t = (f - at) / 18;
  if (t < -0.3 || t > 1) return null;
  const k = clamp(t);
  return (
    <div style={{position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: 44, background: `rgba(255,255,255,${0.35 * (1 - k)})`, boxShadow: `0 0 0 ${2 + k * 14}px rgba(255,255,255,${0.25 * (1 - k)})`, transform: `scale(${0.6 + k * 0.5})`, zIndex: 20}} />
  );
};

const QuoteSheet: React.FC<{k: number; press: number}> = ({k, press}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 470, transform: `translateY(${(1 - k) * 500}px)`, background: '#1a1814', borderRadius: '26px 26px 0 0', boxShadow: '0 -30px 60px rgba(0,0,0,0.55)', padding: '14px 18px', fontFamily: LV.sans, color: LV.text, zIndex: 8}}>
    <div style={{width: 44, height: 5, borderRadius: 5, background: 'rgba(255,255,255,0.25)', margin: '0 auto 14px'}} />
    <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 19, fontWeight: 600}}>
      <SI name="bag" size={20} color={LV.sand} /> Lista de orçamento
      <div style={{flex: 1}} />
      <span style={{fontSize: 14, color: LV.mute, fontWeight: 500}}>3 itens</span>
    </div>
    <div style={{marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10}}>
      {QUOTE_IDS.map((id) => (
        <div key={id} style={{display: 'flex', alignItems: 'center', gap: 12, padding: 9, borderRadius: 14, background: LV.panel, boxShadow: `inset 0 0 0 1px ${LV.line}`}}>
          <Photo id={id} style={{width: 58, height: 58, borderRadius: 10, flexShrink: 0}} sheen={0.3} />
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{fontFamily: LV.serif, fontSize: 22}}>{P(id).name}</div>
            <div style={{fontSize: 12.5, color: LV.mute, marginTop: 2}}>
              {P(id).cat} · {P(id).finish} · {P(id).thick.split(' ·')[0]}
            </div>
          </div>
          <SI name="check" size={18} color={COLORS.success} />
        </div>
      ))}
    </div>
    <div style={{position: 'absolute', left: 18, right: 18, bottom: 26}}>
      <Btn size={15} press={press} style={{width: '100%', letterSpacing: '0.08em', fontWeight: 700}}>
        SOLICITAR ORÇAMENTO
      </Btn>
    </div>
  </div>
);

export const G_Journey: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  // where the screen sits (moves down a little to leave room for the title)
  const dy = prog(f, OPEN, OPEN + 50, EASE.inOut) * 60;
  // ── catalogue phases
  const backToCat = prog(f, OPEN, OPEN + 26, EASE.inOut);
  const t1 = prog(f, CAT, CAT + 36, EASE.linear);
  const t2 = prog(f, FILTER + 10, FILTER + 44, EASE.linear);
  const SEL2 = ADD + 30; // back to the catalogue to add two more
  const t3 = prog(f, SEL2, SEL2 + 34, EASE.linear);
  const all = {ids: idsFor(0), cat: 0};
  const quartz = {ids: idsFor(3), cat: 3};
  const quartzF = {ids: idsFor(3, ['Bancadas']), cat: 3, filters: ['Bancadas']};
  const quote: Record<string, number> = {
    'taj-mahal': prog(f, ADD + 6, ADD + 16),
    'calacatta-oro': prog(f, SEL2 + 44, SEL2 + 54),
    'nero-marquina': prog(f, SEL2 + 64, SEL2 + 74),
  };
  const catState = f < FILTER ? {from: all, to: quartz, k: t1} : f < SEL2 ? {from: quartz, to: quartzF, k: t2} : {from: quartzF, to: all, k: t3};
  const pickK = prog(f, SELECT - 8, SELECT + 4);
  // ── product page
  const page = prog(f, SELECT + 4, SELECT + 30, EASE.inOut) * (1 - prog(f, SEL2 - 14, SEL2 + 10, EASE.inOut));
  const gallery = prog(f, SELECT + 28, SELECT + 38, EASE.inOut) + prog(f, SELECT + 40, SELECT + 52, EASE.inOut);
  const specHi = Math.floor(clamp((f - SPECS) / 14, 0, 4.99));
  const specK = prog(f, SPECS, SPECS + 10) * (1 - prog(f, ADD - 10, ADD));
  // ── quote sheet → WhatsApp
  const sheet = prog(f, QUOTE - 8, QUOTE + 14, EASE.out);
  const reqPress = prog(f, WAO - 10, WAO + 4, EASE.linear);
  const wa = prog(f, WAO, WAO + 26, EASE.inOut);
  const sendPress = prog(f, SEND - 6, SEND + 8, EASE.linear);
  const draft = 1 - prog(f, SEND + 2, SEND + 14, EASE.inOut);
  const msgs: Msg[] = [
    {kind: 'text', side: 'out', at: 0, text: 'Olá! Quais modelos vocês têm disponíveis?', time: '23:18'},
    {kind: 'link', side: 'in', at: 0, time: '23:19'},
    {kind: 'quote', side: 'out', at: SEND + 6, ids: QUOTE_IDS, time: '23:31'},
  ];
  // taps (screen-local coordinates)
  const taps: Array<[number, number, number]> = [
    [315, 226, CAT - 10],
    [348, 177, FILTER - 8],
    [100, 380, SELECT - 12],
    [150, 790, ADD - 4],
    [34, 73, SEL2 - 26],
    [160, 333, SEL2 + 38],
    [343, 333, SEL2 + 58],
    [322, 72, QUOTE - 16],
    [193, 815, WAO - 10],
    [355, 826, SEND - 6],
  ];
  return (
    <AbsoluteFill style={{background: '#08090b'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 55% at 50% 58%, rgba(201,166,107,0.08), transparent 70%)'}} />
      <Screen2D dy={dy} clock={f < WAO ? '23:18' : '23:31'}>
        {/* catalogue */}
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - backToCat) * -60}px)`, opacity: backToCat}}>
          <CatalogView mode="mobile" W={386} H={864} topInset={SCR.TOP} from={catState.from} to={catState.to} k={catState.k} selected={f < SEL2 ? 'taj-mahal' : undefined} selectK={pickK} press={pickK} quote={quote} />
        </div>
        {/* F ended on this page: it slides away to reveal the catalogue */}
        {backToCat < 1 ? (
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${backToCat * 386}px)`}}>
            <ProductPage id="taj-mahal" H={864} topInset={SCR.TOP} reveal={1} />
          </div>
        ) : null}
        {/* product page (opened from the card) */}
        {page > 0 ? (
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - page) * 386}px)`, boxShadow: '-20px 0 40px rgba(0,0,0,0.4)'}}>
            <ProductPage id="taj-mahal" H={864} topInset={SCR.TOP} reveal={1} gallery={gallery} hi={specHi} hiK={specK} addPress={prog(f, ADD - 6, ADD + 8, EASE.linear)} added={quote['taj-mahal']} />
          </div>
        ) : null}
        {/* quote list */}
        {sheet > 0 && wa < 1 ? (
          <>
            <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.5 * sheet})`, zIndex: 7}} />
            <QuoteSheet k={sheet} press={reqPress} />
          </>
        ) : null}
        {/* WhatsApp with the pre-filled request */}
        {wa > 0 ? (
          <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - wa) * 864}px)`, zIndex: 9}}>
            <ChatScreen f={f} msgs={msgs} clock="23:31" sendPress={sendPress} draft={draft > 0.5 ? ' ' : ''} draftK={0} />
            {draft > 0.01 ? (
              <div style={{position: 'absolute', left: 8, right: 62, bottom: 14, padding: '12px 14px', borderRadius: 22, background: '#2A3942', color: WA.text, fontFamily: LV.sans, fontSize: 14.5, lineHeight: 1.4, opacity: draft, transform: `translateY(${(1 - draft) * 20}px)`}}>
                {PREFILL}
                {QUOTE_IDS.map((id) => (
                  <div key={id} style={{marginTop: 4}}>
                    • {P(id).name} — {P(id).cat}, {P(id).finish.toLowerCase()}
                  </div>
                ))}
                <div style={{marginTop: 4, color: '#8696A0', fontSize: 12.5}}>via {CLIENT.domain}/catalogo</div>
              </div>
            ) : null}
          </div>
        ) : null}
        {taps.map(([x, y, at], i) => (
          <Tap key={i} x={x} y={y} at={at} f={f} />
        ))}
      </Screen2D>
      <Title f={f} at={s2(90.2)} out={s2(93.4)} lines={[keyline('MAIS PREPARADO', 92), keyline('PARA COMPRAR.', 92, COLORS.accentSoft)]} />
    </AbsoluteFill>
  );
};
