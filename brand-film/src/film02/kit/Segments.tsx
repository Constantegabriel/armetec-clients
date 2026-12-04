import React from 'react';
import {Img, staticFile} from 'remotion';
import {LV, Photo, SceneImg, SI, type SiteIcon} from './atoms';
import {ClientSite} from './ClientSite';

/**
 * Conceptual home pages for six segments (scene 09). Every brand is invented for
 * the film and NOT presented as an ArmeTec client; images are the film's own
 * procedural renders. Each segment gets its own layout language instead of one
 * shared template: editorial mosaic (tiles), full-bleed ambience (furniture),
 * technical sheet (industry), product lines + colours (window frames) and
 * before/after (services). Each page is 1440 × 856 (inside BrowserChrome 1440×900).
 */
export type Seg = {key: string; label: string; brand: string; domain: string};

export const SEGMENTS: Seg[] = [
  {key: 'marmoraria', label: 'Marmorarias', brand: 'Marmoraria Florianópolis', domain: 'marmorariafloripa.com.br'},
  {key: 'revestimentos', label: 'Revestimentos', brand: 'Atelier Solare', domain: 'ateliersolare.com.br'},
  {key: 'moveis', label: 'Móveis planejados', brand: 'Casa Ébano', domain: 'casaebano.com.br'},
  {key: 'industria', label: 'Indústrias', brand: 'FERRANO', domain: 'ferrano.ind.br'},
  {key: 'esquadrias', label: 'Esquadrias', brand: 'Vértice', domain: 'verticeesquadrias.com.br'},
  {key: 'servicos', label: 'Prestadores de serviço', brand: 'Prisma', domain: 'prismaacabamentos.com.br'},
];

const SANS = LV.sans;
const SERIF = LV.serif;
const seg = (f: string) => staticFile(`film02/segments/${f}`);
const Page: React.FC<{bg: string; color: string; children: React.ReactNode}> = ({bg, color, children}) => (
  <div style={{width: 1440, height: 856, background: bg, color, position: 'relative', overflow: 'hidden', fontFamily: SANS}}>{children}</div>
);

