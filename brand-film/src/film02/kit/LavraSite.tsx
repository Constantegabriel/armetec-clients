import React from 'react';
import {CLIENT, P, PRODUCTS} from '../data';
import {Btn, LV, LavraLogo, Photo, SI, WaGlyph, type SiteIcon} from './atoms';

/**
 * The conceptual client website (desktop, 1440 px wide). Every section is real
 * layout — hero, about, services, differentials, featured products, gallery,
 * company info (hours, location, service area, FAQ) and quote CTA — so the
 * camera can travel through it like a real scroll. `reveal` (0..1 per section)
 * lets scenes build the page piece by piece.
 */
export const SITE_W = 1440;
export const SECTIONS = {nav: 0, hero: 0, about: 820, services: 1420, featured: 2040, gallery: 2860, info: 3520, cta: 4300, end: 4760} as const;
export type SectionKey = keyof typeof SECTIONS;

const H2: React.FC<{eyebrow: string; title: string; align?: 'left' | 'center'}> = ({eyebrow, title, align = 'left'}) => (
  <div style={{textAlign: align}}>
    <div style={{fontSize: 13, letterSpacing: '0.32em', color: LV.sand, fontWeight: 600, textTransform: 'uppercase'}}>{eyebrow}</div>
    <div style={{fontFamily: LV.serif, fontSize: 58, lineHeight: 1.04, color: LV.text, marginTop: 14, fontWeight: 500, letterSpacing: '-0.01em'}}>{title}</div>
  </div>
);

export const SiteNav: React.FC<{active?: number; solid?: number}> = ({active = -1, solid = 0}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 84, display: 'flex', alignItems: 'center', padding: '0 64px', gap: 40, zIndex: 20, background: `rgba(14,13,11,${0.85 * solid})`, borderBottom: `1px solid rgba(243,239,232,${0.08 * solid})`}}>
    <LavraLogo size={20} />
    <div style={{flex: 1}} />
    {['Catálogo', 'Ambientes', 'Serviços', 'A empresa', 'Contato'].map((l, i) => (
      <div key={l} style={{fontSize: 15, color: i === active ? LV.text : LV.mute, fontWeight: 500, position: 'relative'}}>
        {l}
        {i === active ? <div style={{position: 'absolute', left: 0, right: 0, bottom: -10, height: 2, background: LV.sand}} /> : null}
      </div>
    ))}
    <Btn size={14}>Solicitar orçamento</Btn>
  </div>
);

const Reveal: React.FC<{k?: number; children: React.ReactNode; style?: React.CSSProperties; dy?: number}> = ({k = 1, children, style, dy = 30}) => (
  <div style={{opacity: k, transform: `translateY(${(1 - k) * dy}px)`, ...style}}>{children}</div>
);

export type SiteReveal = Partial<Record<SectionKey, number>>;

