import React from 'react';
import {P} from '../data';
import {clamp} from '../../utils/math';
import {EASE} from '../../utils/easing';
import {Btn, LV, Photo, SI, WaGlyph, type SiteIcon} from './atoms';

/**
 * Product detail page (mobile, 386 px wide — scaled up by the camera, so every
 * line stays legible on a phone screen). `reveal` builds it row by row,
 * `gallery` slides the image carousel, `hi` lights up one spec row.
 */
export const SPEC_ROWS = (id: string): Array<[SiteIcon, string, string]> => {
  const p = P(id);
  return [
    ['layers', 'Material', `${p.cat} · ${p.origin}`],
    ['ruler', 'Dimensões', p.size],
    ['ruler2', 'Espessura', p.thick],
    ['sparkle', 'Acabamento', p.finish],
    ['grid', 'Aplicações', p.use.join(', ')],
  ];
};

export const ProductPage: React.FC<{
  id: string;
  W?: number;
  H: number;
  reveal?: number;
  gallery?: number;
  hi?: number;
  hiK?: number;
  variant?: number;
  addPress?: number;
  added?: number;
  topInset?: number;
  photoH?: number;
}> = ({id, W = 386, H, reveal = 1, gallery = 0, hi = -1, hiK = 0, variant = 0, addPress = 0, added = 0, topInset = 0, photoH = 380}) => {
  const p = P(id);
  const rows = SPEC_ROWS(id);
  const rv = (i: number) => EASE.out(clamp(reveal * 9 - i));
  const shots = [id, `${id}`, id];
  return (
    <div style={{width: W, height: H, background: LV.bg, position: 'relative', overflow: 'hidden', fontFamily: LV.sans, color: LV.text}}>
      {/* gallery */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: photoH + topInset, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: -gallery * W, top: 0, width: W * 3, height: photoH + topInset, display: 'flex'}}>
          {shots.map((s, i) => (
            <Photo key={i} id={s} wide={i === 1} zoom={i === 2 ? 2.4 : 1.05} panX={i === 2 ? 8 : 0} panY={i === 2 ? -6 : 0} style={{width: W, height: photoH + topInset, flexShrink: 0}} sheen={0.35} />
          ))}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: topInset + 70, background: 'linear-gradient(180deg, rgba(0,0,0,0.55), transparent)'}} />
        <div style={{position: 'absolute', left: 16, right: 16, top: topInset + 10, display: 'flex', justifyContent: 'space-between'}}>
          {(['arrow', 'share'] as SiteIcon[]).map((ic, i) => (
            <div key={ic} style={{width: 38, height: 38, borderRadius: 38, background: 'rgba(14,13,11,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: i === 0 ? 'scaleX(-1)' : undefined}}>
              <SI name={ic} size={18} color={LV.text} />
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, display: 'flex', justifyContent: 'center', gap: 6}}>
          {shots.map((_, i) => (
            <div key={i} style={{width: Math.abs(gallery - i) < 0.5 ? 20 : 7, height: 7, borderRadius: 7, background: Math.abs(gallery - i) < 0.5 ? LV.text : 'rgba(243,239,232,0.45)'}} />
          ))}
        </div>
        <div style={{position: 'absolute', right: 14, bottom: 10, padding: '5px 10px', borderRadius: 99, background: 'rgba(14,13,11,0.6)', fontSize: 12, display: 'flex', gap: 6, alignItems: 'center'}}>
          <SI name="image" size={14} color={LV.text} /> {Math.round(gallery) + 1}/3
        </div>
      </div>
      {/* body */}
      <div style={{position: 'absolute', left: 18, right: 18, top: topInset + photoH + 18}}>
        <div style={{opacity: rv(0), transform: `translateY(${(1 - rv(0)) * 16}px)`}}>
          <div style={{fontSize: 11.5, letterSpacing: '0.26em', color: LV.sand, fontWeight: 600}}>{p.cat.toUpperCase()}</div>
          <div style={{fontFamily: LV.serif, fontSize: 40, lineHeight: 1, marginTop: 6}}>{p.name}</div>
        </div>
        <div style={{display: 'flex', gap: 8, marginTop: 14, opacity: rv(1), transform: `translateY(${(1 - rv(1)) * 16}px)`}}>
          {p.variants.map((v, i) => (
            <div key={v} style={{padding: '7px 12px', borderRadius: 99, fontSize: 13, fontWeight: 600, background: i === variant ? LV.text : 'transparent', color: i === variant ? LV.bg : LV.mute, boxShadow: i === variant ? undefined : `inset 0 0 0 1px ${LV.line}`}}>
              {v}
            </div>
          ))}
        </div>
        <div style={{marginTop: 16, borderRadius: 14, background: LV.panel, boxShadow: `inset 0 0 0 1px ${LV.line}`, overflow: 'hidden'}}>
          {rows.map(([ic, a, b], i) => {
            const k = rv(2 + i);
            const lit = i === hi ? hiK : 0;
            return (
              <div key={a} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderTop: i ? `1px solid ${LV.line}` : undefined, opacity: k, transform: `translateX(${(1 - k) * 18}px)`, background: `rgba(201,166,107,${0.14 * lit})`}}>
                <SI name={ic} size={18} color={LV.sand} />
                <div style={{fontSize: 14, color: LV.mute, width: 96}}>{a}</div>
                <div style={{fontSize: 14.5, fontWeight: 600, flex: 1, textAlign: 'right', whiteSpace: 'nowrap'}}>{b}</div>
              </div>
            );
          })}
        </div>
        <div style={{display: 'flex', gap: 8, marginTop: 14, alignItems: 'center', opacity: rv(7)}}>
          <div style={{fontSize: 13, color: LV.mute, marginRight: 4}}>Cores</div>
          {p.swatch.map((c) => (
            <div key={c} style={{width: 24, height: 24, borderRadius: 24, background: c, boxShadow: '0 0 0 1.5px rgba(255,255,255,0.3)'}} />
          ))}
        </div>
        <div style={{display: 'flex', gap: 10, marginTop: 16, opacity: rv(8)}}>
          <Btn size={14} press={addPress} style={{flex: 1, background: added > 0.5 ? '#2a2620' : LV.sand, color: added > 0.5 ? LV.sandSoft : '#16130E', boxShadow: added > 0.5 ? `inset 0 0 0 1px ${LV.sand}` : undefined}}>
            <SI name={added > 0.5 ? 'check' : 'bag'} size={17} color={added > 0.5 ? LV.sandSoft : '#16130E'} /> {added > 0.5 ? 'Na lista de orçamento' : 'Adicionar ao orçamento'}
          </Btn>
          <Btn size={14} kind="wa" style={{width: 52, padding: 0}}>
            <WaGlyph size={20} />
          </Btn>
        </div>
      </div>
    </div>
  );
};
