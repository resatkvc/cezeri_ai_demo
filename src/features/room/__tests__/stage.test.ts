import { SCREEN, WORLD, camera, shotOf, type Scene, type Shot } from '@/features/room/stage';

const shots: Shot[] = [{ kind: 'wide' }, { kind: 'teacher' }, { kind: 'board' }, { kind: 'zoom', at: [0.95, 0.95, 0.5] }];
const windows = [[390, 244], [660, 412], [900, 420], [420, 520]];

describe('camera', () => {
  it('never shows what is outside the classroom picture', () => {
    for (const [w, h] of windows) for (const s of shots) {
      const c = camera(s, w, h);
      expect(c.x).toBeLessThanOrEqual(0);
      expect(c.y).toBeLessThanOrEqual(0);
      expect(c.x + WORLD.w * c.scale).toBeGreaterThanOrEqual(w - 0.01);
      expect(c.y + WORLD.h * c.scale).toBeGreaterThanOrEqual(h - 0.01);
    }
  });
  it('shows the whole board, almost as wide as a phone', () => {
    const c = camera({ kind: 'board' }, 390, 244);
    expect(SCREEN.x * c.scale + c.x).toBeGreaterThanOrEqual(0);
    expect((SCREEN.x + SCREEN.w) * c.scale + c.x).toBeLessThanOrEqual(390);
    expect(SCREEN.w * c.scale).toBeGreaterThan(350);
  });
});

describe('director', () => {
  const beat = { title: { tr: '', en: '' }, say: { tr: '', en: '' } };
  const base: Scene = { phase: 'teaching', beat, first: false, line: 0, lines: 4, spec: { kind: 'equalize', a: { n: 1, d: 2 }, b: { n: 1, d: 3 }, op: '+' }, ok: false, said: 0, saying: 4 };
  const kind = (p: Partial<Scene>) => shotOf({ ...base, ...p }).kind;
  it('moves from the class to the board to the detail', () => {
    expect([0, 1, 2, 3].map((line) => kind({ line }))).toEqual(['wide', 'board', 'board', 'zoom']);
  });
  it('turns to the teacher when the student speaks and back to the board for the answer', () => {
    expect(kind({ phase: 'listening' })).toBe('teacher');
    expect(kind({ phase: 'thinking' })).toBe('teacher');
    expect([0, 1, 2, 3].map((said) => kind({ phase: 'answering', said }))).toEqual(['teacher', 'board', 'board', 'zoom']);
  });
});