export const LavraSite: React.FC<{reveal?: SiteReveal; t?: number; heroZoom?: number}> = ({reveal = {}, t = 0, heroZoom = 1}) => {
  const r = (k: SectionKey) => reveal[k] ?? 1;
  const feat = ['calacatta-oro', 'taj-mahal', 'nero-marquina', 'azul-macaubas'];
  return (
    <div style={{width: SITE_W, height: SECTIONS.end, background: LV.bg, position: 'relative', fontFamily: LV.sans, color: LV.text}}>
      {/* HERO */}
      <div style={{position: 'absolute', left: 0, top: 0, width: SITE_W, height: 820, overflow: 'hidden'}}>
        <Photo id="calacatta-oro" wide zoom={1.08 * heroZoom + t * 0.0004} style={{position: 'absolute', inset: 0, opacity: r('hero')}} sheen={0.2} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(14,13,11,0.96) 0%, rgba(14,13,11,0.82) 38%, rgba(14,13,11,0.15) 72%, rgba(14,13,11,0.35) 100%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 220, background: `linear-gradient(180deg, transparent, ${LV.bg})`}} />
        <Reveal k={r('hero')} style={{position: 'absolute', left: 64, top: 230, width: 680}}>
          <div style={{fontSize: 13, letterSpacing: '0.34em', color: LV.sand, fontWeight: 600}}>PEDRAS NATURAIS · REVESTIMENTOS</div>
          <div style={{fontFamily: LV.serif, fontSize: 92, lineHeight: 0.98, fontWeight: 500, marginTop: 22, letterSpacing: '-0.015em'}}>
            A pedra certa
            <br />
            para cada projeto.
          </div>
          <div style={{fontSize: 20, lineHeight: 1.55, color: LV.mute, marginTop: 26, width: 520}}>Mármores, granitos, quartzitos e porcelanatos selecionados, com corte e acabamento sob medida.</div>
          <div style={{display: 'flex', gap: 16, marginTop: 38}}>
            <Btn size={16}>
              Ver catálogo <SI name="arrow" size={18} />
            </Btn>
            <Btn size={16} kind="ghost">
              <WaGlyph size={18} color={LV.text} /> Falar no WhatsApp
            </Btn>
          </div>
        </Reveal>
        <Reveal k={r('hero')} style={{position: 'absolute', right: 64, bottom: 120, display: 'flex', gap: 14}}>
          {['calacatta-oro', 'nero-marquina', 'taj-mahal'].map((id, i) => (
            <div key={id} style={{width: 120, padding: 8, borderRadius: 12, background: 'rgba(14,13,11,0.7)', boxShadow: i === 0 ? `inset 0 0 0 1px ${LV.sand}` : `inset 0 0 0 1px ${LV.line}`}}>
              <Photo id={id} style={{height: 70, borderRadius: 6}} sheen={0.3} />
              <div style={{fontSize: 12, marginTop: 8, color: LV.text}}>{P(id).name}</div>
            </div>
          ))}
        </Reveal>
      </div>
      <SiteNav solid={0} active={0} />

      {/* ABOUT */}
      <Reveal k={r('about')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.about, height: 560, display: 'flex', gap: 64, alignItems: 'center'}}>
        <div style={{flex: 1}}>
          <H2 eyebrow="A empresa" title="Curadoria de pedras, do bloco à bancada." />
          <div style={{fontSize: 18, lineHeight: 1.65, color: LV.mute, marginTop: 24, width: 560}}>
            Showroom com chapas inteiras para você escolher o veio exato do seu projeto. Corte, acabamento e instalação feitos pela nossa equipe.
          </div>
          <div style={{display: 'flex', gap: 48, marginTop: 40}}>
            {[
              ['+120', 'materiais no catálogo'],
              ['5', 'categorias'],
              ['Sob medida', 'corte e acabamento'],
            ].map(([a, b]) => (
              <div key={b}>
                <div style={{fontFamily: LV.serif, fontSize: 44, color: LV.text}}>{a}</div>
                <div style={{fontSize: 14, color: LV.mute, marginTop: 4}}>{b}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{width: 560, height: 460, position: 'relative'}}>
          <Photo id="taj-mahal" wide style={{position: 'absolute', left: 0, top: 0, width: 400, height: 460, borderRadius: 16}} />
          <Photo id="verde-alpi" style={{position: 'absolute', right: 0, bottom: -30, width: 240, height: 300, borderRadius: 16, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}} />
        </div>
      </Reveal>

      {/* SERVICES / DIFFERENTIALS */}
      <Reveal k={r('services')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.services}}>
        <H2 eyebrow="Serviços e diferenciais" title="Do projeto à instalação." />
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginTop: 44}}>
          {(
            [
              ['ruler', 'Corte sob medida', 'Bancadas, ilhas, escadas e painéis.'],
              ['layers', 'Acabamentos', 'Polido, levigado, escovado e flameado.'],
              ['truck', 'Entrega e instalação', 'Equipe própria do corte à montagem.'],
              ['shield', 'Seleção de chapas', 'Você escolhe o veio no showroom.'],
            ] as Array<[SiteIcon, string, string]>
          ).map(([ic, a, b]) => (
            <div key={a} style={{padding: 28, borderRadius: 18, background: LV.panel, boxShadow: `inset 0 0 0 1px ${LV.line}`, height: 210}}>
              <div style={{width: 48, height: 48, borderRadius: 12, background: 'rgba(201,166,107,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <SI name={ic} size={24} color={LV.sand} />
              </div>
              <div style={{fontSize: 21, fontWeight: 600, marginTop: 22}}>{a}</div>
              <div style={{fontSize: 15.5, color: LV.mute, marginTop: 8, lineHeight: 1.5}}>{b}</div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* FEATURED */}
      <Reveal k={r('featured')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.featured}}>
        <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
          <H2 eyebrow="Em destaque" title="Materiais mais procurados" />
          <div style={{display: 'flex', alignItems: 'center', gap: 8, color: LV.sand, fontSize: 16, fontWeight: 600}}>
            Ver catálogo completo <SI name="arrow" size={18} />
          </div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginTop: 40}}>
          {feat.map((id) => (
            <div key={id} style={{borderRadius: 16, overflow: 'hidden', background: LV.panel, boxShadow: `inset 0 0 0 1px ${LV.line}`}}>
              <Photo id={id} style={{height: 330}} />
              <div style={{padding: '20px 22px 24px'}}>
                <div style={{fontSize: 12, letterSpacing: '0.22em', color: LV.sand, fontWeight: 600, textTransform: 'uppercase'}}>{P(id).cat}</div>
                <div style={{fontFamily: LV.serif, fontSize: 30, marginTop: 6}}>{P(id).name}</div>
                <div style={{fontSize: 14, color: LV.mute, marginTop: 6}}>
                  {P(id).finish} · {P(id).size}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* GALLERY */}
      <Reveal k={r('gallery')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.gallery}}>
        <H2 eyebrow="Galeria" title="Ambientes reais, materiais reais." />
        <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gridTemplateRows: '220px 220px', gap: 16, marginTop: 40}}>
          <Photo id="nero-marquina" wide style={{gridRow: 'span 2', borderRadius: 16}} />
          <Photo id="metro-salvia" style={{borderRadius: 16}} />
          <Photo id="travertino-romano" style={{borderRadius: 16}} />
          <Photo id="hexagono-terracota" style={{borderRadius: 16}} />
          <Photo id="terrazzo-bianco" style={{borderRadius: 16}} />
        </div>
      </Reveal>

      {/* INFO */}
      <Reveal k={r('info')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.info, display: 'flex', gap: 24}}>
        <div style={{flex: 1.1, padding: 36, borderRadius: 20, background: LV.panel, boxShadow: `inset 0 0 0 1px ${LV.line}`}}>
          <H2 eyebrow="Visite o showroom" title="Informações" />
          {(
            [
              ['clock', 'Horário de funcionamento', CLIENT.hours],
              ['pin', 'Localização', CLIENT.city],
              ['truck', 'Área de atendimento', 'Capital, região metropolitana e litoral'],
              ['phone', 'Contato', 'WhatsApp · e-mail · formulário de orçamento'],
            ] as Array<[SiteIcon, string, string]>
          ).map(([ic, a, b]) => (
            <div key={a} style={{display: 'flex', gap: 18, alignItems: 'flex-start', marginTop: 26}}>
              <SI name={ic} size={24} color={LV.sand} />
              <div>
                <div style={{fontSize: 17, fontWeight: 600}}>{a}</div>
                <div style={{fontSize: 15.5, color: LV.mute, marginTop: 4}}>{b}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 24}}>
          <MapCard h={300} />
          <div style={{padding: 30, borderRadius: 20, background: LV.panel, boxShadow: `inset 0 0 0 1px ${LV.line}`}}>
            <div style={{fontSize: 13, letterSpacing: '0.3em', color: LV.sand, fontWeight: 600}}>PERGUNTAS FREQUENTES</div>
            {['Vocês fazem corte sob medida?', 'Qual o prazo de instalação?', 'Posso escolher a chapa no showroom?'].map((q, i) => (
              <div key={q} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: i < 2 ? `1px solid ${LV.line}` : undefined, fontSize: 16.5}}>
                {q}
                <SI name="plus" size={18} color={LV.mute} />
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* CTA */}
      <Reveal k={r('cta')} style={{position: 'absolute', left: 64, right: 64, top: SECTIONS.cta, height: 360, borderRadius: 26, overflow: 'hidden'}}>
        <Photo id="taj-mahal" wide style={{position: 'absolute', inset: 0}} sheen={0.2} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(14,13,11,0.94), rgba(14,13,11,0.55))'}} />
        <div style={{position: 'absolute', left: 60, top: 70}}>
          <div style={{fontFamily: LV.serif, fontSize: 64, lineHeight: 1.02}}>
            Monte sua lista e
            <br />
            solicite um orçamento.
          </div>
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
      <b>Lavra · Showroom</b>
      <div style={{color: LV.mute, fontSize: 12.5, marginTop: 2}}>Av. das Palmeiras, 1480</div>
    </div>
  </div>
);

export const ALL_IDS = PRODUCTS.map((p) => p.id);