/* ───────────────────────── Revestimentos — editorial collection */
const Solare: React.FC = () => {
  const T = {bg: '#F2EBE1', ink: '#2B211B', mute: '#7B6B5F', acc: '#B8653F'};
  return (
    <Page bg={T.bg} color={T.ink}>
      <div style={{position: 'absolute', left: 64, right: 64, top: 0, height: 88, display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(43,33,27,0.14)', fontSize: 14.5, gap: 34}}>
        {['Coleções', 'Ambientes', 'Formatos'].map((n) => (
          <span key={n}>{n}</span>
        ))}
        <div style={{flex: 1, textAlign: 'center', fontFamily: SERIF, fontSize: 34, fontWeight: 600, letterSpacing: '0.04em'}}>
          Atelier <span style={{fontStyle: 'italic', color: T.acc}}>Solare</span>
        </div>
        {['Onde comprar', 'Profissionais'].map((n) => (
          <span key={n}>{n}</span>
        ))}
        <div style={{padding: '10px 18px', borderRadius: 999, background: T.ink, color: T.bg, fontWeight: 600}}>Amostras</div>
      </div>
      <div style={{position: 'absolute', left: 64, top: 150, width: 560}}>
        <div style={{fontSize: 13, letterSpacing: '0.32em', color: T.acc, fontWeight: 600}}>NOVA COLEÇÃO · Nº 07</div>
        <div style={{fontFamily: SERIF, fontSize: 124, lineHeight: 0.88, fontWeight: 500, letterSpacing: '-0.03em', marginTop: 22}}>
          Terra
          <br />
          <span style={{fontStyle: 'italic', color: T.acc}}>viva.</span>
        </div>
        <div style={{fontSize: 18, lineHeight: 1.6, color: T.mute, marginTop: 26, width: 440}}>Ladrilhos hexagonais, metrôs esmaltados e terrazzos em tons de argila, sálvia e areia.</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, marginTop: 34}}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, height: 52, padding: '0 26px', borderRadius: 999, background: T.acc, color: '#FFF8F1', fontSize: 16, fontWeight: 600}}>
            Ver a coleção <SI name="arrow" size={18} color="#FFF8F1" />
          </div>
          <span style={{fontSize: 15, fontWeight: 600, borderBottom: `1px solid ${T.ink}`, paddingBottom: 3}}>Pedir amostras</span>
        </div>
        <div style={{marginTop: 58, fontSize: 12.5, letterSpacing: '0.22em', color: T.mute}}>CORES DA COLEÇÃO</div>
        <div style={{display: 'flex', gap: 12, marginTop: 14}}>
          {['#B8653F', '#D08A62', '#7F9A86', '#D9C6A5', '#ECEBE7', '#3B3A38'].map((c) => (
            <div key={c} style={{width: 40, height: 40, borderRadius: 40, background: c, boxShadow: '0 0 0 1px rgba(43,33,27,0.15)'}} />
          ))}
        </div>
      </div>
      {/* arch + mosaic */}
      <Photo id="hexagono-terracota" style={{position: 'absolute', left: 700, top: 130, width: 330, height: 660, borderRadius: '165px 165px 4px 4px'}} sheen={0.2} />
      <Photo id="metro-salvia" style={{position: 'absolute', left: 1050, top: 130, width: 326, height: 320, borderRadius: 4}} sheen={0.2} />
      <Photo id="terrazzo-bianco" style={{position: 'absolute', left: 1050, top: 470, width: 154, height: 154, borderRadius: 154}} sheen={0.2} />
      <Photo id="travertino-romano" style={{position: 'absolute', left: 1222, top: 470, width: 154, height: 320, borderRadius: 4}} sheen={0.2} />
      <div style={{position: 'absolute', left: 1050, top: 644, width: 154, height: 146, borderRadius: 4, background: T.ink, color: T.bg, padding: 18, boxSizing: 'border-box'}}>
        <div style={{fontFamily: SERIF, fontSize: 40, lineHeight: 1}}>14</div>
        <div style={{fontSize: 13, marginTop: 6, opacity: 0.8}}>coleções em linha</div>
      </div>
      <div style={{position: 'absolute', left: 718, top: 740, padding: '8px 14px', borderRadius: 999, background: 'rgba(242,235,225,0.92)', fontSize: 13, fontWeight: 600}}>Hexágono Terracota · 20×23</div>
    </Page>
  );
};

