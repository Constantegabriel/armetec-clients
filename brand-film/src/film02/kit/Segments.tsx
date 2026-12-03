import React from 'react';
import {Img, staticFile} from 'remotion';
import {LV, SI, type SiteIcon} from './atoms';
import {LavraSite} from './LavraSite';

/**
 * Conceptual home pages for six segments (scene 09). All names are invented
 * for the film and are NOT presented as ArmeTec clients; hero images are the
 * film's own procedural renders.
 */
export type Seg = {
  key: string;
  label: string;
  brand: string;
  domain: string;
  img: string;
  title: [string, string];
  sub: string;
  nav: string[];
  cta: string;
  feats: Array<[SiteIcon, string]>;
  theme: {bg: string; text: string; mute: string; accent: string; onAccent: string; serif?: boolean; light?: boolean};
};

export const SEGMENTS: Seg[] = [
  {
    key: 'marmoraria',
    label: 'Marmorarias',
    brand: 'LAVRA',
    domain: 'lavrapedras.com.br',
    img: '',
    title: ['', ''],
    sub: '',
    nav: [],
    cta: '',
    feats: [],
    theme: {bg: LV.bg, text: LV.text, mute: LV.mute, accent: LV.sand, onAccent: '#16130E'},
  },
  {
    key: 'revestimentos',
    label: 'Revestimentos',
    brand: 'Atelier Solare',
    domain: 'ateliersolare.com.br',
    img: 'products/hexagono-terracota.jpg',
    title: ['Revestimentos que', 'dão caráter ao espaço.'],
    sub: 'Ladrilhos, metrôs e porcelanatos para cozinhas, banhos e varandas.',
    nav: ['Coleções', 'Ambientes', 'Onde comprar', 'Contato'],
    cta: 'Ver coleções',
    feats: [
      ['grid', '14 coleções'],
      ['drop', 'Cores e formatos'],
      ['truck', 'Entrega na obra'],
    ],
    theme: {bg: '#F3ECE3', text: '#2B211B', mute: '#7B6B5F', accent: '#B8653F', onAccent: '#FFF8F1', serif: true, light: true},
  },
  {
    key: 'moveis',
    label: 'Móveis planejados',
    brand: 'Casa Ébano',
    domain: 'casaebano.com.br',
    img: 'segments/walnut.jpg',
    title: ['Móveis planejados', 'do projeto à montagem.'],
    sub: 'Cozinhas, dormitórios e home offices em madeira natural e laca.',
    nav: ['Projetos', 'Ambientes', 'Materiais', 'Contato'],
    cta: 'Agendar projeto',
    feats: [
      ['ruler', 'Projeto 3D'],
      ['layers', 'Madeiras nobres'],
      ['shield', 'Garantia de 5 anos'],
    ],
    theme: {bg: '#15100C', text: '#F4ECE3', mute: '#B3A291', accent: '#C98B57', onAccent: '#1A110B', serif: true},
  },
  {
    key: 'industria',
    label: 'Indústrias',
    brand: 'FERRANO',
    domain: 'ferrano.ind.br',
    img: 'segments/steel.jpg',
    title: ['Estruturas metálicas', 'e usinagem de precisão.'],
    sub: 'Linha de produtos com fichas técnicas, normas e capacidade produtiva.',
    nav: ['Produtos', 'Capacidade', 'Certificações', 'Contato'],
    cta: 'Solicitar cotação',
    feats: [
      ['doc', 'Fichas técnicas'],
      ['shield', 'Normas e certificações'],
      ['truck', 'Atendimento nacional'],
    ],
    theme: {bg: '#0F1418', text: '#EEF2F5', mute: '#9AA6AF', accent: '#4FA3D9', onAccent: '#081018'},
  },
  {
    key: 'esquadrias',
    label: 'Esquadrias',
    brand: 'Vértice',
    domain: 'verticeesquadrias.com.br',
    img: 'segments/window.jpg',
    title: ['Esquadrias de alumínio', 'com vista para o projeto.'],
    sub: 'Janelas, portas de correr e fachadas com linhas e cores sob medida.',
    nav: ['Linhas', 'Obras', 'Cores', 'Contato'],
    cta: 'Conhecer as linhas',
    feats: [
      ['grid', '6 linhas de perfis'],
      ['drop', 'Cores anodizadas'],
      ['ruler', 'Medição técnica'],
    ],
    theme: {bg: '#0E1016', text: '#F1F2F6', mute: '#A2A6B4', accent: '#E3A86E', onAccent: '#1B120A'},
  },
  {
    key: 'servicos',
    label: 'Prestadores de serviço',
    brand: 'Prisma',
    domain: 'prismaacabamentos.com.br',
    img: 'segments/limewash.jpg',
    title: ['Pintura, gesso e', 'acabamentos finos.'],
    sub: 'Serviços com etapas, prazos e portfólio de obras realizadas.',
    nav: ['Serviços', 'Portfólio', 'Como funciona', 'Contato'],
    cta: 'Pedir visita técnica',
    feats: [
      ['check', 'Etapas claras'],
      ['clock', 'Prazos definidos'],
      ['image', 'Portfólio de obras'],
    ],
    theme: {bg: '#F6F1EC', text: '#2A2522', mute: '#7C716A', accent: '#2F4A43', onAccent: '#F6F1EC', light: true},
  },
];

