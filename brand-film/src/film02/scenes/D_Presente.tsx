import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {camSmooth, type SmoothKey} from '../../animations/camera';
import {CssWorld, Plane} from '../../components/CssWorld';
import {Phone} from '../../interfaces/Devices';
import {COLORS, FONTS} from '../../config/theme';
import {Title, eyebrow, keyline} from '../../typography/Title';
import {EASE} from '../../utils/easing';
import {clamp, lerp} from '../../utils/math';
import {prog} from '../../utils/time';
import {b2, s2, sceneEnd2} from '../time';
import {CLIENT, img} from '../data';
import {BrowserChrome, LV, Photo, SI} from '../kit/atoms';
import {CatalogView, idsFor} from '../kit/Catalog';
import {ClientSite, SECTIONS} from '../kit/ClientSite';
import {SEGMENTS, SegmentHome} from '../kit/Segments';
import {RESULTS} from '../kit/Search';

/**
 * 08 — E SUA EMPRESA PRECISA ESTAR PRESENTE NESSE MOMENTO.
 * Silence. A single search field in the dark, results arrive, one of them
 * glows. Everything recedes and PRESENTE. rises from a mask; its letters fill
 * with stone, and the stone grows into the hero of a website that assembles
 * itself — nav, headline, sections.
 * 09 — A ARMETEC DESENVOLVE SITES PROFISSIONAIS E CATÁLOGOS DIGITAIS...
 * The site in 3D with a cinematic scroll; the catalogue arrives on a phone.
 * Then the window takes its place among six conceptual sites, one per segment.
 */
const SLOW = b2('d_slow');
const SEARCH = b2('d_search');
const PRESENTE = b2('d_presente');
const BUILD = b2('d_build');
const SITE = b2('d_site');
const SCROLL = b2('d_scroll');
const SEGS = b2('d_segments');
const END = sceneEnd2('s09-sites');
const PHONE_IN = s2(47.3);

const QUERY = 'Revestimentos para cozinha';
/** browser at scale 1 = 1440 px; camera frontal distance where it is 1000 px wide */
const FIT = 1800 / (1000 / 1440);
const BOX = {w: 1000, h: 625};
const GRID = {sc: 0.5, dx: 770, dy: 620};

