import React from 'react';
import {P} from '../data';
import {clamp} from '../../utils/math';
import {EASE} from '../../utils/easing';
import {LV, Photo, SI, type SiteIcon} from './atoms';

/**
 * Comparison cards (scene 05) + the "scattered information" fragments
 * (scene 06) + a deliberately sparse, unbranded page used as the limited
 * experience in scene 07. Nothing here represents a real company.
 */
export const COMPARE_IDS = ['calacatta-oro', 'taj-mahal', 'branco-itaunas'];
/** camera geometry shared by the tunnel hand-off and scene C (scale 1 at dist). */
export const CMP = {w: 320, h: 640, dx: 350, dist: 1800, lens: 40};

const FEATURE: Record<string, string> = {
  Mármore: 'Veios marcantes',
  Quartzito: 'Alta resistência',
  Granito: 'Baixa porosidade',
  Porcelanato: 'Fácil manutenção',
  Revestimentos: 'Peças decorativas',
};

export const COMPARE_ROWS = (id: string): Array<[SiteIcon, string, string]> => {
  const p = P(id);
  return [
    ['star', 'Característica', FEATURE[p.cat]],
    ['sparkle', 'Acabamento', p.finish],
    ['ruler', 'Dimensões', p.size],
    ['layers', 'Variações', `${p.variants.length} opções`],
  ];
};

