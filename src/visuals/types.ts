import type { L } from '@/content/types';

export type Fr = { n: number; d: number };

/** Every picture the teacher can draw on the board. The same specs drive the app, the chat and the videos. */
export type VisualSpec =
  | { kind: 'title'; text: L; sub: L }
  | { kind: 'fracBars'; items: Fr[] }
  | { kind: 'pizza'; n: number; d: number }
  /** Two pizzas cut into the same slices, so their parts can be counted together. */
  | { kind: 'pizzas'; a: Fr; b: Fr }
  | { kind: 'equalize'; a: Fr; b: Fr; op?: '+' | '-' }
  | { kind: 'fracMul'; a: Fr; b: Fr }
  | { kind: 'grid100'; p: number; label?: L }
  | { kind: 'placeValue'; int: string; dec: string }
  | { kind: 'ratio'; a: number; b: number; names: [L, L] }
  | { kind: 'balance'; left: string; right: string }
  | { kind: 'angles'; degs: { deg: number; name: L }[] }
  | { kind: 'transversal' }
  | { kind: 'area'; shape: 'parallelogram' | 'triangle'; b: number; h: number }
  | { kind: 'mean'; values: number[] }
  | { kind: 'spinner'; parts: number; fav: number }
  | { kind: 'numberLine'; from: number; to: number; points: number[] }
  | { kind: 'formula'; lines: L[] }
  | { kind: 'eclipse'; type: 'solar' | 'lunar' }
  | { kind: 'forces'; left: number; right: number }
  | { kind: 'density' }
  | { kind: 'words'; words: { w: string; tag?: L }[] }
  | { kind: 'dialog'; lines: { me?: boolean; text: string | L }[] }
  | { kind: 'timeline'; points: { at: L; label: L }[] }
  | { kind: 'flow'; steps: L[] }
  | { kind: 'cards'; items: { title: L; text: L }[] };
