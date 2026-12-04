import {staticFile} from 'remotion';

/**
 * Film 02 — fictional catalogue used across every scene (one brand, one set of
 * products: the same object travels from search result → card → page → chat →
 * device, which keeps the film continuous). "Marmoraria Florianópolis" is a
 * conceptual brand created for the film, not a real ArmeTec client.
 */
export const CLIENT = {
  name: 'Marmoraria Florianópolis',
  full: 'Marmoraria Florianópolis',
  tagline: 'Mármores, granitos e quartzitos sob medida',
  domain: 'marmorariafloripa.com.br',
  city: 'Showroom · Av. das Palmeiras, 1480',
  hours: 'Seg a Sex · 8h às 18h  ·  Sáb · 8h às 12h',
} as const;

export type Category = 'Mármore' | 'Granito' | 'Quartzito' | 'Porcelanato' | 'Revestimentos';
export const CATEGORIES: Category[] = ['Mármore', 'Granito', 'Quartzito', 'Porcelanato', 'Revestimentos'];

export type Product = {
  id: string;
  name: string;
  cat: Category;
  finish: string;
  tone: string;
  origin: string;
  size: string;
  thick: string;
  use: string[];
  variants: string[];
  /** swatch colours for variant chips */
  swatch: string[];
  /** dark product photo (white UI text on top) */
  dark?: boolean;
};

export const PRODUCTS: Product[] = [
  {id: 'calacatta-oro', name: 'Branco Carrara', cat: 'Mármore', finish: 'Polido', tone: 'Branco', origin: 'Itália', size: '300 × 180 cm', thick: '2 cm · 3 cm', use: ['Bancadas', 'Ilhas', 'Painéis'], variants: ['Polido', 'Levigado', 'Escovado'], swatch: ['#efeeea', '#d6d6d2', '#9a9c9c']},
  {id: 'nero-marquina', name: 'Nero Marquina', cat: 'Mármore', finish: 'Polido', tone: 'Preto', origin: 'Espanha', size: '300 × 180 cm', thick: '2 cm', use: ['Lavabos', 'Painéis', 'Pisos'], variants: ['Polido', 'Levigado'], swatch: ['#151517', '#3a3a3e', '#e9e6df'], dark: true},
  {id: 'verde-alpi', name: 'Verde Guatemala', cat: 'Mármore', finish: 'Polido', tone: 'Verde', origin: 'Índia', size: '290 × 170 cm', thick: '2 cm', use: ['Painéis', 'Lavabos', 'Mobiliário'], variants: ['Polido', 'Levigado'], swatch: ['#0f1513', '#1f3a30', '#4f6e60'], dark: true},
  {id: 'taj-mahal', name: 'Taj Mahal', cat: 'Quartzito', finish: 'Levigado', tone: 'Bege', origin: 'Brasil', size: '330 × 200 cm', thick: '2 cm · 3 cm', use: ['Bancadas', 'Ilhas', 'Escadas'], variants: ['Levigado', 'Polido', 'Escovado'], swatch: ['#eadfcd', '#d9c7a8', '#b08d5b']},
  {id: 'azul-macaubas', name: 'Super White', cat: 'Quartzito', finish: 'Polido', tone: 'Cinza', origin: 'Brasil', size: '280 × 170 cm', thick: '2 cm', use: ['Painéis', 'Bancadas', 'Mobiliário'], variants: ['Polido', 'Levigado'], swatch: ['#dcdcdc', '#b4b4b6', '#7d7f84']},
  {id: 'branco-itaunas', name: 'Cinza Andorinha', cat: 'Granito', finish: 'Polido', tone: 'Cinza', origin: 'Brasil', size: '300 × 190 cm', thick: '2 cm · 3 cm', use: ['Bancadas', 'Pisos', 'Soleiras'], variants: ['Polido', 'Flameado', 'Levigado'], swatch: ['#cfcfcc', '#8f8f8c', '#2f2f2e']},
  {id: 'preto-sao-gabriel', name: 'Rosa Iracema', cat: 'Granito', finish: 'Polido', tone: 'Rosa', origin: 'Brasil', size: '300 × 180 cm', thick: '2 cm · 3 cm', use: ['Bancadas', 'Churrasqueiras', 'Pisos'], variants: ['Polido', 'Escovado', 'Flameado'], swatch: ['#b8a08f', '#8c7466', '#4a3d36']},
  {id: 'travertino-romano', name: 'Travertino Romano', cat: 'Porcelanato', finish: 'Acetinado', tone: 'Bege', origin: 'Nacional', size: '120 × 120 cm', thick: '9 mm', use: ['Pisos', 'Paredes', 'Áreas externas'], variants: ['Acetinado', 'Natural'], swatch: ['#d9c6a5', '#c2ad89', '#a9916c']},
  {id: 'cimento-urbano', name: 'Cimento Urbano', cat: 'Porcelanato', finish: 'Natural', tone: 'Cinza', origin: 'Nacional', size: '90 × 90 cm', thick: '10 mm', use: ['Pisos', 'Paredes', 'Comercial'], variants: ['Natural', 'Acetinado'], swatch: ['#8d8b87', '#6f6d69', '#b1afaa'], dark: true},
  {id: 'terrazzo-bianco', name: 'Terrazzo Bianco', cat: 'Revestimentos', finish: 'Polido', tone: 'Branco', origin: 'Nacional', size: '60 × 60 cm', thick: '10 mm', use: ['Pisos', 'Bancadas', 'Comercial'], variants: ['Polido', 'Acetinado'], swatch: ['#ecebe7', '#b78f6a', '#3b3a38']},
  {id: 'metro-salvia', name: 'Metrô Verde', cat: 'Revestimentos', finish: 'Brilhante', tone: 'Verde', origin: 'Nacional', size: '7,5 × 23 cm', thick: '8 mm', use: ['Cozinhas', 'Banheiros', 'Paredes'], variants: ['Brilhante', 'Acetinado'], swatch: ['#1f5a3a', '#2f7a50', '#e9e6df']},
  {id: 'hexagono-terracota', name: 'Hexágono Terracota', cat: 'Revestimentos', finish: 'Natural', tone: 'Terracota', origin: 'Nacional', size: '20 × 23 cm', thick: '9 mm', use: ['Pisos', 'Varandas', 'Cozinhas'], variants: ['Natural', 'Esmaltado'], swatch: ['#b8653f', '#d08a62', '#d6cfc3']},
];

export const P = (id: string) => PRODUCTS.find((p) => p.id === id)!;
export const img = (id: string, wide = false) => staticFile(`film02/products/${id}${wide ? '-wide' : ''}.jpg`);