/** A 1440×856 home page (inside BrowserChrome 1440×900). */
export const SegmentHome: React.FC<{seg: Seg}> = ({seg}) => {
  if (seg.key === 'marmoraria') return <LavraSite />;
  const t = seg.theme;
  const serif = t.serif ? LV.serif : "'Geist Variable', 'Inter Variable', sans-serif";
  return (
    <div style={{width: 1440, height: 856, background: t.bg, color: t.text, position: 'relative', overflow: 'hidden', fontFamily: LV.sans}}>
      <div style={{position: 'absolute', right: 0, top: 0, width: t.light ? 760 : 1440, height: t.light ? 856 : 620, overflow: 'hidden'}}>
        <Img src={staticFile(`film02/${seg.img}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        {t.light ? null : <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${t.bg} 0%, ${t.bg}E6 36%, ${t.bg}33 72%, ${t.bg}55 100%)`}} />}
        {t.light ? null : <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 200, background: `linear-gradient(180deg, transparent, ${t.bg})`}} />}
      </div>
      {/* nav */}
      <div style={{position: 'absolute', left: 64, right: 64, top: 0, height: 84, display: 'flex', alignItems: 'center', gap: 36}}>
        <div style={{fontFamily: serif, fontSize: 28, fontWeight: 600, letterSpacing: t.serif ? '0.02em' : '0.14em'}}>{seg.brand}</div>
        <div style={{flex: 1}} />
        {seg.nav.map((n) => (
          <div key={n} style={{fontSize: 15, color: t.light ? t.text : t.mute, fontWeight: 500}}>
            {n}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 64, top: 200, width: 600}}>
        <div style={{fontFamily: serif, fontSize: t.serif ? 74 : 64, lineHeight: 1.02, fontWeight: t.serif ? 500 : 650, letterSpacing: '-0.02em'}}>
          {seg.title[0]}
          <br />
          {seg.title[1]}
        </div>
        <div style={{fontSize: 19, lineHeight: 1.55, color: t.mute, marginTop: 24, width: 500}}>{seg.sub}</div>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, marginTop: 34, height: 52, padding: '0 26px', borderRadius: 10, background: t.accent, color: t.onAccent, fontSize: 16, fontWeight: 600}}>
          {seg.cta} <SI name="arrow" size={18} color={t.onAccent} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 64, top: 660, display: 'flex', gap: 18, width: t.light ? 600 : 1312}}>
        {seg.feats.map(([ic, txt]) => (
          <div key={txt} style={{flex: 1, display: 'flex', alignItems: 'center', gap: 14, padding: '20px 22px', borderRadius: 14, background: t.light ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.05)', boxShadow: `inset 0 0 0 1px ${t.light ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)'}`}}>
            <SI name={ic} size={24} color={t.accent} />
            <div style={{fontSize: 16, fontWeight: 600, whiteSpace: 'nowrap'}}>{txt}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
