import type { Beat } from '@/services/ai/lesson';
import type { Phase } from '@/domain/lesson';
import type { VisualSpec } from '@/visuals/types';

/** The classroom picture and the exact place of the smart board in it (see media-pipeline/classroom-page.js). */
export const WORLD = { w: 1600, h: 1000 };
export const SCREEN = { x: 528.6, y: 53.6, w: 971.4, h: 546.4 };
/** Where the teacher stands, and the lectern in front. */
export const SPOT = { x: 262, y: 812, h: 500 };
export const LECTERN = { x: 112, y: 742, w: 300, h: 206 };

export type Shot = { kind: 'wide' | 'teacher' | 'board' } | { kind: 'zoom'; at: [x: number, y: number, width: number] };
type Rect = { x: number; y: number; w: number; h: number };

export function frameOf(shot: Shot): Rect {
  if (shot.kind === 'zoom') {
    const [x, y, w] = shot.at;
    return { x: SCREEN.x + SCREEN.w * (x - w / 2), y: SCREEN.y + SCREEN.h * (y - w / 2), w: SCREEN.w * w, h: SCREEN.h * w };
  }
  if (shot.kind === 'wide') return { x: 0, y: 0, ...WORLD };
  if (shot.kind === 'teacher') return { x: 0, y: 235, w: 860, h: 537 };
  return { x: SCREEN.x - 24, y: SCREEN.y - 24, w: SCREEN.w + 48, h: SCREEN.h + 48 };
}

export type Camera = { scale: number; x: number; y: number };
/** Fits a frame into the window without ever looking past the edge of the picture. */
export function camera(shot: Shot, w: number, h: number): Camera {
  const f = frameOf(shot);
  const scale = Math.max(w / WORLD.w, h / WORLD.h, Math.min(w / f.w, h / f.h));
  const side = (mid: number, view: number, full: number) => Math.min(0, Math.max(view - full * scale, view / 2 - mid * scale));
  return { scale, x: side(f.x + f.w / 2, w, WORLD.w), y: side(f.y + f.h / 2, h, WORLD.h) };
}

/** The part of a drawing that carries the result; the camera moves in on it. */
function closeUp(spec?: VisualSpec): Shot {
  switch (spec?.kind) {
    case 'equalize': return { kind: 'zoom', at: spec.op ? [0.69, 0.72, 0.62] : [0.68, 0.47, 0.64] };
    case 'pizza': return { kind: 'zoom', at: [0.52, 0.5, 0.76] };
    case 'pizzas': return { kind: 'zoom', at: [0.66, 0.5, 0.68] };
    case 'grid100': return { kind: 'zoom', at: [0.68, 0.5, 0.64] };
    case 'fracMul': return { kind: 'zoom', at: [0.72, 0.5, 0.6] };
    default: return { kind: 'board' };
  }
}

export type Scene = { phase: Phase; beat: Beat; first: boolean; line: number; lines: number; spec?: VisualSpec; ok: boolean; /** Sentence of an answer, counted from 0. */ said: number; saying: number };

/** Directs the lesson: the teacher speaks to the student, then the board takes over, then the detail that matters. */
export function shotOf(s: Scene): Shot {
  switch (s.phase) {
    case 'teaching':
    case 'paused':
      if (s.beat.ask) return { kind: 'teacher' };
      if (s.first) return s.line === 0 ? { kind: 'teacher' } : { kind: 'wide' };
      if (s.lines > 1 && s.line === 0) return { kind: 'wide' };
      return s.lines > 2 && s.line === s.lines - 1 ? closeUp(s.spec) : { kind: 'board' };
    case 'listening':
    case 'thinking':
      return { kind: 'teacher' };
    case 'answering':
      if (s.said === 0 || !s.spec) return { kind: 'teacher' };
      return s.saying > 2 && s.said >= Math.ceil(s.saying * 0.6) ? closeUp(s.spec) : { kind: 'board' };
    case 'checking':
      return { kind: 'board' };
    case 'feedback':
      return s.ok || s.said === 0 ? { kind: 'teacher' } : { kind: 'board' };
    default:
      return { kind: 'wide' };
  }
}
