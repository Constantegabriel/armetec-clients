import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {AmbientDust} from '../components/Ambient';
import {FilmGrain, Vignette} from '../components/PostFX';
import {Enter, type EnterType} from '../transitions/Enter';
import {Fonts2} from './kit/Fonts';
import {Soundtrack2} from './Soundtrack2';
import {s2, DURATION2} from './time';
import timeline from './timeline.json';
import {A_Store} from './scenes/A_Store';
import {B_Night, B_Tunnel} from './scenes/B_Night';
import {C_Decide} from './scenes/C_Decide';
import {D_Presente} from './scenes/D_Presente';
import {E_Catalog} from './scenes/E_Catalog';
import {F_WhatsApp} from './scenes/F_WhatsApp';
import {G_Journey} from './scenes/G_Journey';
import {H_Devices} from './scenes/H_Devices';
import {I_24h, I_7d} from './scenes/I_Always';
import {J_Signature} from './scenes/J_Signature';

/**
 * ARMETEC — CINEMATIC BRAND FILM 02 · "Sua vitrine digital nunca fecha".
 * Independent composition (own timeline, scenes and audio); shares the film 01
 * camera model, typography system, devices, post FX and brand signature.
 */
type Block = {from: number; to: number; C: React.FC<{from: number}>; name: string; enter?: {type: EnterType; frames: number}};
const B = timeline.beats;

export const BLOCKS2: Block[] = [
  {name: '01-02 Abrir / Fechar', from: 0, to: s2(12.9), C: A_Store},
  {name: '03 Seus clientes continuam procurando', from: s2(12.6), to: s2(21.1), C: B_Night, enter: {type: 'dissolve', frames: 18}},
  {name: '04 Enquanto você descansa', from: s2(20.8), to: s2(25.6), C: B_Tunnel},
  {name: '05-07 Comparar / Informar / Decidir', from: s2(25.6), to: s2(38.9), C: C_Decide},
  {name: '08-09 Presente / Sites', from: s2(38.6), to: s2(53.9), C: D_Presente, enter: {type: 'dissolve', frames: 24}},
  {name: '10-14 Imagens / Categorias / Especificações / Informações / Tudo', from: s2(53.6), to: s2(72.7), C: E_Catalog, enter: {type: 'dissolve', frames: 18}},
  {name: '15-16 Fotos / Perguntas', from: s2(72.4), to: s2(85.9), C: F_WhatsApp, enter: {type: 'dissolve', frames: 20}},
  {name: '17 Jornada completa', from: s2(85.6), to: s2(94.7), C: G_Journey},
  {name: '18 Celular / notebook / tablet', from: s2(94.4), to: s2(99.7), C: H_Devices},
  {name: '19 24 horas', from: s2(99.4), to: s2(104.2), C: I_24h, enter: {type: 'dissolve', frames: 24}},
  {name: '20 7 dias', from: s2(103.8), to: s2(108.4), C: I_7d, enter: {type: 'dissolve', frames: 24}},
  {name: '21 Assinatura', from: s2(108.0), to: DURATION2, C: J_Signature, enter: {type: 'dissolve', frames: 36}},
];

export const Film02: React.FC = () => (
  <Fonts2>
    <AbsoluteFill style={{background: '#050505'}}>
      {BLOCKS2.map(({from, to, C, name, enter}) => (
        <Sequence key={name} name={name} from={from} durationInFrames={Math.min(to, DURATION2) - from}>
          <Enter type={enter?.type ?? 'none'} frames={enter?.frames ?? 0}>
            <C from={from} />
          </Enter>
        </Sequence>
      ))}
      <AmbientDust count={40} opacity={0.7} />
      <Vignette />
      <FilmGrain />
      <Soundtrack2 />
    </AbsoluteFill>
  </Fonts2>
);
export {B as BEATS2};
