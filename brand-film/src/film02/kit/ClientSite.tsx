import React from 'react';
import {CLIENT, P, PRODUCTS} from '../data';
import {Btn, ClientLogo, LV, Photo, SceneImg, SI, WaGlyph, type SceneId, type SiteIcon} from './atoms';

/**
 * The conceptual client website — "Marmoraria Florianópolis" (fictional), desktop
 * 1440 px. Editorial, materials-first layout: full-bleed project photograph,
 * a running ribbon of stone names, showroom story, a four-step process,
 * an asymmetric materials grid, a project gallery, visit info and a quote CTA.
 * `reveal` (0..1 per section) lets scenes build the page piece by piece.
 */
export const SITE_W = 1440;
export const SECTIONS = {nav: 0, hero: 0, about: 820, services: 1480, featured: 2080, gallery: 2880, info: 3560, cta: 4300, end: 4760} as const;
export type SectionKey = keyof typeof SECTIONS;

const Eyebrow: React.FC<{n?: string; children: React.ReactNode; color?: string}> = ({n, children, color = LV.sand}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 13, letterSpacing: '0.32em', color, fontWeight: 600, textTransform: 'uppercase'}}>
    {n ? <span style={{fontFamily: LV.serif, fontSize: 18, letterSpacing: 0, fontStyle: 'italic', fontWeight: 500}}>{n}</span> : null}
    <span style={{width: 40, height: 1, background: color, opacity: 0.6}} />
    {children}
  </div>
);

const Display: React.FC<{a: string; b: string; size?: number; style?: React.CSSProperties}> = ({a, b, size = 64, style}) => (
  <div style={{fontFamily: LV.serif, fontSize: size, lineHeight: 1.0, color: LV.text, fontWeight: 500, letterSpacing: '-0.015em', ...style}}>
    {a}
    <br />
    <span style={{fontStyle: 'italic', color: LV.sandSoft}}>{b}</span>
  </div>
);

export const SiteNav: React.FC<{active?: number; solid?: number}> = ({active = -1, solid = 0}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, zIndex: 20}}>
    <div style={{height: 38, display: 'flex', alignItems: 'center', gap: 28, padding: '0 64px', fontSize: 12.5, color: 'rgba(243,239,232,0.7)', borderBottom: '1px solid rgba(243,239,232,0.10)', background: `rgba(14,13,11,${0.35 + 0.5 * solid})`}}>
      <span style={{display: 'flex', alignItems: 'center', gap: 8}}>
        <SI name="pin" size={14} color={LV.sand} /> {CLIENT.city.replace('Showroom · ', '')}
      </span>
      <span style={{display: 'flex', alignItems: 'center', gap: 8}}>
        <SI name="clock" size={14} color={LV.sand} /> Seg–Sex 8h–18h · Sáb 8h–12h
      </span>
      <div style={{flex: 1}} />
      <span style={{display: 'flex', alignItems: 'center', gap: 8}}>
        <WaGlyph size={14} color={LV.sand} /> Orçamento pelo WhatsApp
      </span>
    </div>
    <div style={{height: 92, display: 'flex', alignItems: 'center', padding: '0 64px', gap: 38, background: `rgba(14,13,11,${0.85 * solid})`}}>
      <ClientLogo size={22} />
      <div style={{flex: 1}} />
      {['Materiais', 'Projetos', 'Showroom', 'Como trabalhamos', 'Contato'].map((l, i) => (
        <div key={l} style={{fontSize: 15, color: i === active ? LV.text : 'rgba(243,239,232,0.72)', fontWeight: 500, position: 'relative'}}>
          {l}
          {i === active ? <div style={{position: 'absolute', left: 0, width: 22, bottom: -10, height: 2, background: LV.sand}} /> : null}
        </div>
      ))}
      <div style={{width: 1, height: 28, background: 'rgba(243,239,232,0.18)'}} />
      <SI name="search" size={20} color={LV.text} />
      <Btn size={14}>Solicitar orçamento</Btn>
    </div>
  </div>
);

const Reveal: React.FC<{k?: number; children: React.ReactNode; style?: React.CSSProperties; dy?: number}> = ({k = 1, children, style, dy = 30}) => (
  <div style={{opacity: k, transform: `translateY(${(1 - k) * dy}px)`, ...style}}>{children}</div>
);

export type SiteReveal = Partial<Record<SectionKey, number>>;

const RIBBON = ['Branco Carrara', 'Taj Mahal', 'Nero Marquina', 'Super White', 'Verde Guatemala', 'Cinza Andorinha', 'Rosa Iracema', 'Travertino Romano'];

