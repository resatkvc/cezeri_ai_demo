/**
 * Rules of a live lesson, independent of screens, voice and content.
 * The place in the lesson (`beat`, `line`) survives every detour, so a question never loses it.
 */
export type Phase = 'ready' | 'teaching' | 'paused' | 'listening' | 'thinking' | 'answering' | 'offer' | 'checking' | 'feedback' | 'done';

export type LessonState = {
  phase: Phase;
  started: boolean;
  beat: number;
  line: number;
  /** Id of the message with the question the student should answer now. */
  ask?: string;
  /** That question is a step of the lesson itself, not of a detour. */
  own: boolean;
  /** The last answer was right. */
  ok: boolean;
  asked: number;
  right: number;
};

export type LessonEvent =
  | { t: 'start'; beat?: number }
  /** A sentence of the lesson was spoken to its end. `ask` holds the message id of the question that closes this beat. */
  | { t: 'line'; lines: number; beats: number; ask?: string }
  | { t: 'pause' }
  | { t: 'resume'; beats: number }
  | { t: 'seek'; beat: number }
  | { t: 'listen' }
  /** The microphone closed without a question. */
  | { t: 'silent' }
  | { t: 'ask' }
  | { t: 'reply' }
  /** The teacher finished the answer or the feedback. */
  | { t: 'said'; beats: number; ask?: string }
  | { t: 'pick'; id: string; ok: boolean }
  /** The student left the screen. */
  | { t: 'leave' }
  | { t: 'reset' };

export const newLesson: LessonState = { phase: 'ready', started: false, beat: 0, line: 0, own: false, ok: false, asked: 0, right: 0 };

const next = (s: LessonState, beats: number): LessonState => (s.beat + 1 >= beats ? { ...s, phase: 'done', own: false, ask: undefined, line: 0 } : { ...s, phase: 'teaching', beat: s.beat + 1, line: 0, own: false, ask: undefined });
/** Back to the lesson: past its own question once it has been put, otherwise to the interrupted sentence. */
const goOn = (s: LessonState, beats: number): LessonState => (s.own ? next(s, beats) : { ...s, phase: 'teaching', ask: undefined });

export function lesson(s: LessonState, e: LessonEvent): LessonState {
  switch (e.t) {
    case 'start':
      return { ...newLesson, phase: 'teaching', started: true, beat: e.beat ?? 0 };
    case 'line':
      if (s.phase !== 'teaching') return s;
      if (s.line + 1 < e.lines) return { ...s, line: s.line + 1 };
      return e.ask ? { ...s, phase: 'checking', ask: e.ask, own: true } : next(s, e.beats);
    case 'pause':
      return s.phase === 'teaching' ? { ...s, phase: 'paused' } : s;
    case 'resume':
      if (s.phase === 'done' || s.phase === 'thinking') return s;
      return s.started ? goOn(s, e.beats) : { ...s, phase: 'teaching', started: true };
    case 'seek':
      return { ...s, phase: s.phase === 'teaching' || s.phase === 'done' ? 'teaching' : 'paused', started: true, beat: e.beat, line: 0, own: false, ask: undefined };
    case 'listen':
      return s.phase === 'thinking' ? s : { ...s, phase: 'listening' };
    case 'silent':
      return s.phase === 'listening' ? { ...s, phase: s.ask ? 'checking' : s.started ? 'paused' : 'ready' } : s;
    case 'ask':
      return { ...s, phase: 'thinking' };
    case 'reply':
      return s.phase === 'thinking' ? { ...s, phase: 'answering' } : s;
    case 'said':
      if (s.phase === 'answering') return e.ask ? { ...s, phase: 'checking', ask: e.ask } : { ...s, phase: 'offer' };
      if (s.phase === 'feedback') return s.ok && s.started ? goOn(s, e.beats) : { ...s, phase: 'offer' };
      return s;
    case 'pick':
      return { ...s, phase: 'feedback', ask: undefined, own: s.own && s.ask === e.id, ok: e.ok, asked: s.asked + 1, right: s.right + (e.ok ? 1 : 0) };
    case 'leave':
      if (s.phase === 'teaching' || s.phase === 'listening') return { ...s, phase: s.started ? 'paused' : 'ready' };
      return s.phase === 'answering' || s.phase === 'feedback' ? { ...s, phase: 'offer' } : s;
    case 'reset':
      return newLesson;
  }
}
