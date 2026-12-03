import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE} from '../../utils/easing';
import {clamp, lerp} from '../../utils/math';
import {prog} from '../../utils/time';
import {b2, sceneEnd2} from '../time';
import {P} from '../data';
import {LV, Photo, SI, type SiteIcon} from '../kit/atoms';
import {CatalogView, idsFor} from '../kit/Catalog';
import {ChatScreen, type Msg} from '../kit/Chat';
import {ProductPage} from '../kit/ProductPage';
import {SCR, Screen2D} from '../kit/Screen2D';

/**
 * 15 — SEM PRECISAR ENVIAR DEZENAS DE FOTOS PELO WHATSAPP.
 * "Olá! Quais modelos vocês têm disponíveis?" — and the photos start arriving,
 * one after another. They lift out of the thread and organise themselves into
 * catalogue cards, which fold into one message: a link to the full catalogue.
 * A tap opens it. (WhatsApp stays the channel — the catalogue just does the
 * heavy lifting.)
 * 16 — SEM PRECISAR RESPONDER SEMPRE ÀS MESMAS PERGUNTAS.
 * The usual questions arrive around the phone; each one turns into the piece
 * of the site that already answers it.
 */
const CHAT = b2('f_chat');
const PHOTOS = b2('f_photos');
const GROUP = b2('f_group');
const LINK = b2('f_link');
const TAP = b2('f_tap');
const QUEST = b2('f_questions');
const TRANS = b2('f_transform');
const END = sceneEnd2('s16-perguntas');

const SENT: string[] = ['calacatta-oro', 'taj-mahal', 'nero-marquina', 'verde-alpi', 'azul-macaubas', 'branco-itaunas', 'preto-sao-gabriel', 'travertino-romano', 'terrazzo-bianco', 'metro-salvia', 'cimento-urbano', 'hexagono-terracota'];
const Q_TEXT = 'Olá! Quais modelos vocês têm disponíveis?';

type QA = {q: string; icon: SiteIcon; label: string; value: React.ReactNode; pos: [number, number]};
const QAS: QA[] = [
  {q: 'Qual é a medida?', icon: 'ruler', label: 'Dimensões', value: '330 × 200 cm', pos: [250, 470]},
  {q: 'Tem outras cores?', icon: 'drop', label: 'Variações', value: 'swatch', pos: [830, 640]},
  {q: 'Qual é o acabamento?', icon: 'sparkle', label: 'Acabamento', value: 'Levigado · Polido · Escovado', pos: [260, 860]},
  {q: 'Tem mais fotos?', icon: 'image', label: 'Galeria', value: '48 fotos em alta', pos: [820, 1080]},
  {q: 'Quais modelos vocês trabalham?', icon: 'grid', label: 'Catálogo', value: '12 materiais · 5 categorias', pos: [290, 1300]},
  {q: 'Onde fica a empresa?', icon: 'pin', label: 'Localização', value: 'Av. das Palmeiras, 1480', pos: [800, 1510]},
];

