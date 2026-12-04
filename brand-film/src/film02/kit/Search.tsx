import React from 'react';
import {StatusBar} from '../../interfaces/PhoneScreens';
import {clamp} from '../../utils/math';
import {EASE} from '../../utils/easing';
import {CLIENT} from '../data';
import {LV, Photo, SI} from './atoms';

/**
 * Phone screens for the night search: lock screen at 22:47 and a neutral,
 * unbranded search engine (typed query, suggestions, results with thumbnails).
 */
export const NightLock: React.FC<{time: string; date?: string; k?: number}> = ({time, date = 'terça-feira, 14 de outubro', k = 1}) => (
  <div style={{width: 386, height: 864, position: 'relative', overflow: 'hidden', background: 'radial-gradient(ellipse 120% 80% at 30% 20%, #1d2440 0%, #0a0c16 55%, #050508 100%)', fontFamily: "'Inter Variable', sans-serif"}}>
    <StatusBar time="" />
    <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', color: 'rgba(235,238,255,0.85)', fontSize: 19, fontWeight: 500, opacity: k}}>{date}</div>
    <div style={{position: 'absolute', top: 146, width: '100%', textAlign: 'center', color: '#EEF1FF', fontSize: 104, fontWeight: 600, letterSpacing: '-0.03em', fontFamily: "'Geist Variable', sans-serif", opacity: k}}>{time}</div>
    <div style={{position: 'absolute', bottom: 30, left: '50%', width: 140, height: 5, marginLeft: -70, borderRadius: 5, background: 'rgba(255,255,255,0.7)'}} />
  </div>
);

export type Result = {kind: 'client' | 'site' | 'guide' | 'catalog'; title: string; url: string; text: string; img?: string};
export const RESULTS: Result[] = [
  {kind: 'client', title: 'Revestimentos e pedras para cozinha | Marmoraria Florianópolis', url: CLIENT.domain, text: 'Catálogo com mármores, quartzitos e porcelanatos para bancadas e paredes.', img: 'calacatta-oro'},
  {kind: 'site', title: 'Revestimentos cerâmicos para cozinha – Ateliê', url: 'atelieceramico.com.br', text: 'Modelos, cores e formatos para cozinhas modernas.', img: 'metro-salvia'},
  {kind: 'guide', title: 'Como escolher a bancada ideal', url: 'casaeprojeto.com.br › guia', text: 'Granito, quartzito ou mármore? Compare resistência e manutenção.', img: 'taj-mahal'},
  {kind: 'catalog', title: 'Porcelanatos grandes formatos', url: 'revestirmais.com.br', text: 'Peças de 120×120 cm com acabamento acetinado.', img: 'travertino-romano'},
];

export const SearchScreen: React.FC<{query: string; typed: number; results: number; clock: string; scroll?: number; hi?: number}> = ({query, typed, results, clock, scroll = 0, hi = 0}) => {
  const n = Math.round(query.length * clamp(typed));
  const caret = typed < 1.02;
  return (
    <div style={{width: 386, height: 864, background: '#0f1013', position: 'relative', overflow: 'hidden', fontFamily: "'Inter Variable', sans-serif", color: '#ECEDEF'}}>
      <StatusBar time={clock} />
      <div style={{position: 'absolute', left: 16, right: 16, top: 62, height: 50, borderRadius: 25, background: '#1d1f24', boxShadow: typed > 0 && typed < 1.05 ? '0 0 0 2px rgba(142,160,255,0.65)' : 'inset 0 0 0 1px rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px'}}>
        <SI name="search" size={19} color="#9ca0aa" />
        <div style={{fontSize: 16.5, whiteSpace: 'nowrap', overflow: 'hidden', flex: 1}}>
          {n ? query.slice(0, n) : <span style={{color: '#6b6f78'}}>Pesquisar</span>}
          {caret && n ? <span style={{display: 'inline-block', width: 2, height: 19, marginLeft: 1, verticalAlign: -3, background: '#8EA0FF'}} /> : null}
        </div>
      </div>
      {/* tabs */}
      <div style={{position: 'absolute', left: 16, top: 126, display: 'flex', gap: 22, fontSize: 14, color: '#8b8f98', opacity: results}}>
        {['Tudo', 'Imagens', 'Shopping', 'Mapas'].map((t, i) => (
          <div key={t} style={{color: i === 0 ? '#ECEDEF' : undefined, paddingBottom: 8, borderBottom: i === 0 ? '2px solid #8EA0FF' : undefined}}>
            {t}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 168 - scroll}}>
        {RESULTS.map((r, i) => {
          const k = EASE.out(clamp(results * 4 - i * 0.7));
          const on = i === 0 ? hi : 0;
          return (
            <div key={r.title} style={{margin: '0 12px 12px', padding: 14, borderRadius: 16, background: on ? 'rgba(201,166,107,0.1)' : '#16181c', boxShadow: on ? `inset 0 0 0 1.5px rgba(201,166,107,${0.4 + 0.6 * on})` : 'inset 0 0 0 1px rgba(255,255,255,0.05)', opacity: k, transform: `translateY(${(1 - k) * 24}px)`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#9ca0aa'}}>
                <div style={{width: 20, height: 20, borderRadius: 20, background: r.kind === 'client' ? LV.panel : '#2a2d33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: LV.sand, fontWeight: 700}}>{r.kind === 'client' ? 'M' : r.url[0].toUpperCase()}</div>
                {r.url}
              </div>
              <div style={{display: 'flex', gap: 12, marginTop: 8}}>
                <div style={{flex: 1}}>
                  <div style={{fontSize: 16.5, color: '#A9B8FF', lineHeight: 1.3, fontWeight: 500}}>{r.title}</div>
                  <div style={{fontSize: 13.5, color: '#a7aab2', lineHeight: 1.4, marginTop: 5}}>{r.text}</div>
                </div>
                {r.img ? <Photo id={r.img} style={{width: 76, height: 76, borderRadius: 10, flexShrink: 0}} sheen={0.3} /> : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
