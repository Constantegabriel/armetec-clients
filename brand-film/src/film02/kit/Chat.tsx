import React from 'react';
import {StatusBar, WA} from '../../interfaces/PhoneScreens';
import {CLIENT, P} from '../data';
import {clamp} from '../../utils/math';
import {EASE} from '../../utils/easing';
import {LV, LavraMark, Photo, SI} from './atoms';

/**
 * WhatsApp-style chat (dark), drawn from scratch for the film. Messages appear
 * at their frame, the thread auto-scrolls like the real app, and every bubble
 * type the story needs exists: text, product photo, catalogue link preview and
 * the pre-filled quote request with the selected products.
 */
export type Msg =
  | {kind: 'text'; side: 'in' | 'out'; at: number; text: string; time?: string}
  | {kind: 'photo'; side: 'in' | 'out'; at: number; id: string; time?: string}
  | {kind: 'link'; side: 'in' | 'out'; at: number; time?: string; press?: number}
  | {kind: 'quote'; side: 'in' | 'out'; at: number; ids: string[]; time?: string};

const BW = 290; // max bubble width
const textH = (t: string) => 18 + Math.ceil((t.length * 8.3) / (BW - 24)) * 21 + 16;
export const msgH = (m: Msg) => (m.kind === 'text' ? textH(m.text) : m.kind === 'photo' ? 214 : m.kind === 'link' ? 286 : 150 + m.ids.length * 58);

const Tick: React.FC = () => (
  <svg width={16} height={11} viewBox="0 0 16 11" style={{marginLeft: 3}}>
    <path d="M1 6l3 3 6-7M6 9l1 1 6-8" stroke="#53BDEB" strokeWidth={1.6} fill="none" strokeLinecap="round" />
  </svg>
);

const Meta: React.FC<{time: string; side: 'in' | 'out'}> = ({time, side}) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 11, color: side === 'out' ? 'rgba(233,237,239,0.65)' : WA.meta, marginTop: 3}}>
    {time}
    {side === 'out' ? <Tick /> : null}
  </div>
);

const Bubble: React.FC<{m: Msg; k: number}> = ({m, k}) => {
  const out = m.side === 'out';
  const bg = out ? '#005C4B' : WA.bubble;
  const time = m.time ?? '22:52';
  const base: React.CSSProperties = {
    maxWidth: BW,
    background: bg,
    borderRadius: 12,
    borderTopRightRadius: out ? 3 : 12,
    borderTopLeftRadius: out ? 12 : 3,
    padding: m.kind === 'text' ? '8px 10px 6px' : 4,
    color: WA.text,
    fontSize: 15.5,
    lineHeight: 1.36,
    boxShadow: '0 1px 1px rgba(0,0,0,0.25)',
    transform: `translateY(${(1 - k) * 14}px) scale(${0.94 + 0.06 * k})`,
    transformOrigin: out ? '100% 100%' : '0% 100%',
    opacity: clamp(k * 2),
  };
  if (m.kind === 'text') {
    return (
      <div style={base}>
        {m.text}
        <Meta time={time} side={m.side} />
      </div>
    );
  }
  if (m.kind === 'photo') {
    return (
      <div style={{...base, width: 240}}>
        <Photo id={m.id} style={{height: 190, borderRadius: 9}} sheen={0.3} />
        <div style={{position: 'absolute', right: 10, bottom: 8, fontSize: 11, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.6)'}}>{time}</div>
      </div>
    );
  }
  if (m.kind === 'link') {
    return (
      <div style={{...base, width: 280}}>
        <div style={{borderRadius: 9, overflow: 'hidden', background: 'rgba(0,0,0,0.22)', transform: `scale(${1 - Math.sin(clamp(m.press ?? 0) * Math.PI) * 0.04})`}}>
          <div style={{height: 140, position: 'relative', overflow: 'hidden'}}>
            <Photo id="calacatta-oro" wide style={{position: 'absolute', inset: 0}} sheen={0.2} />
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(14,13,11,0.85), rgba(14,13,11,0.2))'}} />
            <div style={{position: 'absolute', left: 14, top: 26, display: 'flex', alignItems: 'center', gap: 8}}>
              <LavraMark size={26} />
              <div style={{fontFamily: LV.serif, fontSize: 24, color: LV.text, letterSpacing: '0.12em', fontWeight: 600}}>LAVRA</div>
            </div>
            <div style={{position: 'absolute', left: 14, top: 70, fontSize: 12, color: LV.sandSoft, letterSpacing: '0.18em'}}>CATÁLOGO DIGITAL</div>
          </div>
          <div style={{padding: '8px 10px 10px'}}>
            <div style={{fontWeight: 600, fontSize: 14.5}}>Catálogo Lavra · Pedras naturais</div>
            <div style={{fontSize: 12.5, color: WA.meta, marginTop: 2}}>{CLIENT.domain}</div>
          </div>
        </div>
        <div style={{padding: '6px 8px 2px', fontSize: 15.5}}>
          Confira nosso catálogo completo: <span style={{color: '#53BDEB'}}>{CLIENT.domain}/catalogo</span>
        </div>
        <div style={{padding: '0 8px 2px'}}>
          <Meta time={time} side={m.side} />
        </div>
      </div>
    );
  }
  return (
    <div style={{...base, padding: '8px 10px 6px', width: BW}}>
      Olá! Estava navegando pelo catálogo de vocês e gostaria de solicitar um orçamento para os seguintes produtos:
      <div style={{marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6}}>
        {m.ids.map((id) => (
          <div key={id} style={{display: 'flex', gap: 10, alignItems: 'center', padding: 6, borderRadius: 8, background: 'rgba(0,0,0,0.2)'}}>
            <Photo id={id} style={{width: 42, height: 42, borderRadius: 6, flexShrink: 0}} sheen={0.3} />
            <div>
              <div style={{fontWeight: 600, fontSize: 14}}>{P(id).name}</div>
              <div style={{fontSize: 12, color: 'rgba(233,237,239,0.7)'}}>
                {P(id).cat} · {P(id).finish} · {P(id).thick.split(' ·')[0]}
              </div>
            </div>
          </div>
        ))}
      </div>
      <Meta time={time} side={m.side} />
    </div>
  );
};

