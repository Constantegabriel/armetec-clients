import React from 'react';
import {CATEGORIES, P, PRODUCTS, type Category} from '../data';
import {clamp, lerp} from '../../utils/math';
import {EASE} from '../../utils/easing';
import {Btn, LV, ClientLogo, Photo, SI} from './atoms';

/**
 * Responsive product catalogue with real layout animation (FLIP): every card
 * has an identity; when the category, filter or viewport changes, the cards
 * travel to their new slot and rescale — they never just blink in and out.
 */
export type CatalogMode = 'mobile' | 'tablet' | 'desktop';

export type CatalogState = {
  ids: string[];
  cat: number; // index into ['Todos', ...CATEGORIES]
  filters?: string[];
};

export const CHIPS = ['Todos', ...CATEGORIES] as const;
export const idsFor = (cat: number, filters: string[] = []): string[] =>
  PRODUCTS.filter((p) => (cat === 0 ? true : p.cat === (CHIPS[cat] as Category)))
    .filter((p) => (filters.includes('Bancadas') ? p.use.includes('Bancadas') : true))
    .filter((p) => (filters.includes('Polido') ? p.finish === 'Polido' || p.variants.includes('Polido') : true))
    .filter((p) => (filters.includes('Claro') ? ['Branco', 'Bege'].includes(p.tone) : true))
    .map((p) => p.id);

type Geo = {cols: number; pad: number; gap: number; top: number; cw: number; ch: number; left: number};
export const catalogGeo = (mode: CatalogMode, W: number): Geo => {
  if (mode === 'mobile') {
    const pad = 16;
    const gap = 12;
    const cw = (W - pad * 2 - gap) / 2;
    return {cols: 2, pad, gap, top: 262, cw, ch: cw * 1.46, left: pad};
  }
  if (mode === 'tablet') {
    const pad = 28;
    const gap = 18;
    const cw = (W - pad * 2 - gap * 2) / 3;
    return {cols: 3, pad, gap, top: 218, cw, ch: cw * 1.36, left: pad};
  }
  const side = 300;
  const pad = 48;
  const gap = 22;
  const cw = (W - side - pad * 2 - gap * 3) / 4;
  return {cols: 4, pad, gap, top: 214, cw, ch: cw * 1.36, left: pad + side};
};

const slot = (g: Geo, i: number) => ({x: g.left + (i % g.cols) * (g.cw + g.gap), y: g.top + Math.floor(i / g.cols) * (g.ch + g.gap)});

export const ProductCard: React.FC<{id: string; w: number; h: number; mode: CatalogMode; selected?: number; inQuote?: number; press?: number}> = ({id, w, h, mode, selected = 0, inQuote = 0, press = 0}) => {
  const p = P(id);
  const s = mode === 'mobile' ? 0.74 : mode === 'tablet' ? 0.9 : 1;
  const ph = h - 96 * s;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: 14 * s,
        overflow: 'hidden',
        background: LV.panel,
        boxShadow: `inset 0 0 0 ${1 + selected * 1.5}px ${selected > 0.01 ? `rgba(201,166,107,${0.3 + 0.7 * selected})` : LV.line}, 0 ${10 + 20 * selected}px ${30 + 30 * selected}px rgba(0,0,0,${0.25 + 0.25 * selected})`,
        position: 'relative',
        fontFamily: LV.sans,
        transform: `scale(${1 - Math.sin(clamp(press) * Math.PI) * 0.04})`,
      }}
    >
      <Photo id={id} style={{height: ph}} />
      <div style={{position: 'absolute', left: 10 * s, top: 10 * s, padding: `${4 * s}px ${9 * s}px`, borderRadius: 99, background: 'rgba(14,13,11,0.72)', color: LV.text, fontSize: 11 * s + 1, fontWeight: 600, letterSpacing: '0.08em'}}>{p.cat.toUpperCase()}</div>
      <div style={{position: 'absolute', right: 10 * s, top: 10 * s, width: 30 * s + 4, height: 30 * s + 4, borderRadius: 99, background: inQuote > 0.5 ? LV.sand : 'rgba(14,13,11,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + Math.sin(clamp(inQuote) * Math.PI) * 0.25})`}}>
        <SI name={inQuote > 0.5 ? 'check' : 'plus'} size={16 * s + 3} color={inQuote > 0.5 ? LV.bg : LV.text} stroke={2.2} />
      </div>
      <div style={{padding: `${12 * s}px ${14 * s}px`}}>
        <div style={{fontFamily: LV.serif, fontSize: 25 * s + 2, color: LV.text, lineHeight: 1.05, whiteSpace: 'nowrap'}}>{p.name}</div>
        <div style={{fontSize: 13 * s + 1.5, color: LV.mute, marginTop: 6 * s, whiteSpace: 'nowrap'}}>
          {p.finish} · {p.size}
        </div>
        <div style={{display: 'flex', gap: 5 * s, marginTop: 9 * s}}>
          {p.swatch.map((c) => (
            <div key={c} style={{width: 13 * s + 2, height: 13 * s + 2, borderRadius: 99, background: c, boxShadow: '0 0 0 1px rgba(255,255,255,0.25)'}} />
          ))}
        </div>
      </div>
    </div>
  );
};