/* ───────────────────────── Móveis — full-bleed ambience */
const Ebano: React.FC = () => {
  const acc = '#D29A66';
  return (
    <Page bg="#15100C" color="#F4ECE3">
      <SceneImg id="kitchen-walnut" style={{position: 'absolute', inset: 0}} pos="50% 45%" />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(21,16,12,0.55) 0%, rgba(21,16,12,0) 25%, rgba(21,16,12,0) 50%, rgba(21,16,12,0.9) 100%)'}} />
      <div style={{position: 'absolute', left: 56, right: 56, top: 0, height: 86, display: 'flex', alignItems: 'center', gap: 34, fontSize: 15}}>
        <div style={{fontFamily: SERIF, fontSize: 32, fontWeight: 600, letterSpacing: '0.12em'}}>CASA ÉBANO</div>
        <div style={{flex: 1}} />
        {['Projetos', 'Ambientes', 'Madeiras', 'Ateliê'].map((n) => (
          <span key={n}>{n}</span>
        ))}
        <div style={{padding: '11px 20px', borderRadius: 4, boxShadow: 'inset 0 0 0 1px rgba(244,236,227,0.6)', fontWeight: 600}}>Agendar projeto</div>
      </div>
      <div style={{position: 'absolute', left: 56, bottom: 64, width: 720}}>
        <div style={{fontSize: 13, letterSpacing: '0.32em', color: acc, fontWeight: 600}}>MARCENARIA SOB MEDIDA</div>
        <div style={{fontFamily: SERIF, fontSize: 92, lineHeight: 0.94, fontWeight: 500, letterSpacing: '-0.02em', marginTop: 16}}>
          Madeira natural,
          <br />
          <span style={{fontStyle: 'italic', color: '#EBC9A4'}}>desenhada para ficar.</span>
        </div>
        <div style={{display: 'flex', gap: 0, marginTop: 30, fontSize: 14.5}}>
          {['Projeto 3D', 'Produção própria', 'Montagem', 'Garantia 5 anos'].map((s, i) => (
            <div key={s} style={{display: 'flex', alignItems: 'center', gap: 10, paddingRight: 22, marginRight: 22, borderRight: i < 3 ? '1px solid rgba(244,236,227,0.25)' : undefined}}>
              <span style={{fontFamily: SERIF, fontStyle: 'italic', color: acc, fontSize: 18}}>0{i + 1}</span>
              {s}
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', right: 56, bottom: 64, width: 330, borderRadius: 6, background: 'rgba(21,16,12,0.78)', backdropFilter: 'blur(8px)', padding: '10px 0', boxShadow: 'inset 0 0 0 1px rgba(244,236,227,0.14)'}}>
        {['Cozinhas', 'Dormitórios', 'Home office', 'Closets', 'Salas'].map((r, i) => (
          <div key={r} style={{display: 'flex', alignItems: 'center', padding: '14px 24px', fontFamily: SERIF, fontSize: 27, color: i === 0 ? '#F4ECE3' : 'rgba(244,236,227,0.5)'}}>
            {r}
            <div style={{flex: 1}} />
            {i === 0 ? <SI name="arrow" size={20} color={acc} /> : <span style={{fontFamily: SANS, fontSize: 13}}>{['', '24', '18', '12', '9'][i]} projetos</span>}
          </div>
        ))}
      </div>
    </Page>
  );
};

/* ───────────────────────── Indústria — technical sheet */
const Ferrano: React.FC = () => {
  const T = {bg: '#0E1418', ink: '#EEF2F5', mute: '#8E9BA5', acc: '#4FA3D9', line: 'rgba(79,163,217,0.14)'};
  return (
    <Page bg={T.bg} color={T.ink}>
      <svg width={1440} height={856} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 37}, (_, i) => (
          <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={856} stroke={T.line} strokeWidth={i % 5 === 0 ? 1 : 0.5} />
        ))}
        {Array.from({length: 22}, (_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 40} x2={1440} y2={i * 40} stroke={T.line} strokeWidth={i % 5 === 0 ? 1 : 0.5} />
        ))}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 80, display: 'flex', alignItems: 'center', padding: '0 56px', gap: 34, fontSize: 14, background: '#0B1013', borderBottom: '1px solid rgba(238,242,245,0.1)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{width: 30, height: 30, background: T.acc, clipPath: 'polygon(0 0, 100% 0, 100% 30%, 35% 30%, 35% 45%, 80% 45%, 80% 72%, 35% 72%, 35% 100%, 0 100%)'}} />
          <div style={{fontSize: 26, fontWeight: 800, letterSpacing: '0.22em'}}>FERRANO</div>
        </div>
        <div style={{flex: 1}} />
        {['Produtos', 'Capacidade', 'Normas', 'Downloads'].map((n) => (
          <span key={n} style={{color: T.mute, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 13}}>{n}</span>
        ))}
        <div style={{padding: '12px 20px', background: T.acc, color: '#081018', fontWeight: 700, fontSize: 13, letterSpacing: '0.08em'}}>SOLICITAR COTAÇÃO</div>
      </div>
      <div style={{position: 'absolute', left: 56, top: 150, width: 640}}>
        <div style={{fontFamily: 'monospace', fontSize: 14, color: T.acc}}>// ESTRUTURAS · USINAGEM · CALDEIRARIA</div>
        <div style={{fontSize: 72, lineHeight: 0.98, fontWeight: 800, letterSpacing: '-0.03em', marginTop: 20, textTransform: 'uppercase'}}>
          Aço sob
          <br />
          projeto, em
          <br />
          <span style={{color: T.acc}}>escala.</span>
        </div>
        <div style={{fontSize: 17, lineHeight: 1.6, color: T.mute, marginTop: 24, width: 520}}>Linha de produtos com ficha técnica, tolerâncias e prazos — pronta para a engenharia do seu cliente.</div>
      </div>
      {/* product with dimension lines */}
      <div style={{position: 'absolute', left: 760, top: 150, width: 620, height: 380, boxShadow: `0 0 0 1px ${T.acc}`}}>
        <Img src={seg('steel.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.6)'}} />
        {[
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([x, y], i) => (
          <div key={i} style={{position: 'absolute', [x < 0 ? 'left' : 'right']: -6, [y < 0 ? 'top' : 'bottom']: -6, width: 12, height: 12, background: T.acc}} />
        ))}
      </div>
      <svg width={700} height={460} style={{position: 'absolute', left: 740, top: 120}}>
        <line x1={20} y1={8} x2={640} y2={8} stroke={T.acc} strokeWidth={1.2} />
        <line x1={20} y1={0} x2={20} y2={18} stroke={T.acc} />
        <line x1={640} y1={0} x2={640} y2={18} stroke={T.acc} />
        <line x1={664} y1={30} x2={664} y2={410} stroke={T.acc} strokeWidth={1.2} />
        <line x1={656} y1={30} x2={672} y2={30} stroke={T.acc} />
        <line x1={656} y1={410} x2={672} y2={410} stroke={T.acc} />
      </svg>
      <div style={{position: 'absolute', left: 1010, top: 104, padding: '2px 10px', background: T.bg, fontFamily: 'monospace', fontSize: 14, color: T.acc}}>6.000 mm</div>
      <div style={{position: 'absolute', left: 1380, top: 330, padding: '2px 6px', background: T.bg, fontFamily: 'monospace', fontSize: 14, color: T.acc, transform: 'rotate(90deg)', transformOrigin: '0 0'}}>Ø 320</div>
      {/* KPI band */}
      <div style={{position: 'absolute', left: 56, right: 56, top: 600, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderTop: '1px solid rgba(238,242,245,0.16)'}}>
        {[
          ['800 t', 'capacidade mensal'],
          ['CNC 5 eixos', 'usinagem de precisão'],
          ['± 0,05 mm', 'tolerância de usinagem'],
          ['PDF + DWG', 'fichas para download'],
        ].map(([a, b], i) => (
          <div key={b} style={{padding: '28px 0 0 22px', borderLeft: i ? '1px solid rgba(238,242,245,0.16)' : undefined}}>
            <div style={{fontSize: 40, fontWeight: 800, letterSpacing: '-0.02em'}}>{a}</div>
            <div style={{fontFamily: 'monospace', fontSize: 13.5, color: T.mute, marginTop: 8, textTransform: 'uppercase'}}>{b}</div>
          </div>
        ))}
      </div>
    </Page>
  );
};