const SearchMoment: React.FC<{f: number}> = ({f}) => {
  const k = prog(f, SLOW + 6, SLOW + 40, EASE.out);
  const typed = prog(f, SEARCH, SEARCH + 40, EASE.linear);
  const n = Math.round(QUERY.length * typed);
  const res = prog(f, SEARCH + 46, SEARCH + 76, EASE.linear);
  const glow = prog(f, PRESENTE - 26, PRESENTE - 6);
  const away = prog(f, PRESENTE - 4, PRESENTE + 30, EASE.inOut);
  if (away >= 1) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', opacity: k * (1 - away), transform: `scale(${1 - away * 0.06})`, filter: away > 0.01 ? `blur(${away * 10}px)` : undefined}}>
      <div style={{position: 'absolute', top: 640, width: 900, fontFamily: FONTS.sans}}>
        <div style={{height: 104, borderRadius: 52, background: '#17181c', boxShadow: `0 30px 80px rgba(0,0,0,0.6), inset 0 0 0 ${typed > 0 ? 2 : 1}px ${typed > 0 ? 'rgba(142,160,255,0.55)' : 'rgba(255,255,255,0.1)'}`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 38px'}}>
          <SI name="search" size={38} color="#9ca0aa" />
          <div style={{fontSize: 38, color: '#ECEDEF', whiteSpace: 'nowrap'}}>
            {n ? QUERY.slice(0, n) : <span style={{color: '#5d616a'}}>Pesquisar</span>}
            {typed < 1 || Math.floor(f / 18) % 2 ? <span style={{display: 'inline-block', width: 3, height: 40, marginLeft: 3, verticalAlign: -6, background: '#8EA0FF'}} /> : null}
          </div>
        </div>
        <div style={{marginTop: 30, display: 'flex', flexDirection: 'column', gap: 16}}>
          {RESULTS.slice(0, 3).map((r, i) => {
            const kk = EASE.out(clamp(res * 3 - i * 0.6));
            const on = i === 0 ? glow : 0;
            return (
              <div key={r.title} style={{display: 'flex', gap: 22, alignItems: 'center', padding: 22, borderRadius: 24, background: on ? 'rgba(201,166,107,0.1)' : '#121317', boxShadow: `inset 0 0 0 ${1 + on}px rgba(${on ? '201,166,107' : '255,255,255'},${on ? 0.4 + 0.5 * on : 0.06})`, opacity: kk * (i === 0 ? 1 : 1 - glow * 0.6), transform: `translateY(${(1 - kk) * 30}px)`}}>
                <Photo id={r.img!} style={{width: 110, height: 110, borderRadius: 16, flexShrink: 0}} sheen={0.3} />
                <div style={{minWidth: 0}}>
                  <div style={{fontSize: 21, color: '#9ca0aa'}}>{r.url}</div>
                  <div style={{fontSize: 28, color: '#A9B8FF', fontWeight: 500, marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{r.title}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** PRESENTE. rising from a mask; fill turns to stone; then a stone box grows into the site hero. */
const PresenteWord: React.FC<{f: number}> = ({f}) => {
  if (f < PRESENTE - 4 || f > SITE + 20) return null;
  const rise = prog(f, PRESENTE, PRESENTE + 44, EASE.out);
  const stone = prog(f, PRESENTE + 60, PRESENTE + 96, EASE.inOut);
  const solid = prog(f, BUILD - 6, BUILD + 22, EASE.inOut);
  const grow = prog(f, BUILD + 14, BUILD + 84, EASE.inOut);
  const wordOut = prog(f, BUILD + 4, BUILD + 26, EASE.inOut);
  const handoff = prog(f, SITE - 24, SITE + 6, EASE.inOut);
  const push = 1 + prog(f, PRESENTE, BUILD + 40, EASE.linear) * 0.05;
  // stone box: from the word's line box to the browser window
  const bw = lerp(980, BOX.w, grow);
  const bh = lerp(176, BOX.h, grow);
  const fill: React.CSSProperties = {
    backgroundImage: `url(${img('calacatta-oro', true)})`,
    backgroundSize: `${BOX.w * 1.15}px auto`,
    backgroundPosition: '50% 50%',
  };
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - handoff}}>
      {/* the stone box (site hero to be) */}
      {solid > 0 ? (
        <div style={{position: 'absolute', width: bw, height: bh, borderRadius: lerp(2, 10, grow), overflow: 'hidden', ...fill, opacity: solid, boxShadow: `0 40px 100px rgba(0,0,0,${0.6 * grow})`}}>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(14,13,11,0.92) 0%, rgba(14,13,11,0.7) 40%, rgba(14,13,11,0.1) 75%)', opacity: prog(f, BUILD + 50, BUILD + 90)}} />
        </div>
      ) : null}
      {/* the word */}
      <div style={{position: 'absolute', transform: `scale(${push}) translateY(${-wordOut * 140}px)`, opacity: 1 - wordOut}}>
        <div style={{overflow: 'hidden', padding: '0 10px'}}>
          <div style={{transform: `translateY(${(1 - rise) * 105}%)`, position: 'relative', fontFamily: FONTS.display, fontWeight: 750, fontSize: 176, letterSpacing: '-0.035em', lineHeight: 1.1, whiteSpace: 'nowrap', filter: `blur(${(1 - rise) * 3}px)`}}>
            <span style={{color: COLORS.white, opacity: 1 - stone}}>PRESENTE.</span>
            <span style={{position: 'absolute', left: 0, top: 0, color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text', ...fill, backgroundSize: '1100px auto', opacity: stone}}>PRESENTE.</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const D_Presente: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() + from;
  // 3D world: client window at origin; segment windows on a 2×3 grid
  const slot = (i: number): [number, number] => [((i % 2) - 0.5) * GRID.dx, (Math.floor(i / 2) - 1) * GRID.dy + 150];
  const toGrid = prog(f, SEGS, SEGS + 70, EASE.inOut);
  const keys: SmoothKey[] = [
    {f: SITE - 30, pos: [0, 0, FIT], target: [0, 0, 0], lens: 40, aperture: 0.3},
    {f: SITE, pos: [0, 0, FIT], target: [0, 0, 0], lens: 40, aperture: 0.3},
    {f: SCROLL + 30, pos: [-620, -460, 1700], target: [40, -150, 0], lens: 40, aperture: 0.6},
    {f: PHONE_IN + 20, pos: [-420, -380, 1750], target: [120, -90, 60], lens: 40, aperture: 0.6},
    {f: SEGS, pos: [-200, -260, 1900], target: [60, -60, 0], lens: 40, aperture: 0.5},
    {f: SEGS + 80, pos: [0, 0, 2900], target: [0, 0, 0], lens: 40, aperture: 0.3},
    {f: END, pos: [40, 30, 2750], target: [0, 0, 0], lens: 40, aperture: 0.3},
  ];
  const cam = camSmooth(f, keys, 0.8);
  const worldOn = prog(f, SITE - 30, SITE - 6, EASE.inOut);
  const scroll = prog(f, SCROLL - 20, SEGS - 10, EASE.inOut) * (SECTIONS.info - 300) * (1 - prog(f, SEGS, SEGS + 60, EASE.inOut));
  // client window: 3D tilt during the scroll, then flat into its grid slot
  const tilt = prog(f, SITE + 10, SCROLL + 40, EASE.inOut) * (1 - toGrid);
  const [gx, gy] = slot(0);
  const phoneK = prog(f, PHONE_IN, PHONE_IN + 50, EASE.out) * (1 - prog(f, SEGS, SEGS + 40, EASE.inOut));
  const reveal = (a: number) => prog(f, SITE + a, SITE + a + 30);
  return (
    <AbsoluteFill style={{background: '#08090b'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 55% at 50% 55%, rgba(201,166,107,0.08), transparent 70%)', opacity: worldOn}} />
      <SearchMoment f={f} />
      <PresenteWord f={f} />
      {worldOn > 0 ? (
        <AbsoluteFill style={{opacity: worldOn}}>
          <CssWorld cam={cam}>
            <Plane x={lerp(0, gx, toGrid)} y={lerp(0, gy, toGrid)} z={0} ry={tilt * 16} rx={tilt * -6} w={1440} h={900} scale={lerp(1, GRID.sc, toGrid)} sharp>
              <div style={{borderRadius: 14, overflow: 'hidden', boxShadow: '0 60px 140px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)'}}>
                <BrowserChrome w={1440} h={900} url={CLIENT.domain}>
                  <div style={{transform: `translateY(${-scroll}px)`}}>
                    <ClientSite t={f - SITE} reveal={{hero: prog(f, SITE - 20, SITE + 24), about: reveal(40), services: reveal(90), featured: reveal(140), gallery: reveal(190), info: reveal(240), cta: reveal(280)}} />
                  </div>
                </BrowserChrome>
              </div>
            </Plane>
            {/* the catalogue, on the phone */}
            {phoneK > 0.001 ? (
              <Phone x={lerp(900, 470, phoneK)} y={260} z={380} ry={-16} rx={4} opacity={phoneK} lit={1} screen={<CatalogView mode="mobile" W={386} H={864} from={{ids: idsFor(0), cat: 0}} topInset={44} scroll={prog(f, PHONE_IN + 30, SEGS, EASE.inOut) * 260} />} />
            ) : null}
            {/* six conceptual segment sites */}
            {toGrid > 0
              ? SEGMENTS.map((seg, i) => {
                  const [x, y] = slot(i);
                  const k = i === 0 ? 1 : prog(f, SEGS + 10 + i * 7, SEGS + 46 + i * 7, EASE.out);
                  return (
                    <React.Fragment key={seg.key}>
                      {i > 0 ? (
                        <Plane x={x} y={y} z={lerp(-500, 0, k)} w={1440} h={900} scale={GRID.sc} opacity={k} sharp>
                          <div style={{borderRadius: 14, overflow: 'hidden', boxShadow: '0 50px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)'}}>
                            <BrowserChrome w={1440} h={900} url={seg.domain}>
                              <SegmentHome seg={seg} />
                            </BrowserChrome>
                          </div>
                        </Plane>
                      ) : null}
                      <Plane x={x - 10} y={y + 260} z={0} w={700} h={60} opacity={prog(f, SEGS + 40 + i * 7, SEGS + 70 + i * 7)} sharp>
                        <div style={{display: 'flex', alignItems: 'center', gap: 14, height: 60, fontFamily: FONTS.sans, fontSize: 40, fontWeight: 600, color: COLORS.white, transformOrigin: '0 50%'}}>
                          <div style={{width: 12, height: 12, borderRadius: 12, background: LV.sand}} />
                          {seg.label}
                        </div>
                      </Plane>
                    </React.Fragment>
                  );
                })
              : null}
          </CssWorld>
        </AbsoluteFill>
      ) : null}
      <Title f={f} at={s2(45.0)} out={s2(47.2)} lines={[eyebrow('ARMETEC DESENVOLVE'), keyline('SITES', 112), keyline('PROFISSIONAIS', 112, COLORS.accentSoft)]} />
      <Title f={f} at={s2(47.6)} out={s2(49.7)} lines={[keyline('CATÁLOGOS', 112), keyline('DIGITAIS', 112, COLORS.accentSoft)]} />
      <Title f={f} at={SEGS + 50} out={END - 20} lines={[eyebrow('EXEMPLOS CONCEITUAIS', 30), keyline('PARA CADA SEGMENTO', 64)]} />
    </AbsoluteFill>
  );
};
