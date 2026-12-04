import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {StatusBar} from '../../interfaces/PhoneScreens';
import {COLORS} from '../../config/theme';
import {Title, keyline} from '../../typography/Title';
import {EASE} from '../../utils/easing';
import {clamp, lerp} from '../../utils/math';
import {prog} from '../../utils/time';
import {b2, s2, sceneEnd2} from '../time';
import {CLIENT, P} from '../data';
import {LV, ClientLogo, Photo, SI, WaGlyph} from '../kit/atoms';
import {CatalogView, FILTER_GROUPS, catalogGeo, idsFor} from '../kit/Catalog';
import {COMPANY_SECTIONS, CompanyHeader, CompanyPage, type CompanyKey} from '../kit/Company';
import {ProductPage, SPEC_ROWS} from '../kit/ProductPage';

/**
 * 10 IMAGENS — a gallery; one photo opens to full frame, macro travel over the veins.
 * 11 CATEGORIAS — the photo lands as a card in the catalogue; categories switch
 *    with layout animation; a filter sheet (Cor, Material, Acabamento, Aplicação).
 * 12 ESPECIFICAÇÕES — a card opens into its page; the camera reads the spec table.
 * 13 INFORMAÇÕES — the company page: história, serviços, diferenciais, horários,
 *    localização, área de atendimento, FAQ, contato.
 * 14 TUDO EM UM ÚNICO LUGAR — the pieces fly in and assemble one interface,
 *    which becomes a phone.
 */
const IM = b2('e_imagens');
const CAT = b2('e_categorias');
const CATSEL = b2('e_catSelect');
const FILTER = b2('e_filter');
const SPECS = b2('e_specs'); // (card opens just before this beat: PICK)
void SPECS;
const INFO = b2('e_info');
const TUDO = b2('e_tudo');
const BUILT = b2('e_built');
const END = sceneEnd2('s14-unico-lugar');

// on-screen "phone screen" (no device until the end): 386×864 UI at scale S
const S = 1.55;
const SW = 386 * S;
const SH = 864 * S;
const SX = (1080 - SW) / 2;
const SY = 480;
const TOP = 44; // status bar inset inside the UI

// gallery mosaic (full frame)
const COLS = [
  ['nero-marquina', 'travertino-romano', 'verde-alpi', 'metro-salvia'],
  ['taj-mahal', 'calacatta-oro', 'hexagono-terracota', 'branco-itaunas'],
  ['azul-macaubas', 'terrazzo-bianco', 'preto-sao-gabriel', 'cimento-urbano'],
];
const HEIGHTS = [
  [420, 360, 480, 400],
  [300, 520, 380, 420],
  [460, 340, 420, 380],
];
const GAP = 12;
const CW = (1080 - GAP * 4) / 3;
const cellRect = (c: number, r: number, drift: number) => {
  const y0 = HEIGHTS[c].slice(0, r).reduce((a, b) => a + b + GAP, 0);
  return {x: GAP + c * (CW + GAP), y: GAP + y0 - drift + (c === 1 ? -60 : 0) + 120, w: CW, h: HEIGHTS[c][r]};
};

const FILTERS_ON = ['Claro', 'Polido', 'Bancadas'];