/* ───────────────────────── Esquadrias — lines + colours */
const Vertice: React.FC = () => {
  const T = {bg: '#EDEEF0', ink: '#16181D', mute: '#6B707C', acc: '#9A6B43'};
  const lines: Array<[string, string, SiteIcon]> = [
    ['Slim 32', 'Perfis finos, máxima vista', 'expand'],
    ['Panorama', 'Portas de correr de piso a teto', 'grid'],
    ['Acústica', 'Vidro duplo e vedação reforçada', 'shield'],
  ];
  return (
    <Page bg={T.bg} color={T.ink}>
      <div style={{position: 'absolute', right: 0, top: 0, width: 640, height: 856}}>
        <Img src={seg('window.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <div style={{position: 'absolute', left: 40, bottom: 40, right: 40, padding: '20px 24px', background: 'rgba(237,238,240,0.94)', display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{fontSize: 12, letterSpacing: '0.24em', color: T.mute, fontWeight: 600}}>CORES</div>
          {[
            ['#1C1C1E', 'Preto fosco'],
            ['#6E4F36', 'Bronze'],
            ['#F4F4F2', 'Branco'],
            ['#C9B48E', 'Champagne'],
            ['#A9ADB3', 'Natural'],
          ].map(([c, n], i) => (
            <div key={n} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
              <div style={{width: 34, height: 34, borderRadius: 34, background: c, boxShadow: i === 0 ? `0 0 0 2px ${T.bg}, 0 0 0 4px ${T.ink}` : '0 0 0 1px rgba(0,0,0,0.15)'}} />
              <div style={{fontSize: 11, color: T.mute}}>{n}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 64, top: 0, width: 672, height: 88, display: 'flex', alignItems: 'center', gap: 30, fontSize: 14.5}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <svg width={30} height={30} viewBox="0 0 30 30">
            <path d="M3 4 L15 27 L27 4" fill="none" stroke={T.ink} strokeWidth={3} />
            <path d="M9 4 L15 16 L21 4" fill="none" stroke={T.acc} strokeWidth={3} />
          </svg>
          <span style={{fontSize: 25, fontWeight: 700, letterSpacing: '0.06em'}}>Vértice</span>
        </div>
        <div style={{flex: 1}} />
        {['Linhas', 'Obras', 'Cores', 'Contato'].map((n) => (
          <span key={n} style={{color: T.mute}}>{n}</span>
        ))}
      </div>
      <div style={{position: 'absolute', left: 64, top: 150, width: 640}}>
        <div style={{fontSize: 64, lineHeight: 1.0, fontWeight: 700, letterSpacing: '-0.035em'}}>
          Menos perfil.
          <br />
          <span style={{color: T.acc}}>Mais paisagem.</span>
        </div>
        <div style={{fontSize: 18, lineHeight: 1.6, color: T.mute, marginTop: 22, width: 520}}>Janelas, portas de correr e fachadas em alumínio, com medição técnica e instalação própria.</div>
      </div>
      <div style={{position: 'absolute', left: 64, top: 420, width: 640, display: 'flex', flexDirection: 'column', gap: 12}}>
        {lines.map(([n, d, ic], i) => (
          <div key={n} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '20px 24px', background: i === 0 ? T.ink : '#fff', color: i === 0 ? '#fff' : T.ink, boxShadow: '0 10px 30px rgba(22,24,29,0.06)'}}>
            <SI name={ic} size={26} color={i === 0 ? '#D9B38C' : T.acc} />
            <div>
              <div style={{fontSize: 21, fontWeight: 700}}>Linha {n}</div>
              <div style={{fontSize: 14.5, opacity: 0.65, marginTop: 3}}>{d}</div>
            </div>
            <div style={{flex: 1}} />
            <SI name="arrow" size={20} color={i === 0 ? '#fff' : T.mute} />
          </div>
        ))}
      </div>
    </Page>
  );
};

/* ───────────────────────── Serviços — before / after */
const Prisma: React.FC = () => {
  const T = {bg: '#F6F1EC', ink: '#2A2522', mute: '#7C716A', acc: '#2F4A43'};
  const split = 300;
  return (
    <Page bg={T.bg} color={T.ink}>
      <div style={{position: 'absolute', left: 64, right: 64, top: 0, height: 88, display: 'flex', alignItems: 'center', gap: 32, fontSize: 14.5}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <div style={{width: 26, height: 26, background: `conic-gradient(${T.acc} 0 25%, #C8A27A 0 50%, #D9CFC4 0 75%, #8A9E95 0)`, borderRadius: 4, transform: 'rotate(45deg)'}} />
          <span style={{fontSize: 25, fontWeight: 700, letterSpacing: '0.02em'}}>prisma</span>
          <span style={{fontSize: 12.5, color: T.mute, marginLeft: 4}}>acabamentos</span>
        </div>
        <div style={{flex: 1}} />
        {['Serviços', 'Portfólio', 'Como funciona'].map((n) => (
          <span key={n} style={{color: T.mute}}>{n}</span>
        ))}
        <div style={{padding: '11px 20px', borderRadius: 999, background: T.acc, color: T.bg, fontWeight: 600}}>Pedir visita técnica</div>
      </div>
      <div style={{position: 'absolute', left: 64, top: 140, width: 560}}>
        <div style={{display: 'inline-block', padding: '7px 14px', borderRadius: 999, background: 'rgba(47,74,67,0.1)', color: T.acc, fontSize: 13, fontWeight: 600}}>Pintura · Gesso · Texturas</div>
        <div style={{fontFamily: SERIF, fontSize: 82, lineHeight: 0.96, fontWeight: 500, letterSpacing: '-0.02em', marginTop: 20}}>
          Do orçamento
          <br />
          <span style={{fontStyle: 'italic', color: T.acc}}>à última demão.</span>
        </div>
        <div style={{marginTop: 34, display: 'flex', flexDirection: 'column', gap: 0}}>
          {[
            ['Visita técnica', 'Medição e diagnóstico das paredes'],
            ['Orçamento detalhado', 'Etapas, materiais e prazo por escrito'],
            ['Execução com cronograma', 'Obra limpa e entrega conferida'],
          ].map(([a, b], i) => (
            <div key={a} style={{display: 'flex', gap: 18, padding: '18px 0', borderTop: '1px solid rgba(42,37,34,0.12)'}}>
              <div style={{width: 34, height: 34, borderRadius: 34, background: i === 0 ? T.acc : 'transparent', boxShadow: `inset 0 0 0 1px ${T.acc}`, color: i === 0 ? T.bg : T.acc, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15}}>{i + 1}</div>
              <div>
                <div style={{fontSize: 19, fontWeight: 600}}>{a}</div>
                <div style={{fontSize: 14.5, color: T.mute, marginTop: 3}}>{b}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* before / after */}
      <div style={{position: 'absolute', left: 700, top: 120, width: 676, height: 680, borderRadius: 18, overflow: 'hidden'}}>
        <SceneImg id="room-limewash" style={{position: 'absolute', inset: 0}} />
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: split, overflow: 'hidden'}}>
          <SceneImg id="room-limewash" style={{position: 'absolute', left: 0, top: 0, width: 676, height: 680, filter: 'grayscale(0.85) brightness(0.72) contrast(0.9)'}} />
          <svg width={split} height={680} style={{position: 'absolute', inset: 0, opacity: 0.35}}>
            <path d="M40 120 l30 60 l-12 40 M190 80 l-20 70 l26 30 M120 300 l40 30" stroke="#3a3632" strokeWidth={2} fill="none" />
          </svg>
        </div>
        <div style={{position: 'absolute', left: split - 1, top: 0, bottom: 0, width: 3, background: '#fff'}} />
        <div style={{position: 'absolute', left: split - 26, top: 314, width: 52, height: 52, borderRadius: 52, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.25)', fontSize: 20, color: T.ink, fontWeight: 700}}>‹ ›</div>
        <div style={{position: 'absolute', left: 20, top: 20, padding: '6px 12px', borderRadius: 999, background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 12.5, fontWeight: 700, letterSpacing: '0.14em'}}>ANTES</div>
        <div style={{position: 'absolute', right: 20, top: 20, padding: '6px 12px', borderRadius: 999, background: '#fff', color: T.ink, fontSize: 12.5, fontWeight: 700, letterSpacing: '0.14em'}}>DEPOIS</div>
        <div style={{position: 'absolute', right: 20, bottom: 20, padding: '12px 16px', borderRadius: 12, background: 'rgba(246,241,236,0.94)', fontSize: 13.5}}>
          <b>Sala · efeito cal</b>
          <div style={{color: T.mute, marginTop: 2}}>Massa, lixamento e 3 demãos · 6 dias</div>
        </div>
      </div>
    </Page>
  );
};

/** A 1440×856 home page (inside BrowserChrome 1440×900). */
export const SegmentHome: React.FC<{seg: Seg}> = ({seg}) => {
  switch (seg.key) {
    case 'marmoraria':
      return <ClientSite />;
    case 'revestimentos':
      return <Solare />;
    case 'moveis':
      return <Ebano />;
    case 'industria':
      return <Ferrano />;
    case 'esquadrias':
      return <Vertice />;
    default:
      return <Prisma />;
  }
};
