import { chooseVoice, type DeviceVoice } from '@/domain/voices';

const v = (name: string, language: string, identifier = name): DeviceVoice => ({ name, language, identifier });
const mac = [v('Albert', 'en-US'), v('Fred', 'en-US'), v('Samantha', 'en-US'), v('Daniel', 'en-GB'), v('Yelda', 'tr-TR')];

describe('chooseVoice', () => {
  it('gives every teacher a voice that suits them', () => {
    expect(chooseVoice(mac, 'en', 'm')).toEqual({ id: 'Daniel', pitch: 1 });
    expect(chooseVoice(mac, 'en', 'f')).toEqual({ id: 'Samantha', pitch: 1 });
    expect(chooseVoice(mac, 'tr', 'f')).toEqual({ id: 'Yelda', pitch: 1 });
  });
  it('lowers the pitch when only a female voice exists', () => {
    expect(chooseVoice(mac, 'tr', 'm')).toEqual({ id: 'Yelda', pitch: 0.72 });
  });
  it('does not take "female" for "male"', () => {
    const uk = [v('Google UK English Female', 'en-GB'), v('Google UK English Male', 'en-GB')];
    expect(chooseVoice(uk, 'en', 'm').id).toBe('Google UK English Male');
    expect(chooseVoice(uk, 'en', 'f').id).toBe('Google UK English Female');
  });
  it('works without voices and with unknown ones', () => {
    expect(chooseVoice([], 'tr', 'm')).toEqual({ pitch: 1 });
    expect(chooseVoice([v('Ses 1', 'tr-TR')], 'tr', 'm')).toEqual({ id: 'Ses 1', pitch: 1 });
  });
});