const FilterSheet: React.FC<{f: number; k: number}> = ({f, k}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 560, transform: `translateY(${(1 - k) * 600}px)`, background: '#1a1814', borderRadius: '26px 26px 0 0', boxShadow: '0 -30px 60px rgba(0,0,0,0.5)', padding: '14px 20px', fontFamily: LV.sans, color: LV.text}}>
    <div style={{width: 44, height: 5, borderRadius: 5, background: 'rgba(255,255,255,0.25)', margin: '0 auto 14px'}} />
    <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 19, fontWeight: 600}}>
      <SI name="filter" size={20} color={LV.sand} /> Filtros
    </div>
    {FILTER_GROUPS.map((g) => (
      <div key={g.name} style={{marginTop: 18}}>
        <div style={{fontSize: 12, letterSpacing: '0.24em', color: LV.mute, fontWeight: 700, textTransform: 'uppercase'}}>{g.name}</div>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10}}>
          {g.opts.map((o) => {
            const idx = FILTERS_ON.indexOf(o);
            const at = FILTER + 24 + idx * 12;
            const act = idx >= 0 ? prog(f, at, at + 8) : 0;
            const press = idx >= 0 ? Math.sin(clamp((f - at + 4) / 10) * Math.PI) : 0;
            return (
              <div key={o} style={{padding: '8px 14px', borderRadius: 99, fontSize: 14.5, fontWeight: 600, background: `rgba(201,166,107,${act})`, color: act > 0.5 ? LV.bg : LV.text, boxShadow: act > 0.5 ? undefined : `inset 0 0 0 1px ${LV.line}`, transform: `scale(${1 - press * 0.06})`}}>
                {o}
              </div>
            );
          })}
        </div>
      </div>
    ))}
    <div style={{position: 'absolute', left: 20, right: 20, bottom: 26, height: 52, borderRadius: 14, background: LV.sand, color: LV.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16}}>Ver {idsFor(0, FILTERS_ON).length} materiais</div>
  </div>
);

/** The "one place" interface (mobile home) — each block is a piece that flies in. */
type PieceProps = {k: number; dx: number; dy: number; r: number; style: React.CSSProperties; children: React.ReactNode};
const Piece: React.FC<PieceProps> = ({k, dx, dy, r, style, children}) => {
  const e = EASE.inOut(k);
  return (
    <div style={{position: 'absolute', ...style, transform: `translate(${(1 - e) * dx}px, ${(1 - e) * dy}px) rotate(${(1 - e) * r}deg) scale(${1 + (1 - e) * 0.18})`, opacity: clamp(k * 3), boxShadow: `0 ${30 * (1 - e)}px ${60 * (1 - e)}px rgba(0,0,0,${0.5 * (1 - e)})`}}>
      {children}
    </div>
  );
};

const Hub: React.FC<{f: number}> = ({f}) => {
  const pk = (i: number) => prog(f, TUDO + 10 + i * 14, TUDO + 70 + i * 14);
  const panel: React.CSSProperties = {borderRadius: 14, background: LV.panel, boxShadow: `inset 0 0 0 1px ${LV.line}`};
  return (
    <>
      <Piece k={pk(0)} dx={-260} dy={-380} r={-9} style={{left: 16, right: 16, top: 104, height: 214, borderRadius: 16, overflow: 'hidden'}}>
        <Photo id="calacatta-oro" wide style={{position: 'absolute', inset: 0}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(14,13,11,0.9), rgba(14,13,11,0.15))'}} />
        <div style={{position: 'absolute', left: 16, top: 26, fontFamily: LV.serif, fontSize: 30, lineHeight: 1.02, color: LV.text}}>
          A pedra certa
          <br />
          para cada projeto.
        </div>
        <div style={{position: 'absolute', left: 16, bottom: 16, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: LV.text, padding: '7px 11px', borderRadius: 99, background: 'rgba(14,13,11,0.65)'}}>
          <SI name="image" size={14} color={LV.sand} /> Galeria · 48 fotos
        </div>
      </Piece>
      <Piece k={pk(1)} dx={320} dy={-260} r={7} style={{left: 16, right: 0, top: 332, height: 36, display: 'flex', gap: 8}}>
        {['Mármore', 'Granito', 'Quartzito', 'Porcelanato'].map((c, i) => (
          <div key={c} style={{padding: '0 14px', height: 34, display: 'flex', alignItems: 'center', borderRadius: 99, fontSize: 13.5, fontWeight: 600, background: i === 0 ? LV.sand : 'transparent', color: i === 0 ? LV.bg : LV.mute, boxShadow: i === 0 ? undefined : `inset 0 0 0 1px ${LV.line}`}}>
            {c}
          </div>
        ))}
      </Piece>
      {['taj-mahal', 'nero-marquina'].map((id, i) => (
        <Piece key={id} k={pk(2 + i)} dx={i ? 380 : -380} dy={60} r={i ? 10 : -10} style={{left: 16 + i * 183, top: 384, width: 171, height: 196, ...panel, overflow: 'hidden'}}>
          <Photo id={id} style={{height: 128}} />
          <div style={{padding: '9px 11px'}}>
            <div style={{fontFamily: LV.serif, fontSize: 20, color: LV.text}}>{P(id).name}</div>
            <div style={{fontSize: 11.5, color: LV.mute, marginTop: 3}}>
              {P(id).cat} · {P(id).finish}
            </div>
          </div>
        </Piece>
      ))}
      <Piece k={pk(4)} dx={-340} dy={260} r={-6} style={{left: 16, right: 16, top: 594, ...panel, padding: '4px 14px'}}>
        {SPEC_ROWS('taj-mahal')
          .slice(1, 3)
          .map(([ic, a, b], i) => (
            <div key={a} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderTop: i ? `1px solid ${LV.line}` : undefined, fontSize: 13.5}}>
              <SI name={ic} size={16} color={LV.sand} />
              <span style={{color: LV.mute}}>{a}</span>
              <div style={{flex: 1}} />
              <b style={{fontWeight: 600, color: LV.text}}>{b}</b>
            </div>
          ))}
      </Piece>
      <Piece k={pk(5)} dx={340} dy={300} r={8} style={{left: 16, right: 16, top: 698, ...panel, padding: '11px 14px', display: 'flex', flexDirection: 'column', gap: 7, fontSize: 13, color: LV.text}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <SI name="clock" size={15} color={LV.sand} /> Seg a Sex · 8h às 18h
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <SI name="pin" size={15} color={LV.sand} /> {CLIENT.city.replace('Showroom · ', '')}
        </div>
      </Piece>
      <Piece k={pk(6)} dx={0} dy={420} r={0} style={{left: 16, right: 16, top: 790, height: 50, borderRadius: 14, background: '#1FAF57', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, fontSize: 15.5, fontWeight: 700, color: '#fff'}}>
        <WaGlyph size={19} /> Falar pelo WhatsApp
      </Piece>
    </>
  );
};

