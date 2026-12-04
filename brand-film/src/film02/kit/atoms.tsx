import React from 'react';
import {Img, staticFile} from 'remotion';
import {FONTS} from '../../config/theme';
import {img} from '../data';

/**
 * Design tokens of the conceptual client site ("Marmoraria Florianópolis"):
 * warm charcoal, stone-white type, sand accent, a high-contrast serif for
 * headlines — the language of premium architecture & materials brands.
 */
export const LV = {
  bg: '#0E0D0B',
  bg2: '#161411',
  panel: '#1C1A16',
  line: 'rgba(243,239,232,0.10)',
  text: '#F3EFE8',
  mute: '#A8A196',
  dim: '#6F695F',
  sand: '#C9A66B',
  sandSoft: '#E2CDA4',
  wa: '#25D366',
  serif: "'Cormorant Garamond', 'Times New Roman', serif",
  sans: FONTS.sans,
} as const;

/** Product photograph: object-fit cover with an optional slow push / pan and studio light. */
export const Photo: React.FC<{
  id: string;
  wide?: boolean;
  zoom?: number;
  panX?: number;
  panY?: number;
  radius?: number;
  style?: React.CSSProperties;
  sheen?: number;
  children?: React.ReactNode;
}> = ({id, wide, zoom = 1, panX = 0, panY = 0, radius = 0, style, sheen = 0.5, children}) => (
  <div style={{position: 'relative', overflow: 'hidden', borderRadius: radius, background: '#222', ...style}}>
    <Img
      src={img(id, wide)}
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom}) translate(${panX}%, ${panY}%)`}}
    />
    {sheen > 0 ? (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(125deg, rgba(255,255,255,${0.16 * sheen}) 0%, rgba(255,255,255,0) 38%, rgba(0,0,0,0) 60%, rgba(0,0,0,${0.28 * sheen}) 100%)`,
        }}
      />
    ) : null}
    {children}
  </div>
);

export const Btn: React.FC<{children: React.ReactNode; kind?: 'solid' | 'ghost' | 'wa'; size?: number; press?: number; style?: React.CSSProperties}> = ({
  children,
  kind = 'solid',
  size = 15,
  press = 0,
  style,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: size * 0.55,
      height: size * 3.1,
      padding: `0 ${size * 1.6}px`,
      borderRadius: size * 0.4,
      fontFamily: LV.sans,
      fontSize: size,
      fontWeight: 600,
      letterSpacing: '0.01em',
      whiteSpace: 'nowrap',
      color: kind === 'solid' ? '#16130E' : LV.text,
      background: kind === 'solid' ? LV.sand : kind === 'wa' ? '#1FAF57' : 'transparent',
      boxShadow: kind === 'ghost' ? `inset 0 0 0 1px rgba(243,239,232,0.28)` : `0 ${size * 0.6}px ${size * 1.6}px rgba(0,0,0,0.35)`,
      transform: `scale(${1 - Math.sin(Math.min(1, press) * Math.PI) * 0.07})`,
      ...style,
    }}
  >
    {children}
  </div>
);

export const WaGlyph: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <path
      fill={color}
      d="M16 3.2A12.8 12.8 0 0 0 5 22.5L3.3 28.7l6.4-1.7A12.8 12.8 0 1 0 16 3.2Zm0 23.3a10.5 10.5 0 0 1-5.4-1.5l-.4-.2-3.8 1 1-3.7-.2-.4A10.5 10.5 0 1 1 16 26.5Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.6 8.6 0 0 1-4.3-3.7c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8 1 3.8.8a3.2 3.2 0 0 0 2.1-1.5 2.6 2.6 0 0 0 .2-1.5c-.1-.1-.3-.2-.6-.3Z"
    />
  </svg>
);

/**
 * Conceptual brand mark of the fictional client: a polished slab (square) cut
 * by a single vein — reads as marble at 20 px and as a sign on the facade.
 */
export const ClientMark: React.FC<{size: number; color?: string}> = ({size, color = LV.sand}) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <rect x="3" y="3" width="34" height="34" rx="2" fill="none" stroke={color} strokeWidth="2.4" />
    <path d="M3 27 C 11 25, 13 18, 20 17 S 30 10, 37 7" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M14 21 C 16 26, 22 28, 26 37" fill="none" stroke={color} strokeWidth="1.3" opacity={0.7} />
  </svg>
);

/** Wordmark: MARMORARIA (spaced sans) over Florianópolis (serif). */
export const ClientLogo: React.FC<{size?: number; color?: string; mark?: boolean}> = ({size = 22, color = LV.text, mark = true}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: size * 0.55}}>
    {mark ? <ClientMark size={size * 1.7} /> : null}
    <div style={{display: 'flex', flexDirection: 'column', lineHeight: 1}}>
      <div style={{fontFamily: LV.sans, fontSize: size * 0.5, fontWeight: 600, letterSpacing: '0.46em', color: LV.sand, marginBottom: size * 0.18}}>MARMORARIA</div>
      <div style={{fontFamily: LV.serif, fontSize: size * 1.22, fontWeight: 600, letterSpacing: '0.01em', color, whiteSpace: 'nowrap'}}>Florianópolis</div>
    </div>
  </div>
);