const Chips: React.FC<{mode: CatalogMode; cat: number; prevCat: number; k: number; W: number}> = ({mode, cat, prevCat, k, W}) => {
  const s = mode === 'mobile' ? 0.82 : 1;
  const widths = CHIPS.map((c) => c.length * 9.2 * s + 34 * s);
  const xs = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b + 8 * s, 0));
  const ax = lerp(xs[prevCat], xs[cat], EASE.ui(k));
  const aw = lerp(widths[prevCat], widths[cat], EASE.ui(k));
  return (
    <div style={{position: 'relative', height: 40 * s, width: W}}>
      <div style={{position: 'absolute', left: ax, top: 0, width: aw, height: 40 * s, borderRadius: 99, background: LV.sand}} />
      {CHIPS.map((c, i) => {
        const on = i === cat ? EASE.ui(k) : i === prevCat ? 1 - EASE.ui(k) : 0;
        return (
          <div key={c} style={{position: 'absolute', left: xs[i], top: 0, width: widths[i], height: 40 * s, borderRadius: 99, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 * s, fontWeight: 600, color: on > 0.5 ? LV.bg : LV.mute, boxShadow: on > 0.5 ? undefined : `inset 0 0 0 1px ${LV.line}`}}>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const FILTER_GROUPS: Array<{name: string; opts: string[]}> = [
  {name: 'Cor', opts: ['Claro', 'Escuro', 'Colorido']},
  {name: 'Material', opts: ['Mármore', 'Granito', 'Quartzito', 'Porcelanato']},
  {name: 'Acabamento', opts: ['Polido', 'Levigado', 'Escovado']},
  {name: 'Aplicação', opts: ['Bancadas', 'Pisos', 'Paredes']},
];

const FilterSide: React.FC<{on: string[]; h: number; hi?: string; hiK?: number}> = ({on, h, hi, hiK = 0}) => (
  <div style={{position: 'absolute', left: 48, top: 214, width: 260, height: h - 260}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, fontWeight: 600, color: LV.text}}>
      <SI name="filter" size={18} color={LV.sand} /> Filtros
    </div>
    {FILTER_GROUPS.map((g) => (
      <div key={g.name} style={{marginTop: 26}}>
        <div style={{fontSize: 12, letterSpacing: '0.24em', color: LV.dim, fontWeight: 600, textTransform: 'uppercase'}}>{g.name}</div>
        {g.opts.map((o) => {
          const act = on.includes(o);
          const glow = o === hi ? hiK : 0;
          return (
            <div key={o} style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, fontSize: 15.5, color: act ? LV.text : LV.mute}}>
              <div style={{width: 20, height: 20, borderRadius: 6, background: act ? LV.sand : 'transparent', boxShadow: act ? `0 0 ${18 * glow}px ${LV.sand}` : `inset 0 0 0 1.5px ${LV.dim}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                {act ? <SI name="check" size={14} color={LV.bg} stroke={2.6} /> : null}
              </div>
              {o}
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

export const CatalogView: React.FC<{
  mode: CatalogMode;
  W: number;
  H: number;
  from: CatalogState;
  to?: CatalogState;
  /** 0..1 layout morph from → to */
  k?: number;
  scroll?: number;
  selected?: string;
  selectK?: number;
  press?: number;
  quote?: Record<string, number>;
  filterHi?: string;
  filterHiK?: number;
  headerReveal?: number;
  topInset?: number;
}> = ({mode, W, H, from, to, k = 0, scroll = 0, selected, selectK = 0, press = 0, quote = {}, filterHi, filterHiK = 0, headerReveal = 1, topInset = 0}) => {
  const tgt = to ?? from;
  const g = catalogGeo(mode, W);
  const ids = Array.from(new Set([...tgt.ids, ...from.ids]));
  const s = mode === 'mobile' ? 1 : 1;
  const qCount = Object.values(quote).filter((v) => v > 0.5).length;
  return (
    <div style={{width: W, height: H, background: LV.bg, position: 'relative', overflow: 'hidden', fontFamily: LV.sans, color: LV.text}}>
      {/* cards */}
      <div style={{position: 'absolute', left: 0, top: topInset - scroll, width: W, height: H}}>
        {ids.map((id, n) => {
          const ia = from.ids.indexOf(id);
          const ib = tgt.ids.indexOf(id);
          const stag = clamp(k * 1.35 - (ib >= 0 ? ib : ia) * 0.035);
          const e = EASE.ui(stag);
          let x: number;
          let y: number;
          let sc = 1;
          let o = 1;
          if (ia >= 0 && ib >= 0) {
            const a = slot(g, ia);
            const b = slot(g, ib);
            x = lerp(a.x, b.x, e);
            y = lerp(a.y, b.y, e);
            sc = 1 - Math.sin(e * Math.PI) * 0.05;
          } else if (ia >= 0) {
            const a = slot(g, ia);
            x = a.x;
            y = a.y + e * 40;
            sc = 1 - e * 0.18;
            o = 1 - e;
          } else {
            const b = slot(g, ib);
            x = b.x;
            y = b.y + (1 - e) * 60;
            sc = 0.86 + e * 0.14;
            o = e;
          }
          if (o < 0.01) return null;
          const sel = id === selected ? selectK : 0;
          return (
            <div key={id} style={{position: 'absolute', left: x, top: y, transform: `scale(${sc})`, opacity: o, zIndex: sel > 0 ? 5 : 1}}>
              <ProductCard id={id} w={g.cw} h={g.ch} mode={mode} selected={sel} press={id === selected ? press : 0} inQuote={quote[id] ?? 0} />
            </div>
          );
        })}
      </div>
      {/* header (sticky) */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: g.top - 18 + topInset, background: `linear-gradient(180deg, ${LV.bg} 82%, rgba(14,13,11,0))`, opacity: headerReveal}}>
        <div style={{position: 'absolute', left: mode === 'mobile' ? 16 : 48, right: mode === 'mobile' ? 16 : 48, top: topInset + (mode === 'mobile' ? 12 : 26), display: 'flex', alignItems: 'center'}}>
          <ClientLogo size={mode === 'mobile' ? 15 : 19} />
          <div style={{flex: 1}} />
          {mode === 'desktop' ? (
            <div style={{display: 'flex', gap: 30, marginRight: 30, fontSize: 15, color: LV.mute}}>
              <span style={{color: LV.text}}>Catálogo</span>
              <span>Ambientes</span>
              <span>A empresa</span>
              <span>Contato</span>
            </div>
          ) : null}
          <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 8, padding: mode === 'mobile' ? '7px 12px' : '10px 16px', borderRadius: 99, background: qCount ? LV.sand : 'rgba(243,239,232,0.08)', color: qCount ? LV.bg : LV.text, fontSize: mode === 'mobile' ? 12.5 : 14.5, fontWeight: 600}}>
            <SI name="bag" size={mode === 'mobile' ? 15 : 17} color={qCount ? LV.bg : LV.text} />
            Orçamento{qCount ? ` · ${qCount}` : ''}
          </div>
        </div>
        <div style={{position: 'absolute', left: mode === 'mobile' ? 16 : 48, top: topInset + (mode === 'mobile' ? 62 : 92)}}>
          <div style={{fontFamily: LV.serif, fontSize: mode === 'mobile' ? 34 : 46, lineHeight: 1}}>Catálogo</div>
        </div>
        {mode !== 'desktop' ? (
          <div style={{position: 'absolute', left: mode === 'mobile' ? 16 : 28, right: mode === 'mobile' ? 16 : 28, top: topInset + (mode === 'mobile' ? 112 : 100), height: mode === 'mobile' ? 42 : 46, borderRadius: 12, background: 'rgba(243,239,232,0.06)', boxShadow: `inset 0 0 0 1px ${LV.line}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', color: LV.dim, fontSize: mode === 'mobile' ? 14 : 15.5}}>
            <SI name="search" size={17} color={LV.mute} /> Buscar materiais, cores, acabamentos…
            <div style={{flex: 1}} />
            <SI name="filter" size={17} color={(tgt.filters ?? []).length ? LV.sand : LV.mute} />
          </div>
        ) : null}
        <div style={{position: 'absolute', left: mode === 'desktop' ? 348 : mode === 'mobile' ? 16 : 28, top: topInset + (mode === 'mobile' ? 166 : mode === 'tablet' ? 160 : 150), overflow: 'hidden', width: W}}>
          <Chips mode={mode} cat={tgt.cat} prevCat={from.cat} k={to ? k : 1} W={W} />
        </div>
        {(tgt.filters ?? []).length && mode !== 'desktop' ? (
          <div style={{position: 'absolute', left: mode === 'mobile' ? 16 : 28, top: topInset + (mode === 'mobile' ? 214 : 176) + (mode === 'tablet' ? 0 : 0), display: 'flex', gap: 8, opacity: mode === 'tablet' ? 0 : 1}}>
            {(tgt.filters ?? []).map((f) => (
              <div key={f} style={{display: 'flex', alignItems: 'center', gap: 6, padding: '5px 11px', borderRadius: 99, background: 'rgba(201,166,107,0.16)', color: LV.sandSoft, fontSize: 12.5, fontWeight: 600}}>
                {f} <span style={{opacity: 0.7}}>×</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      {mode === 'desktop' ? <FilterSide on={tgt.filters ?? []} h={H} hi={filterHi} hiK={filterHiK} /> : null}
      {/* mobile bottom bar */}
      {mode === 'mobile' ? (
        <div style={{position: 'absolute', left: 14, right: 14, bottom: 18, height: 54, borderRadius: 18, background: 'rgba(28,26,22,0.96)', boxShadow: `inset 0 0 0 1px ${LV.line}, 0 10px 30px rgba(0,0,0,0.5)`, display: 'flex', alignItems: 'center', justifyContent: 'space-around', color: LV.mute}}>
          <SI name="grid" size={21} color={LV.sand} />
          <SI name="search" size={21} />
          <SI name="heart" size={21} />
          <div style={{width: 38, height: 38, borderRadius: 38, background: '#1FAF57', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={20} height={20} viewBox="0 0 32 32">
              <path fill="#fff" d="M16 3.2A12.8 12.8 0 0 0 5 22.5L3.3 28.7l6.4-1.7A12.8 12.8 0 1 0 16 3.2Z" />
            </svg>
          </div>
        </div>
      ) : null}
      {s ? null : null}
    </div>
  );
};

export {Btn};