export const E_Catalog: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  // ── 10 IMAGENS: mosaic → full frame → macro
  const drift = (f - IM) * 0.9;
  const EXP = IM + 30;
  const expand = prog(f, EXP, EXP + 46, EASE.inOut);
  const macro = prog(f, EXP + 40, CAT - 6, EASE.inOut);
  const src = cellRect(1, 1, drift);
  const shrink = prog(f, CAT - 8, CAT + 46, EASE.inOut);
  // card slot 0 of the mobile catalogue (photo area), in frame px
  const g = catalogGeo('mobile', 386);
  const card = {x: SX + g.left * S, y: SY + (g.top + TOP) * S, w: g.cw * S, h: (g.ch - 96 * 0.74) * S};
  const full = {x: 0, y: 0, w: 1080, h: 1920};
  const lerpR = (a: typeof full, b: typeof full, t: number) => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t)});
  const photoR = shrink > 0 ? lerpR(full, card, shrink) : lerpR(src, full, expand);
  const zoom = lerp(1, 1.9, macro) * (1 - shrink) + shrink;
  const heroOn = f < CAT + 50;
  const mosaicOn = expand < 1;

  // ── screen visibility & content phases
  const screenK = prog(f, CAT + 20, CAT + 44, EASE.out);
  const sel = prog(f, CATSEL, CATSEL + 40, EASE.linear);
  const sheet = prog(f, FILTER - 6, FILTER + 18, EASE.out) * (1 - prog(f, FILTER + 62, FILTER + 82, EASE.inOut));
  const filt = prog(f, FILTER + 66, FILTER + 106, EASE.linear);
  const PICK = FILTER + 108;
  const pick = prog(f, PICK, PICK + 14);
  // zoom-blur transition: the camera pushes into the picked card, the catalogue
  // defocuses until it vanishes, then the product page resolves out of the blur
  const dive = prog(f, PICK + 12, PICK + 46, EASE.in);
  const catGone = prog(f, PICK + 30, PICK + 46, EASE.in);
  const open = prog(f, PICK + 40, PICK + 66, EASE.out);
  const fIds = idsFor(0, FILTERS_ON);
  const pi = Math.max(0, fIds.indexOf('taj-mahal'));
  const diveX = g.left + (pi % g.cols) * (g.cw + g.gap) + g.cw / 2;
  const diveY = g.top + TOP + Math.floor(pi / g.cols) * (g.ch + g.gap) + g.ch * 0.4;
  const specZoom = prog(f, PICK + 70, PICK + 120, EASE.inOut) * (1 - prog(f, INFO - 30, INFO + 6, EASE.inOut));
  const specHi = Math.floor(clamp((f - (PICK + 110)) / 26, 0, 4.99));
  const toInfo = prog(f, INFO - 10, INFO + 26, EASE.inOut);
  const infoScroll = prog(f, INFO + 30, TUDO - 20, EASE.inOut);
  const infoKeys: CompanyKey[] = ['historia', 'servicos', 'diferenciais', 'horarios', 'localizacao', 'area', 'faq', 'contato'];
  const infoY = lerp(0, COMPANY_SECTIONS.contato - 620, infoScroll);
  const infoHi = infoKeys.reduce((acc, k) => (COMPANY_SECTIONS[k] - infoY < 420 ? k : acc), 'historia' as CompanyKey);
  const toHub = prog(f, TUDO - 8, TUDO + 20, EASE.inOut);
  const device = prog(f, BUILT, BUILT + 40, EASE.inOut);
  const hubBg = prog(f, TUDO + 80, TUDO + 130);

  // zoom of the whole screen toward the spec table (rows ≈ y 540..800 of the page)
  const zS = lerp(1, 1.62, specZoom);
  const zY = lerp(0, -(TOP + 640 - 432) * S * 0.62, specZoom);
  const screenScale = zS * lerp(1, 0.94, device);

  // catalogue states
  const from0 = {ids: idsFor(0), cat: 0};
  const marm = {ids: idsFor(1), cat: 1};
  const filtered = {ids: idsFor(0, FILTERS_ON), cat: 0, filters: FILTERS_ON};
  const catalog =
    f < FILTER + 60 ? (
      <CatalogView mode="mobile" W={386} H={864} topInset={TOP} from={from0} to={marm} k={sel} />
    ) : (
      <CatalogView mode="mobile" W={386} H={864} topInset={TOP} from={marm} to={filtered} k={filt} selected="taj-mahal" selectK={pick} press={pick} />
    );
  const pageOn = open > 0;
  return (
    <AbsoluteFill style={{background: '#08090b'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 55% at 50% 58%, rgba(201,166,107,0.09), transparent 70%)'}} />
      {/* 10 — gallery mosaic */}
      {mosaicOn && f < CAT ? (
        <AbsoluteFill style={{opacity: 1 - expand * 0.9}}>
          {COLS.map((col, c) =>
            col.map((id, r) => {
              if (c === 1 && r === 1) return null;
              const R = cellRect(c, r, drift);
              const k = prog(f, IM + (c + r) * 3, IM + 24 + (c + r) * 3, EASE.out);
              return <Photo key={id} id={id} style={{position: 'absolute', left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: 14, opacity: k, transform: `scale(${0.96 + 0.04 * k})`}} sheen={0.35} />;
            }),
          )}
        </AbsoluteFill>
      ) : null}
      {/* the screen */}
      {screenK > 0 && f < END + 30 ? (
        <div
          style={{
            position: 'absolute',
            left: SX,
            top: SY,
            width: SW,
            height: SH,
            transform: `translateY(${zY}px) scale(${screenScale})`,
            transformOrigin: '50% 40%',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 44,
              overflow: 'hidden',
              opacity: screenK,
              background: LV.bg,
              boxShadow: `0 60px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08), 0 0 0 ${16 * device}px #1d1e21, 0 0 0 ${17.5 * device}px #5a5c61`,
            }}
          >
            <div style={{width: 386, height: 864, transform: `scale(${S})`, transformOrigin: '0 0', position: 'relative'}}>
              {/* catalogue → product page → company page → hub */}
              {catGone < 1 && toInfo < 1 ? (
                <div style={{position: 'absolute', inset: 0, transformOrigin: `${diveX}px ${diveY}px`, transform: `scale(${1 + dive * 2.6})`, filter: dive > 0 ? `blur(${dive * 22}px)` : undefined, opacity: 1 - catGone}}>
                  {catalog}
                </div>
              ) : null}
              {pageOn && toHub < 1 ? (
                <div style={{position: 'absolute', inset: 0, opacity: open, filter: open < 1 ? `blur(${(1 - open) * 14}px)` : undefined, transform: `translateX(${-toInfo * 386}px) scale(${lerp(1.06, 1, open)})`}}>
                  <ProductPage id="taj-mahal" H={864} topInset={TOP} reveal={prog(f, PICK + 26, PICK + 80, EASE.linear)} gallery={0} hi={specHi} hiK={prog(f, PICK + 110, PICK + 124)} />
                </div>
              ) : null}
              {toInfo > 0 && toHub < 1 ? (
                <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - toInfo) * 386}px)`, background: LV.bg, overflow: 'hidden'}}>
                  <div style={{position: 'absolute', left: 0, top: -infoY}}>
                    <CompanyPage hi={infoHi} hiK={prog(f, INFO + 30, INFO + 50)} />
                  </div>
                  <CompanyHeader />
                </div>
              ) : null}
              {toHub > 0 ? (
                <div style={{position: 'absolute', inset: 0, opacity: toHub}}>
                  <div style={{position: 'absolute', inset: 0, background: LV.bg, opacity: hubBg}} />
                  <div style={{position: 'absolute', left: 18, right: 18, top: 56, display: 'flex', alignItems: 'center', opacity: hubBg}}>
                    <ClientLogo size={15} />
                    <div style={{flex: 1}} />
                    <SI name="menu" size={20} color={LV.text} />
                  </div>
                </div>
              ) : null}
              <div style={{position: 'absolute', left: 0, right: 0, top: 0}}>
                <StatusBar time="23:18" />
              </div>
            </div>
          </div>
          {/* hub pieces fly in from outside the screen (not clipped) */}
          {toHub > 0 ? (
            <div style={{position: 'absolute', left: 0, top: 0, width: 386, height: 864, transform: `scale(${S})`, transformOrigin: '0 0'}}>
              <Hub f={f} />
            </div>
          ) : null}
        </div>
      ) : null}
      {/* 10/11 — the hero photo: cell → full frame → macro → card */}
      {heroOn && f >= IM ? (
        <Photo
          id="calacatta-oro-macro"
          zoom={zoom}
          panX={lerp(0, -9, macro) * (1 - shrink)}
          panY={lerp(0, 7, macro) * (1 - shrink)}
          sheen={0.25}
          style={{position: 'absolute', left: photoR.x, top: photoR.y, width: photoR.w, height: photoR.h, borderRadius: lerp(14, 0, expand) + shrink * 10, opacity: 1 - prog(f, CAT + 34, CAT + 50)}}
        />
      ) : null}
      {/* filter sheet over the screen */}
      {sheet > 0 ? (
        <div style={{position: 'absolute', left: SX, top: SY, width: SW, height: SH, borderRadius: 44, overflow: 'hidden'}}>
          <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.5 * sheet})`}} />
          <div style={{width: 386, height: 864, transform: `scale(${S})`, transformOrigin: '0 0', position: 'relative'}}>
            <FilterSheet f={f} k={sheet} />
          </div>
        </div>
      ) : null}
      <Title f={f} at={s2(53.8)} out={s2(56.5)} lines={[keyline('IMAGENS.', 112)]} />
      <Title f={f} at={s2(57.2)} out={s2(60.2)} lines={[keyline('CATEGORIAS.', 104)]} />
      <Title f={f} at={s2(60.8)} out={s2(63.8)} lines={[keyline('ESPECIFICAÇÕES.', 92)]} />
      <Title f={f} at={s2(64.4)} out={s2(67.4)} lines={[keyline('INFORMAÇÕES.', 100)]} />
      <Title f={f} at={s2(68.0)} out={s2(72.0)} lines={[keyline('TUDO EM UM', 96), keyline('ÚNICO LUGAR.', 96, COLORS.accentSoft)]} />
    </AbsoluteFill>
  );
};