/** Minimal line icons for the site (stroke, consistent weight). */
const ICON_PATHS: Record<string, string> = {
  search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm9 16-4.2-4.2',
  menu: 'M4 7h16M4 12h16M4 17h16',
  filter: 'M4 6h16M7 12h10M10 18h4',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Zm0-9a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z',
  clock: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 4v5l3.2 2',
  ruler: 'M4 16 16 4l4 4L8 20Zm4-4 2 2m1-5 2 2m1-5 2 2',
  layers: 'M12 3 3 8l9 5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  drop: 'M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z',
  grid: 'M4 4h7v7H4Zm9 0h7v7h-7ZM4 13h7v7H4Zm9 0h7v7h-7Z',
  image: 'M4 5h16v14H4Zm0 10 5-5 4 4 3-3 4 4M15 9.5a1.5 1.5 0 1 0 0 .01',
  check: 'M5 12.5 10 17l9-10',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M5 12h14m-5-5 5 5-5 5',
  chat: 'M4 5h16v11H9l-5 4Z',
  truck: 'M3 6h11v9H3Zm11 3h4l3 3v3h-7M7 18a2 2 0 1 0 0 .01M17 18a2 2 0 1 0 0 .01',
  shield: 'M12 3 5 6v6c0 4.4 3 7.8 7 9 4-1.2 7-4.6 7-9V6Z',
  ruler2: 'M3 9h18v6H3Zm4 0v3m4-3v3m4-3v3',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z',
  phone: 'M6 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2Z',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z',
  share: 'M16 6l-8 5 8 5M18 4a2 2 0 1 0 0 .01M18 18a2 2 0 1 0 0 .01M6 11a2 2 0 1 0 0 .01',
  doc: 'M6 3h9l4 4v14H6Zm9 0v4h4M9 12h7M9 16h7',
  sheet: 'M4 4h16v16H4Zm0 5h16M4 14h16M10 4v16',
  sparkle: 'M12 3v6m0 6v6M3 12h6m6 0h6',
  bag: 'M5 8h14l-1 12H6Zm4 0V6a3 3 0 0 1 6 0v2',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
};
export type SiteIcon = keyof typeof ICON_PATHS;
export const SI: React.FC<{name: SiteIcon; size?: number; color?: string; stroke?: number}> = ({name, size = 18, color = 'currentColor', stroke = 1.7}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={ICON_PATHS[name]} />
  </svg>
);

/** Browser chrome for desktop/laptop screens (neutral, unbranded). */
export const BrowserChrome: React.FC<{w: number; url: string; children: React.ReactNode; h: number; scale?: number}> = ({w, h, url, children, scale = 1}) => (
  <div style={{width: w, height: h, background: LV.bg, position: 'relative', overflow: 'hidden', fontFamily: LV.sans}}>
    <div style={{height: 44 * scale, background: '#1b1b1d', display: 'flex', alignItems: 'center', padding: `0 ${16 * scale}px`, gap: 10 * scale, borderBottom: '1px solid rgba(255,255,255,0.06)'}}>
      {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
        <div key={c} style={{width: 11 * scale, height: 11 * scale, borderRadius: 11, background: c, opacity: 0.85}} />
      ))}
      <div style={{flex: 1, display: 'flex', justifyContent: 'center'}}>
        <div style={{height: 28 * scale, width: '46%', borderRadius: 8 * scale, background: 'rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 * scale, color: '#c9c9cf', fontSize: 13 * scale}}>
          <svg width={11 * scale} height={11 * scale} viewBox="0 0 24 24" fill="none" stroke="#c9c9cf" strokeWidth={2.4}>
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          {url}
        </div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 44 * scale, bottom: 0, overflow: 'hidden'}}>{children}</div>
  </div>
);

/** Environment "photographs" (scripts/film02/generate-scenes.py), cover-fit with optional push. */
export type SceneId = 'kitchen-calacatta' | 'bathroom-nero' | 'showroom' | 'samples' | 'kitchen-walnut' | 'room-limewash';
export const SceneImg: React.FC<{id: SceneId; zoom?: number; pos?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({id, zoom = 1, pos = '50% 50%', style, children}) => (
  <div style={{position: 'relative', overflow: 'hidden', background: '#222', ...style}}>
    <Img src={staticFile(`film02/scenes/${id}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${zoom})`, transformOrigin: pos}} />
    {children}
  </div>
);