export const CompareCard: React.FC<{id: string; k: number; hi?: number; hiK?: number; sel?: number}> = ({id, k, hi = -1, hiK = 0, sel = 0}) => {
  const p = P(id);
  const rows = COMPARE_ROWS(id);
  const rv = (i: number) => EASE.out(clamp(k * 6 - i));
  return (
    <div
      style={{
        width: CMP.w,
        height: CMP.h,
        borderRadius: 22,
        overflow: 'hidden',
        background: LV.panel,
        boxShadow: `0 40px 80px rgba(0,0,0,0.55), inset 0 0 0 ${1 + sel}px ${sel ? `rgba(201,166,107,${0.5 + sel * 0.5})` : LV.line}`,
        fontFamily: LV.sans,
        color: LV.text,
        position: 'relative',
      }}
    >
      <Photo id={id} style={{height: 250}} sheen={0.4} />
      <div style={{padding: '18px 20px 0'}}>
        <div style={{fontSize: 12, letterSpacing: '0.26em', color: LV.sand, fontWeight: 600}}>{p.cat.toUpperCase()}</div>
        <div style={{fontFamily: LV.serif, fontSize: 36, lineHeight: 1.02, marginTop: 6, fontWeight: 600}}>{p.name}</div>
      </div>
      <div style={{position: 'absolute', left: 14, right: 14, top: 358}}>
        {rows.map(([ic, a, b], i) => {
          const r = rv(i);
          const lit = i === hi ? hiK : 0;
          return (
            <div
              key={a}
              style={{
                padding: '9px 10px',
                borderRadius: 12,
                marginBottom: 4,
                opacity: r,
                transform: `translateY(${(1 - r) * 14}px)`,
                background: `rgba(201,166,107,${0.16 * lit})`,
                boxShadow: lit > 0.01 ? `inset 0 0 0 1px rgba(201,166,107,${0.55 * lit})` : undefined,
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: LV.mute}}>
                <SI name={ic} size={14} color={LV.sand} /> {a}
              </div>
              <div style={{fontSize: 17, fontWeight: 600, marginTop: 3, display: 'flex', alignItems: 'center', gap: 8}}>
                {b}
                {i === 3 ? (
                  <span style={{display: 'inline-flex', gap: 4, marginLeft: 'auto'}}>
                    {p.swatch.map((c) => (
                      <span key={c} style={{width: 15, height: 15, borderRadius: 15, background: c, boxShadow: '0 0 0 1px rgba(255,255,255,0.3)'}} />
                    ))}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ───────────── scattered information (scene 06) ───────────── */

const frag: React.CSSProperties = {borderRadius: 16, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.55)', fontFamily: LV.sans};

/** A forwarded chat photo with a short, casual caption. */
export const FragChat: React.FC<{id: string; caption: string; time: string}> = ({id, caption, time}) => (
  <div style={{...frag, width: 300, background: '#1F2C34', padding: 5, color: '#E9EDEF'}}>
    <div style={{fontSize: 12, color: '#8696A0', padding: '2px 6px 5px', display: 'flex', gap: 6, alignItems: 'center'}}>
      <svg width={14} height={12} viewBox="0 0 14 12">
        <path d="M8 1l5 5-5 5M13 6H5a4 4 0 0 0-4 4" stroke="#8696A0" strokeWidth={1.5} fill="none" />
      </svg>
      Encaminhada
    </div>
    <Photo id={id} style={{height: 200, borderRadius: 11}} sheen={0.2} />
    <div style={{fontSize: 15, padding: '7px 7px 2px'}}>{caption}</div>
    <div style={{fontSize: 11, color: '#8696A0', textAlign: 'right', padding: '0 7px 3px'}}>{time}</div>
  </div>
);

/** A PDF file: page preview + file name. */
export const FragPdf: React.FC<{name: string; pages: number}> = ({name, pages}) => (
  <div style={{...frag, width: 280, background: '#ECEAE6', color: '#2a2724'}}>
    <div style={{height: 210, background: '#F7F6F3', padding: '20px 22px', position: 'relative'}}>
      <div style={{height: 12, width: '62%', background: '#3b3631', borderRadius: 3}} />
      <div style={{height: 8, width: '40%', background: '#b8b0a4', borderRadius: 3, marginTop: 10}} />
      {Array.from({length: 7}, (_, i) => (
        <div key={i} style={{display: 'flex', gap: 8, marginTop: i ? 7 : 18}}>
          <div style={{height: 7, flex: 2, background: '#cfc8bd', borderRadius: 2}} />
          <div style={{height: 7, flex: 1, background: '#ddd7ce', borderRadius: 2}} />
          <div style={{height: 7, flex: 1, background: '#ddd7ce', borderRadius: 2}} />
        </div>
      ))}
    </div>
    <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px'}}>
      <div style={{width: 34, height: 40, borderRadius: 5, background: '#D9473B', color: '#fff', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 5}}>PDF</div>
      <div style={{minWidth: 0}}>
        <div style={{fontSize: 14.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{name}</div>
        <div style={{fontSize: 12, color: '#7a736a', marginTop: 2}}>{pages} páginas · 8,4 MB</div>
      </div>
    </div>
  </div>
);

/** A spreadsheet export: grid of cells, some filled. */
export const FragSheet: React.FC<{name: string}> = ({name}) => {
  const cols = ['Modelo', 'Medida', 'Esp.', 'Obs.'];
  const rows = [
    ['Calacatta', '320×190', '2', 'ver foto'],
    ['Taj Mahal', '330×200', '3', ''],
    ['Itaúnas', '300×190', '2', 'consultar'],
    ['', '', '', ''],
    ['Nero', '300×180', '2', '?'],
  ];
  return (
    <div style={{...frag, width: 340, background: '#F4F6F4', color: '#26302a'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: '#1E7A46', color: '#fff', fontSize: 13.5, fontWeight: 600}}>
        <SI name="sheet" size={16} color="#fff" />
        {name}
      </div>
      <div style={{display: 'grid', gridTemplateColumns: '1.4fr 1.2fr 0.6fr 1fr', fontSize: 13}}>
        {[cols, ...rows].map((r, i) =>
          r.map((c, j) => (
            <div key={`${i}-${j}`} style={{padding: '7px 8px', borderRight: '1px solid #d5dbd6', borderBottom: '1px solid #d5dbd6', background: i === 0 ? '#e3e8e4' : undefined, fontWeight: i === 0 ? 700 : 400, whiteSpace: 'nowrap', overflow: 'hidden'}}>
              {c}
            </div>
          )),
        )}
      </div>
    </div>
  );
};

/** A loose chat question. */
export const FragAsk: React.FC<{text: string; side?: 'in' | 'out'}> = ({text, side = 'out'}) => (
  <div style={{...frag, borderRadius: 14, padding: '10px 14px', background: side === 'out' ? '#005C4B' : '#202C33', color: '#E9EDEF', fontSize: 17, maxWidth: 300, whiteSpace: 'nowrap'}}>{text}</div>
);

/* ───────────── sparse page (scene 07 — limited experience) ───────────── */

export const SparsePage: React.FC<{H?: number}> = ({H = 864}) => (
  <div style={{width: 386, height: H, background: '#1a1b1e', color: '#d4d5d8', fontFamily: LV.sans, position: 'relative', overflow: 'hidden'}}>
    <div style={{height: 56, display: 'flex', alignItems: 'center', padding: '0 18px', fontSize: 16, fontWeight: 600, background: '#202125', marginTop: 40}}>
      <div style={{width: 30, height: 30, borderRadius: 30, background: '#3a3c42', marginRight: 10}} />
      Revestimentos
    </div>
    <div style={{padding: '18px 18px 0', fontSize: 14, lineHeight: 1.5, color: '#9a9ca3'}}>Trabalhamos com pedras e revestimentos.</div>
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 3, margin: '18px 0 0'}}>
      {['branco-itaunas', 'cimento-urbano', 'taj-mahal', 'nero-marquina', 'travertino-romano', 'terrazzo-bianco'].map((id) => (
        <div key={id} style={{height: 126, overflow: 'hidden', position: 'relative'}}>
          <Photo id={id} zoom={1.4} style={{height: 126, filter: 'saturate(0.35) brightness(0.62) contrast(0.85)'}} sheen={0} />
        </div>
      ))}
    </div>
    <div style={{margin: '22px 18px 0', padding: 16, borderRadius: 12, background: '#232428', fontSize: 14.5, color: '#9a9ca3', lineHeight: 1.5}}>
      Medidas, cores e acabamentos:
      <br />
      <span style={{color: '#d4d5d8'}}>envie uma mensagem.</span>
    </div>
    <div style={{margin: '14px 18px 0', fontSize: 13.5, color: '#7d7f86'}}>Mais fotos sob consulta</div>
  </div>
);