const QCard: React.FC<{qa: QA; k: number; t: number; out: number}> = ({qa, k, t, out}) => {
  // t: 0 = question bubble, 1 = site info card
  const e = EASE.inOut(t);
  const flip = Math.sin(e * Math.PI) * 0.06;
  const q = 1 - clamp(e * 2);
  const a = clamp(e * 2 - 1);
  return (
    <div
      style={{
        position: 'absolute',
        left: qa.pos[0],
        top: qa.pos[1],
        transform: `translate(-50%, -50%) translateY(${(1 - k) * 40}px) scale(${(0.9 + 0.1 * EASE.out(k)) * (1 - flip) * (1 - out * 0.7)})`,
        opacity: clamp(k * 2) * (1 - out),
        fontFamily: LV.sans,
      }}
    >
      {/* question (WhatsApp bubble) */}
      {q > 0 ? (
        <div style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', opacity: q, padding: '18px 24px', borderRadius: 22, borderTopLeftRadius: 6, background: '#202C33', color: '#E9EDEF', fontSize: 31, whiteSpace: 'nowrap', boxShadow: '0 24px 50px rgba(0,0,0,0.5)'}}>
          {qa.q}
          <div style={{fontSize: 17, color: '#8696A0', textAlign: 'right', marginTop: 4}}>23:2{Math.round(qa.pos[1] / 300)}</div>
        </div>
      ) : null}
      {/* answer (site info) */}
      {a > 0 ? (
        <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) scale(${0.92 + 0.08 * a})`, opacity: a, display: 'flex', alignItems: 'center', gap: 18, padding: '18px 26px 18px 18px', borderRadius: 22, background: 'rgba(28,26,22,0.96)', boxShadow: `0 24px 50px rgba(0,0,0,0.55), inset 0 0 0 1.5px rgba(201,166,107,0.55)`, whiteSpace: 'nowrap', color: LV.text}}>
          <div style={{width: 62, height: 62, borderRadius: 16, background: 'rgba(201,166,107,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <SI name={qa.icon} size={34} color={LV.sand} />
          </div>
          <div>
            <div style={{fontSize: 19, letterSpacing: '0.2em', color: LV.sand, fontWeight: 700, textTransform: 'uppercase'}}>{qa.label}</div>
            <div style={{fontSize: 29, fontWeight: 600, marginTop: 4, display: 'flex', gap: 10, alignItems: 'center'}}>
              {qa.value === 'swatch'
                ? P('taj-mahal').swatch.concat(P('calacatta-oro').swatch.slice(0, 1)).map((c) => <span key={c} style={{width: 34, height: 34, borderRadius: 34, background: c, boxShadow: '0 0 0 2px rgba(255,255,255,0.3)'}} />)
                : qa.value}
              {qa.value === 'swatch' ? <span style={{marginLeft: 4}}>4 opções</span> : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const F_WhatsApp: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  // thread before grouping: question + a flood of photos
  const before: Msg[] = [
    {kind: 'text', side: 'out', at: CHAT + 16, text: Q_TEXT, time: '23:18'},
    ...SENT.map((id, i): Msg => ({kind: 'photo', side: 'in', at: PHOTOS + i * 11 - Math.min(i, 6) * 2, id, time: '23:19'})),
  ];
  const after: Msg[] = [
    {kind: 'text', side: 'out', at: CHAT + 16, text: Q_TEXT, time: '23:18'},
    {kind: 'link', side: 'in', at: LINK + 4, time: '23:19', press: prog(f, TAP - 4, TAP + 10, EASE.linear)},
  ];
  const grouped = f >= LINK;
  const enter = 1; // the block dissolves in over the assembled hub (same screen geometry)
  // grouping overlay: photos lift into a neat catalogue grid, then fold into the link
  const lift = prog(f, GROUP, GROUP + 40, EASE.inOut);
  const fold = prog(f, LINK - 14, LINK + 16, EASE.inOut);
  const dim = prog(f, GROUP - 4, GROUP + 16) * (1 - prog(f, LINK - 6, LINK + 10));
  const GRID_IDS = SENT.slice(0, 8);
  // open catalogue from the link
  const openCat = prog(f, TAP + 8, TAP + 40, EASE.inOut);
  // questions phase
  const qPhase = prog(f, QUEST - 16, QUEST + 20, EASE.inOut);
  const back = prog(f, END - 40, END, EASE.inOut);
  const qOut = prog(f, END - 44, END - 14, EASE.inOut);
  const screenScale = lerp(0.94, 0.8, qPhase) * lerp(1, 0.94 / 0.8, back);
  const screenDim = 1 - qPhase * 0.45 * (1 - back);

  const overlay =
    lift > 0 && fold < 1 ? (
      <div style={{position: 'absolute', inset: 0}}>
        {GRID_IDS.map((id, i) => {
          // scattered (where photos sat in the thread) → 2×4 grid of cards → link preview
          const sx = 30 + ((i * 97) % 220) + (i % 2) * 60;
          const sy = 170 + ((i * 131) % 520);
          const gx = 16 + (i % 2) * 183;
          const gy = 126 + Math.floor(i / 2) * 156;
          const lx = 120;
          const ly = 560;
          const x = fold > 0 ? lerp(gx, lx, fold) : lerp(sx, gx, lift);
          const y = fold > 0 ? lerp(gy, ly, fold) : lerp(sy, gy, lift);
          const w = fold > 0 ? lerp(171, 60, fold) : lerp(110, 171, lift);
          const h = fold > 0 ? lerp(144, 40, fold) : lerp(110, 144, lift);
          const card = EASE.inOut(clamp(lift * 1.4 - 0.4));
          return (
            <div key={id} style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 12, overflow: 'hidden', background: LV.panel, transform: `rotate(${(1 - lift) * ((i % 3) - 1) * 8}deg)`, opacity: 1 - clamp((fold - 0.6) / 0.4), boxShadow: `0 20px 40px rgba(0,0,0,0.5), inset 0 0 0 1px ${LV.line}`}}>
              <Photo id={id} style={{height: h - 38 * card}} sheen={0.3} />
              {card > 0.02 ? (
                <div style={{padding: '6px 10px', opacity: card}}>
                  <div style={{fontFamily: LV.serif, fontSize: 18, color: LV.text, whiteSpace: 'nowrap'}}>{P(id).name}</div>
                </div>
              ) : null}
            </div>
          );
        })}
        {lift > 0.5 && fold < 0.5 ? (
          <div style={{position: 'absolute', left: 16, top: 84, fontFamily: LV.serif, fontSize: 30, color: LV.text, opacity: clamp(lift * 2 - 1) * (1 - fold * 2)}}>Catálogo</div>
        ) : null}
      </div>
    ) : null;

  return (
    <AbsoluteFill style={{background: '#08090b'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 55% at 50% 55%, rgba(37,211,102,0.06), transparent 70%)'}} />
      <Screen2D scale={screenScale} overlay={overlay}>
        <div style={{position: 'absolute', inset: 0, opacity: enter}}>
          <ChatScreen f={f} msgs={grouped ? after : before} clock="23:18" />
        </div>
        <div style={{position: 'absolute', inset: 0, background: `rgba(8,9,11,${dim * 0.82})`}} />
        {openCat > 0 ? (
          <div style={{position: 'absolute', inset: 0, opacity: clamp(openCat * 2), transform: `scale(${lerp(0.4, 1, openCat)})`, transformOrigin: '50% 72%', borderRadius: lerp(30, 0, openCat), overflow: 'hidden'}}>
            {f < QUEST + 40 ? (
              <CatalogView mode="mobile" W={386} H={864} topInset={SCR.TOP} from={{ids: idsFor(0), cat: 0}} />
            ) : (
              <ProductPage id="taj-mahal" H={864} topInset={SCR.TOP} reveal={1} hi={-1} />
            )}
          </div>
        ) : null}
        <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 1 - screenDim}} />
      </Screen2D>
      {/* 16 — the usual questions, then their answers */}
      {f > QUEST - 4
        ? QAS.map((qa, i) => {
            const at = QUEST + 4 + i * 16;
            const k = prog(f, at, at + 22, EASE.out);
            const t = prog(f, TRANS + i * 9, TRANS + i * 9 + 34, EASE.linear);
            return <QCard key={qa.q} qa={qa} k={k} t={t} out={qOut} />;
          })
        : null}
    </AbsoluteFill>
  );
};
