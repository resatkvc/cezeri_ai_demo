import { lesson, newLesson, type LessonEvent, type LessonState } from '@/domain/lesson';

const play = (from: LessonState, ...es: LessonEvent[]) => es.reduce(lesson, from);
const beats = 4;
const line = (lines = 2, ask?: string): LessonEvent => ({ t: 'line', lines, beats, ask });

describe('lesson flow', () => {
  it('moves sentence by sentence, then to the next part, then ends', () => {
    let s = play(newLesson, { t: 'start' }, line());
    expect(s).toMatchObject({ phase: 'teaching', beat: 0, line: 1 });
    s = play(s, line());
    expect(s).toMatchObject({ beat: 1, line: 0 });
    expect(play({ ...s, beat: 3, line: 1 }, line())).toMatchObject({ phase: 'done' });
  });

  it('keeps the exact place while a question is asked, answered and followed up', () => {
    const here = play(newLesson, { t: 'start', beat: 2 }, line(3));
    expect(here).toMatchObject({ beat: 2, line: 1 });
    const s = play(here, { t: 'ask' }, { t: 'reply' }, { t: 'said', beats });
    expect(s.phase).toBe('offer');
    const again = play(s, { t: 'ask' }, { t: 'reply' }, { t: 'said', beats }, { t: 'resume', beats });
    expect(again).toMatchObject({ phase: 'teaching', beat: 2, line: 1 });
  });

  it('goes back to the lesson by itself after a right answer to a detour question', () => {
    const s = play(newLesson, { t: 'start', beat: 1 }, { t: 'ask' }, { t: 'reply' }, { t: 'said', beats, ask: 'q1' });
    expect(s).toMatchObject({ phase: 'checking', ask: 'q1', own: false });
    expect(play(s, { t: 'pick', id: 'q1', ok: true }, { t: 'said', beats })).toMatchObject({ phase: 'teaching', beat: 1, line: 0, asked: 1, right: 1 });
    expect(play(s, { t: 'pick', id: 'q1', ok: false }, { t: 'said', beats })).toMatchObject({ phase: 'offer', beat: 1, asked: 1, right: 0 });
  });

  it('continues behind its own question, never in front of it', () => {
    const q = play(newLesson, { t: 'start', beat: 1 }, line(1, 'q1'));
    expect(q).toMatchObject({ phase: 'checking', own: true });
    expect(play(q, { t: 'pick', id: 'q1', ok: true }, { t: 'said', beats })).toMatchObject({ phase: 'teaching', beat: 2 });
    expect(play(q, { t: 'pick', id: 'q1', ok: false }, { t: 'said', beats }, { t: 'resume', beats })).toMatchObject({ phase: 'teaching', beat: 2 });
    expect(play(q, { t: 'resume', beats })).toMatchObject({ phase: 'teaching', beat: 2 });
    expect(play(q, { t: 'ask' }, { t: 'reply' }, { t: 'said', beats }, { t: 'resume', beats })).toMatchObject({ phase: 'teaching', beat: 2 });
  });

  it('pauses when the student leaves or opens the microphone without speaking', () => {
    const s = play(newLesson, { t: 'start', beat: 1 });
    expect(play(s, { t: 'leave' })).toMatchObject({ phase: 'paused', beat: 1 });
    expect(play(s, { t: 'pause' }, { t: 'listen' }, { t: 'silent' })).toMatchObject({ phase: 'paused', beat: 1 });
    expect(play(newLesson, { t: 'listen' }, { t: 'silent' }).phase).toBe('ready');
  });

  it('ignores late voice events', () => {
    const s = play(newLesson, { t: 'start' }, { t: 'pause' });
    expect(play(s, line(1))).toBe(s);
    expect(play(s, { t: 'said', beats })).toBe(s);
  });

  it('answers questions without a running lesson', () => {
    const s = play(newLesson, { t: 'ask' }, { t: 'reply' }, { t: 'said', beats, ask: 'q' }, { t: 'pick', id: 'q', ok: true }, { t: 'said', beats });
    expect(s).toMatchObject({ phase: 'offer', started: false });
  });
});
