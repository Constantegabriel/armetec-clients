import React from 'react';
import {CLIENT} from '../data';
import {LV, ClientLogo, Photo, SI, WaGlyph, type SiteIcon} from './atoms';
import {MapCard} from './ClientSite';

/**
 * "A empresa" — mobile company page (386 px wide, tall): história, serviços,
 * diferenciais, horários, localização, área de atendimento, FAQ, contato.
 * COMPANY_SECTIONS gives the y of each block so scenes can scroll to them.
 */
export const COMPANY_SECTIONS = {historia: 120, servicos: 520, diferenciais: 830, horarios: 1090, localizacao: 1330, area: 1620, faq: 1760, contato: 2060, end: 2240} as const;
export type CompanyKey = keyof typeof COMPANY_SECTIONS;

const Eyebrow: React.FC<{children: React.ReactNode; on?: number}> = ({children, on = 0}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, letterSpacing: '0.28em', color: LV.sand, fontWeight: 700, textTransform: 'uppercase'}}>
    <div style={{width: 18 + 18 * on, height: 2, background: LV.sand}} />
    {children}
  </div>
);

const card: React.CSSProperties = {borderRadius: 16, background: LV.panel, boxShadow: `inset 0 0 0 1px ${LV.line}`};

export const CompanyPage: React.FC<{hi?: CompanyKey; hiK?: number}> = ({hi, hiK = 0}) => {
  const on = (k: CompanyKey) => (k === hi ? hiK : 0);
  const S = COMPANY_SECTIONS;
  const block = (k: CompanyKey): React.CSSProperties => ({position: 'absolute', left: 18, right: 18, top: S[k]});
  return (
    <div style={{width: 386, height: S.end, background: LV.bg, color: LV.text, fontFamily: LV.sans, position: 'relative'}}>
      {/* história */}
      <div style={block('historia')}>
        <Eyebrow on={on('historia')}>Nossa história</Eyebrow>
        <div style={{fontFamily: LV.serif, fontSize: 34, lineHeight: 1.05, marginTop: 10}}>Pedras escolhidas uma a uma.</div>
        <Photo id="taj-mahal" wide style={{height: 170, borderRadius: 16, marginTop: 16}} />
        <div style={{fontSize: 14.5, lineHeight: 1.6, color: LV.mute, marginTop: 14}}>Showroom com chapas inteiras, corte e acabamento próprios e equipe técnica para orientar cada projeto.</div>
      </div>
      {/* serviços */}
      <div style={block('servicos')}>
        <Eyebrow on={on('servicos')}>Serviços</Eyebrow>
        <div style={{...card, marginTop: 14, overflow: 'hidden'}}>
          {(
            [
              ['ruler', 'Corte sob medida'],
              ['sparkle', 'Acabamentos especiais'],
              ['layers', 'Bancadas, ilhas e escadas'],
              ['truck', 'Entrega e instalação'],
            ] as Array<[SiteIcon, string]>
          ).map(([ic, t], i) => (
            <div key={t} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderTop: i ? `1px solid ${LV.line}` : undefined, fontSize: 15.5, fontWeight: 500}}>
              <SI name={ic} size={19} color={LV.sand} />
              {t}
              <div style={{flex: 1}} />
              <SI name="arrow" size={16} color={LV.dim} />
            </div>
          ))}
        </div>
      </div>
      {/* diferenciais */}
      <div style={block('diferenciais')}>
        <Eyebrow on={on('diferenciais')}>Diferenciais</Eyebrow>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14}}>
          {(
            [
              ['shield', 'Escolha da chapa no showroom'],
              ['image', 'Fotos de cada material'],
              ['doc', 'Especificações técnicas'],
              ['chat', 'Atendimento consultivo'],
            ] as Array<[SiteIcon, string]>
          ).map(([ic, t]) => (
            <div key={t} style={{...card, padding: 14, height: 96}}>
              <SI name={ic} size={21} color={LV.sand} />
              <div style={{fontSize: 14, fontWeight: 600, marginTop: 10, lineHeight: 1.3}}>{t}</div>
            </div>
          ))}
        </div>
      </div>
      {/* horários */}
      <div style={block('horarios')}>
        <Eyebrow on={on('horarios')}>Horários</Eyebrow>
        <div style={{...card, marginTop: 14, padding: '6px 16px'}}>
          {[
            ['Segunda a sexta', '8h às 18h'],
            ['Sábado', '8h às 12h'],
            ['Domingo', 'Fechado'],
          ].map(([a, b], i) => (
            <div key={a} style={{display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: i ? `1px solid ${LV.line}` : undefined, fontSize: 15}}>
              <span style={{color: LV.mute}}>{a}</span>
              <span style={{fontWeight: 600}}>{b}</span>
            </div>
          ))}
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 13, color: LV.sandSoft}}>
          <SI name="clock" size={15} color={LV.sand} /> Catálogo on-line disponível a qualquer hora
        </div>
      </div>
      {/* localização */}
      <div style={block('localizacao')}>
        <Eyebrow on={on('localizacao')}>Localização</Eyebrow>
        <div style={{marginTop: 14}}>
          <MapCard h={200} />
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 14, color: LV.mute}}>
          <SI name="pin" size={16} color={LV.sand} /> {CLIENT.city}
        </div>
      </div>
      {/* área de atendimento */}
      <div style={block('area')}>
        <Eyebrow on={on('area')}>Área de atendimento</Eyebrow>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14}}>
          {['Capital', 'Região metropolitana', 'Litoral'].map((t) => (
            <div key={t} style={{padding: '8px 13px', borderRadius: 99, boxShadow: `inset 0 0 0 1px ${LV.line}`, fontSize: 14}}>
              {t}
            </div>
          ))}
        </div>
      </div>
      {/* FAQ */}
      <div style={block('faq')}>
        <Eyebrow on={on('faq')}>Perguntas frequentes</Eyebrow>
        <div style={{...card, marginTop: 14, padding: '0 16px'}}>
          {['Vocês fazem corte sob medida?', 'Qual o prazo de instalação?', 'Posso escolher a chapa?', 'Atendem minha cidade?'].map((q, i) => (
            <div key={q} style={{display: 'flex', alignItems: 'center', padding: '14px 0', borderTop: i ? `1px solid ${LV.line}` : undefined, fontSize: 14.5}}>
              {q}
              <div style={{flex: 1}} />
              <SI name="plus" size={16} color={LV.mute} />
            </div>
          ))}
        </div>
      </div>
      {/* contato */}
      <div style={block('contato')}>
        <Eyebrow on={on('contato')}>Contato</Eyebrow>
        <div style={{display: 'flex', gap: 10, marginTop: 14}}>
          <div style={{flex: 1, height: 50, borderRadius: 12, background: '#1FAF57', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 600, fontSize: 15}}>
            <WaGlyph size={19} /> WhatsApp
          </div>
          <div style={{flex: 1, height: 50, borderRadius: 12, boxShadow: `inset 0 0 0 1px rgba(243,239,232,0.28)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 600, fontSize: 15}}>
            <SI name="doc" size={18} color={LV.text} /> Orçamento
          </div>
        </div>
      </div>
    </div>
  );
};

/** Fixed header for the company page (sits over the scrolling content). */
export const CompanyHeader: React.FC = () => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 108, background: `linear-gradient(180deg, ${LV.bg} 80%, rgba(14,13,11,0))`, zIndex: 3}}>
    <div style={{position: 'absolute', left: 18, right: 18, top: 56, display: 'flex', alignItems: 'center'}}>
      <ClientLogo size={15} />
      <div style={{flex: 1}} />
      <div style={{fontSize: 13, fontWeight: 600, color: LV.text, padding: '6px 12px', borderRadius: 99, background: 'rgba(243,239,232,0.08)'}}>A empresa</div>
    </div>
  </div>
);