export const ChatScreen: React.FC<{
  f: number;
  msgs: Msg[];
  W?: number;
  H?: number;
  title?: string;
  subtitle?: string;
  clock?: string;
  avatar?: 'lavra' | 'client';
  draft?: string;
  draftK?: number;
  sendPress?: number;
  scrollExtra?: number;
}> = ({f, msgs, W = 386, H = 864, title = CLIENT.full, subtitle = 'Conta comercial', clock = '22:52', avatar = 'lavra', draft = '', draftK = 0, sendPress = 0, scrollExtra = 0}) => {
  const top = 112;
  const bottom = 74;
  const vis = msgs.filter((m) => f >= m.at - 2);
  const heights = vis.map((m) => msgH(m) + 8);
  const contentH = heights.reduce((a, b) => a + b, 0);
  // auto-scroll: smooth follow of the newest bubble
  const lastK = vis.length ? EASE.out(clamp((f - vis[vis.length - 1].at) / 14)) : 1;
  const lastH = heights.length ? heights[heights.length - 1] : 0;
  const view = H - top - bottom - 12;
  const scroll = Math.max(0, contentH - lastH * (1 - lastK) - view) + scrollExtra;
  let y = 0;
  return (
    <div style={{width: W, height: H, background: WA.bg, position: 'relative', overflow: 'hidden', fontFamily: "'Inter Variable', system-ui, sans-serif"}}>
      {/* wallpaper doodles */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.05}}>
        {Array.from({length: 40}, (_, i) => (
          <circle key={i} cx={(i * 97) % W} cy={(i * 173) % H} r={6 + (i % 4) * 3} stroke="#fff" fill="none" strokeWidth={1.4} />
        ))}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: top, bottom: bottom, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 10 - scroll}}>
          {vis.map((m, i) => {
            const k = EASE.out(clamp((f - m.at) / 12));
            const el = (
              <div key={i} style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: m.side === 'out' ? 'flex-end' : 'flex-start', padding: '0 12px'}}>
                <Bubble m={m} k={k} />
              </div>
            );
            y += heights[i];
            return el;
          })}
        </div>
      </div>
      {/* header */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: top, background: '#1F2C34'}}>
        <StatusBar time={clock} />
        <div style={{position: 'absolute', left: 10, right: 14, bottom: 10, display: 'flex', alignItems: 'center', gap: 10}}>
          <svg width={14} height={22} viewBox="0 0 14 22">
            <path d="M11 2 3 11l8 9" stroke="#E9EDEF" strokeWidth={2.4} fill="none" strokeLinecap="round" />
          </svg>
          <div style={{width: 40, height: 40, borderRadius: 40, background: avatar === 'lavra' ? '#1C1A16' : '#5b6b7a', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: avatar === 'lavra' ? `inset 0 0 0 1px ${LV.line}` : undefined}}>
            {avatar === 'lavra' ? <LavraMark size={24} /> : <span style={{color: '#fff', fontWeight: 700, fontSize: 15}}>MC</span>}
          </div>
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{color: WA.text, fontWeight: 600, fontSize: 16.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{title}</div>
            <div style={{color: WA.meta, fontSize: 12.5}}>{subtitle}</div>
          </div>
          <SI name="phone" size={21} color="#E9EDEF" />
        </div>
      </div>
      {/* composer */}
      <div style={{position: 'absolute', left: 8, right: 8, bottom: 14, height: 48, display: 'flex', alignItems: 'center', gap: 8}}>
        <div style={{flex: 1, height: 46, borderRadius: 23, background: '#2A3942', display: 'flex', alignItems: 'center', padding: '0 16px', color: draft ? WA.text : WA.meta, fontSize: 15, overflow: 'hidden', whiteSpace: 'nowrap'}}>
          {draft ? draft.slice(0, Math.round(draft.length * draftK)) : 'Mensagem'}
        </div>
        <div style={{width: 46, height: 46, borderRadius: 46, background: '#00A884', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - Math.sin(clamp(sendPress) * Math.PI) * 0.15})`}}>
          <svg width={20} height={20} viewBox="0 0 24 24">
            <path d="M3 20 21 12 3 4v6l12 2-12 2Z" fill="#0B141A" />
          </svg>
        </div>
      </div>
    </div>
  );
};