const STEPS: Array<[string, string, string]> = [
  ['01', 'Escolha da chapa', 'No showroom, você vê a chapa inteira e marca o veio que vai para a bancada.'],
  ['02', 'Medição na obra', 'Nossa equipe mede o ambiente e confirma recortes, cubas e acabamentos.'],
  ['03', 'Corte e acabamento', 'Corte em máquina, bordas e polimento no padrão escolhido.'],
  ['04', 'Entrega e instalação', 'Instalação feita por equipe própria, com limpeza ao final.'],
];

const PROJECTS: Array<{id: SceneId; title: string; mat: string; area: string}> = [
  {id: 'bathroom-nero', title: 'Lavabo escuro', mat: 'Nero Marquina · polido', area: 'gridRow: span 2'},
  {id: 'kitchen-calacatta', title: 'Cozinha com ilha', mat: 'Branco Carrara · 3 cm', area: ''},
  {id: 'kitchen-walnut', title: 'Nicho de cozinha', mat: 'Taj Mahal · levigado', area: ''},
  {id: 'samples', title: 'Seleção de amostras', mat: 'Atendimento no showroom', area: ''},
];

export const ClientSite: React.FC<{reveal?: SiteReveal; t?: number; heroZoom?: number}> = ({reveal = {}, t = 0, heroZoom = 1}) => {
  const r = (k: SectionKey) => reveal[k] ?? 1;
  const feat = ['taj-mahal', 'nero-marquina', 'azul-macaubas', 'verde-alpi'];
  const ribbonX = -((t * 1.2) % 1400);
  return (
    <div style={{width: SITE_W, height: SECTIONS.end, background: LV.bg, position: 'relative', fontFamily: LV.sans, color: LV.text, overflow: 'hidden'}}>
      {/* ───── HERO: project photograph, full bleed */}
      <div style={{position: 'absolute', left: 0, top: 0, width: SITE_W, height: 820, overflow: 'hidden'}}>
        <SceneImg id="kitchen-calacatta" zoom={1.04 * heroZoom + t * 0.0003} pos="60% 55%" style={{position: 'absolute', inset: 0, opacity: r('hero')}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(14,13,11,0.92) 0%, rgba(14,13,11,0.74) 34%, rgba(14,13,11,0.12) 64%, rgba(14,13,11,0.2) 100%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 200, background: 'linear-gradient(180deg, rgba(14,13,11,0.75), transparent)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 160, background: `linear-gradient(180deg, transparent, ${LV.bg})`}} />
        <Reveal k={r('hero')} style={{position: 'absolute', left: 64, top: 236, width: 720}}>
          <Eyebrow>Marmoraria em Florianópolis</Eyebrow>
          <div style={{fontFamily: LV.serif, fontSize: 112, lineHeight: 0.92, fontWeight: 500, marginTop: 26, letterSpacing: '-0.025em'}}>
            Pedra natural,
            <br />
            <span style={{fontStyle: 'italic', color: LV.sandSoft}}>sob medida.</span>
          </div>
          <div style={{fontSize: 19, lineHeight: 1.6, color: 'rgba(243,239,232,0.75)', marginTop: 28, width: 500}}>Bancadas, ilhas, lavabos e escadas em mármore, granito e quartzito — com a chapa escolhida por você.</div>
          <div style={{display: 'flex', gap: 14, marginTop: 38}}>
            <Btn size={16}>
              Explorar materiais <SI name="arrow" size={18} />
            </Btn>
            <Btn size={16} kind="ghost">
              <WaGlyph size={18} color={LV.text} /> Falar com a equipe
            </Btn>
          </div>
        </Reveal>
        {/* "in this photo" tag */}
        <Reveal k={r('hero')} style={{position: 'absolute', right: 64, bottom: 110, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px 12px 12px', borderRadius: 999, background: 'rgba(14,13,11,0.72)', boxShadow: 'inset 0 0 0 1px rgba(243,239,232,0.16)', backdropFilter: 'blur(6px)'}}>
          <Photo id="calacatta-oro" style={{width: 44, height: 44, borderRadius: 44}} sheen={0.3} />
          <div>
            <div style={{fontSize: 11, letterSpacing: '0.24em', color: LV.sand, fontWeight: 600}}>NA FOTO</div>
            <div style={{fontFamily: LV.serif, fontSize: 22, marginTop: 2}}>Branco Carrara · polido 3 cm</div>
          </div>
          <SI name="arrow" size={18} color={LV.sandSoft} />
        </Reveal>
        <Reveal k={r('hero')} style={{position: 'absolute', left: 64, bottom: 64, display: 'flex', gap: 54}}>
          {[
            ['+120', 'materiais em estoque'],
            ['Chapas', 'inteiras em exposição'],
            ['Equipe', 'própria de instalação'],
          ].map(([a, b]) => (
            <div key={b} style={{borderLeft: '1px solid rgba(243,239,232,0.2)', paddingLeft: 16}}>
              <div style={{fontFamily: LV.serif, fontSize: 30}}>{a}</div>
              <div style={{fontSize: 13, color: LV.mute, marginTop: 2}}>{b}</div>
            </div>
          ))}
        </Reveal>
      </div>
      <SiteNav solid={0} active={0} />

      {/* ───── RIBBON + ABOUT (showroom story) */}
      <Reveal k={r('about')} style={{position: 'absolute', left: 0, right: 0, top: SECTIONS.about, height: 660}}>
        <div style={{height: 84, borderTop: `1px solid ${LV.line}`, borderBottom: `1px solid ${LV.line}`, overflow: 'hidden', position: 'relative'}}>
          <div style={{position: 'absolute', top: 18, left: ribbonX, display: 'flex', whiteSpace: 'nowrap', fontFamily: LV.serif, fontSize: 40, fontStyle: 'italic', color: 'rgba(243,239,232,0.82)'}}>
            {[...RIBBON, ...RIBBON, ...RIBBON].map((n, i) => (
              <span key={i} style={{display: 'flex', alignItems: 'center'}}>
                {n}
                <span style={{display: 'inline-block', width: 8, height: 8, transform: 'rotate(45deg)', background: LV.sand, margin: '0 34px'}} />
              </span>
            ))}
          </div>
        </div>
        <div style={{position: 'absolute', left: 64, right: 64, top: 160, display: 'flex', gap: 80, alignItems: 'center'}}>
          <div style={{width: 720, height: 440, position: 'relative'}}>
            <SceneImg id="showroom" style={{position: 'absolute', inset: 0, borderRadius: 4}} />
            <div style={{position: 'absolute', left: 22, bottom: 20, fontSize: 12.5, letterSpacing: '0.2em', color: 'rgba(243,239,232,0.8)'}}>SHOWROOM · CHAPAS EM EXPOSIÇÃO</div>
          </div>
          <div style={{flex: 1}}>
            <Eyebrow n="01">O showroom</Eyebrow>
            <Display a="Do bloco à bancada," b="com o veio que você escolheu." size={56} style={{marginTop: 22}} />
            <div style={{fontSize: 17.5, lineHeight: 1.7, color: LV.mute, marginTop: 24}}>
              Cada chapa é única. Por isso expomos as peças inteiras: você caminha entre elas, compara tons e marca o trecho exato que vai para o seu projeto.
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 30, color: LV.sandSoft, fontSize: 15.5, fontWeight: 600}}>
              Agendar visita ao showroom <SI name="arrow" size={18} />
            </div>
          </div>
        </div>
      </Reveal>

      {/* ───── PROCESS */}
      <Reveal k={r('services')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.services}}>
        <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
          <div>
            <Eyebrow n="02">Como trabalhamos</Eyebrow>
            <Display a="Quatro etapas," b="um responsável do início ao fim." size={56} style={{marginTop: 22}} />
          </div>
          <div style={{fontSize: 15.5, color: LV.mute, width: 330, lineHeight: 1.6}}>Corte sob medida para bancadas, ilhas, lavabos, escadas, soleiras e painéis.</div>
        </div>
        <div style={{position: 'relative', marginTop: 56, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 31, height: 1, background: `linear-gradient(90deg, ${LV.sand}, rgba(201,166,107,0.15))`}} />
          {STEPS.map(([n, a, b], i) => (
            <div key={n} style={{paddingRight: 36, position: 'relative'}}>
              <div style={{width: 62, height: 62, borderRadius: 62, background: i === 0 ? LV.sand : LV.bg, boxShadow: `inset 0 0 0 1px ${LV.sand}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LV.serif, fontSize: 26, fontStyle: 'italic', color: i === 0 ? '#16130E' : LV.sandSoft}}>{n}</div>
              <div style={{fontFamily: LV.serif, fontSize: 32, marginTop: 28}}>{a}</div>
              <div style={{fontSize: 15.5, color: LV.mute, marginTop: 10, lineHeight: 1.6}}>{b}</div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ───── MATERIALS (asymmetric) */}
      <Reveal k={r('featured')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.featured}}>
        <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
          <div>
            <Eyebrow n="03">Materiais</Eyebrow>
            <Display a="Os mais procurados" b="nesta estação." size={56} style={{marginTop: 22}} />
          </div>
          <div style={{display: 'flex', gap: 10}}>
            {['Todos', 'Mármores', 'Quartzitos', 'Granitos', 'Porcelanatos'].map((c, i) => (
              <div key={c} style={{padding: '10px 18px', borderRadius: 999, fontSize: 14, fontWeight: 500, background: i === 0 ? LV.text : 'transparent', color: i === 0 ? LV.bg : LV.mute, boxShadow: i === 0 ? undefined : `inset 0 0 0 1px ${LV.line}`}}>{c}</div>
            ))}
          </div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1.25fr 1fr 1fr', gridTemplateRows: '300px 300px', gap: 18, marginTop: 44}}>
          <MatCard id="calacatta-oro" big style={{gridRow: 'span 2'}} />
          {feat.map((id) => (
            <MatCard key={id} id={id} />
          ))}
        </div>
      </Reveal>

      {/* ───── PROJECTS */}
      <Reveal k={r('gallery')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.gallery}}>
        <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
          <div>
            <Eyebrow n="04">Projetos</Eyebrow>
            <Display a="Ambientes" b="que começam pela pedra." size={56} style={{marginTop: 22}} />
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, color: LV.sandSoft, fontSize: 15.5, fontWeight: 600}}>
            Ver todos os projetos <SI name="arrow" size={18} />
          </div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1.1fr 1fr 0.8fr', gridTemplateRows: '230px 230px', gap: 18, marginTop: 44}}>
          {PROJECTS.map((p, i) => (
            <SceneImg key={p.id} id={p.id} style={{borderRadius: 4, ...(i === 0 ? {gridRow: 'span 2'} : i === 3 ? {gridColumn: 'span 2'} : {})}} pos={i === 3 ? '50% 40%' : '50% 50%'}>
              <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 55%, rgba(14,13,11,0.85))'}} />
              <div style={{position: 'absolute', left: 22, bottom: 18}}>
                <div style={{fontFamily: LV.serif, fontSize: 28}}>{p.title}</div>
                <div style={{fontSize: 13, color: LV.sandSoft, marginTop: 2, letterSpacing: '0.04em'}}>{p.mat}</div>
              </div>
            </SceneImg>
          ))}
        </div>
      </Reveal>

      {/* ───── VISIT */}
      <Reveal k={r('info')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.info}}>
        <Eyebrow n="05">Visite</Eyebrow>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1.25fr 1fr', gap: 24, marginTop: 30}}>
          <div style={{padding: 32, borderRadius: 4, background: LV.panel, boxShadow: `inset 0 0 0 1px ${LV.line}`}}>
            <div style={{fontFamily: LV.serif, fontSize: 34}}>Horários</div>
            {[
              ['Segunda a sexta', '8h – 18h'],
              ['Sábado', '8h – 12h'],
              ['Domingo', 'Fechado'],
            ].map(([a, b], i) => (
              <div key={a} style={{display: 'flex', justifyContent: 'space-between', padding: '16px 0', borderBottom: i < 2 ? `1px solid ${LV.line}` : undefined, fontSize: 16}}>
                <span style={{color: LV.mute}}>{a}</span>
                <span style={{color: i === 2 ? LV.dim : LV.text, fontWeight: 600}}>{b}</span>
              </div>
            ))}
            <div style={{marginTop: 22, padding: '14px 16px', borderRadius: 4, background: 'rgba(201,166,107,0.1)', fontSize: 14.5, color: LV.sandSoft, lineHeight: 1.5}}>Catálogo online disponível 24h, todos os dias.</div>
          </div>
          <MapCard h={392} />
          <div style={{padding: 32, borderRadius: 4, background: LV.panel, boxShadow: `inset 0 0 0 1px ${LV.line}`}}>
            <div style={{fontFamily: LV.serif, fontSize: 34}}>Atendimento</div>
            {(
              [
                ['truck', 'Florianópolis, Grande Florianópolis e litoral'],
                ['phone', 'WhatsApp comercial'],
                ['doc', 'Orçamento por lista de materiais'],
              ] as Array<[SiteIcon, string]>
            ).map(([ic, a]) => (
              <div key={a} style={{display: 'flex', gap: 14, alignItems: 'center', marginTop: 22, fontSize: 15.5, color: LV.mute}}>
                <SI name={ic} size={22} color={LV.sand} />
                {a}
              </div>
            ))}
            <div style={{marginTop: 30}}>
              <Btn size={15} kind="wa" style={{width: '100%'}}>
                <WaGlyph size={18} /> Conversar agora
              </Btn>
            </div>
          </div>
        </div>
      </Reveal>

      {/* ───── CTA */}
      <Reveal k={r('cta')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.cta, height: 360, overflow: 'hidden', borderRadius: 4}}>
        <Photo id="calacatta-oro" wide style={{position: 'absolute', inset: 0}} sheen={0.2} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(14,13,11,0.94), rgba(14,13,11,0.4))'}} />
        <div style={{position: 'absolute', left: 60, top: 70}}>
          <Display a="Monte sua lista" b="e receba o orçamento." size={66} />
          <div style={{display: 'flex', gap: 16, marginTop: 34}}>
            <Btn size={16}>Solicitar orçamento</Btn>
            <Btn size={16} kind="wa">
              <WaGlyph size={18} /> WhatsApp
            </Btn>
          </div>
        </div>
      </Reveal>
    </div>
  );
};

const MatCard: React.FC<{id: string; big?: boolean; style?: React.CSSProperties}> = ({id, big, style}) => {
  const p = P(id);
  return (
    <Photo id={id} wide={big} style={{borderRadius: 4, ...style}} sheen={0.35}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(14,13,11,0) 45%, rgba(14,13,11,0.88))'}} />
      <div style={{position: 'absolute', left: 22, top: 20, padding: '6px 12px', borderRadius: 999, background: 'rgba(14,13,11,0.6)', fontSize: 11.5, letterSpacing: '0.2em', color: LV.sandSoft, fontWeight: 600}}>{p.cat.toUpperCase()}</div>
      <div style={{position: 'absolute', left: 22, right: 22, bottom: 20, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
        <div>
          <div style={{fontFamily: LV.serif, fontSize: big ? 50 : 32, lineHeight: 1}}>{p.name}</div>
          <div style={{fontSize: 13.5, color: 'rgba(243,239,232,0.72)', marginTop: 8}}>
            {p.finish} · {p.size} · {p.origin}
          </div>
        </div>
        <div style={{display: 'flex', gap: 6}}>
          {p.swatch.map((c) => (
            <div key={c} style={{width: 16, height: 16, borderRadius: 16, background: c, boxShadow: '0 0 0 1px rgba(255,255,255,0.3)'}} />
          ))}
        </div>
      </div>
    </Photo>
  );
};

/** Stylised map (vector streets, river, pin) — no third-party map tiles. */
export const MapCard: React.FC<{h: number; w?: number | string; pin?: number}> = ({h, w = '100%', pin = 1}) => (
  <div style={{width: w, height: h, borderRadius: 20, overflow: 'hidden', position: 'relative', background: '#1a1916', boxShadow: `inset 0 0 0 1px ${LV.line}`}}>
    <svg width="100%" height="100%" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" style={{position: 'absolute', inset: 0}}>
      <path d="M-20 210 C 120 170, 200 250, 330 200 S 520 120, 640 160" stroke="#26343a" strokeWidth="34" fill="none" />
      {[40, 110, 180, 250].map((y) => (
        <path key={y} d={`M-10 ${y} L 610 ${y - 30}`} stroke="#2a2824" strokeWidth="9" />
      ))}
      {[60, 170, 290, 410, 520].map((x) => (
        <path key={x} d={`M${x} -10 L ${x + 40} 310`} stroke="#2a2824" strokeWidth="9" />
      ))}
      <path d="M-10 140 L 610 90" stroke="#3a352c" strokeWidth="16" />
      <path d="M300 -10 L 330 310" stroke="#3a352c" strokeWidth="14" />
    </svg>
    <div style={{position: 'absolute', left: '52%', top: '40%', transform: `translate(-50%,-100%) scale(${pin})`, transformOrigin: '50% 100%'}}>
      <div style={{width: 44, height: 44, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: LV.sand, boxShadow: '0 10px 30px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 14, height: 14, borderRadius: 14, background: LV.bg}} />
      </div>
    </div>
    <div style={{position: 'absolute', left: 18, bottom: 16, padding: '10px 14px', borderRadius: 12, background: 'rgba(14,13,11,0.85)', fontSize: 14, color: LV.text}}>
      <b>Showroom · Marmoraria Florianópolis</b>
      <div style={{color: LV.mute, fontSize: 12.5, marginTop: 2}}>Av. das Palmeiras, 1480</div>
    </div>
  </div>
);

export const ALL_IDS = PRODUCTS.map((p) => p.id);
