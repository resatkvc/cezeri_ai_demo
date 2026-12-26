import { listenError } from '@/services/listen';

it('names the real reason when the microphone does not start', () => {
  expect(listenError('not-allowed', false)).toBe('denied');
  expect(listenError('service-not-allowed', true)).toBe('dictation');
  expect(listenError('service-not-allowed', false)).toBe('denied');
  expect(listenError('no-speech', false)).toBe('nospeech');
  expect(listenError('audio-capture', false)).toBe('nomic');
  expect(listenError('network', false)).toBe('network');
  expect(listenError('aborted', false)).toBe('failed');
});
