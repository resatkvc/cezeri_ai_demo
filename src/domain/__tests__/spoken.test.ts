import { spokenMath } from '@/domain/spoken';
import { solve } from '@/services/ai/solver';

it.each([
  ['3 / 4 + 1 / 6 kaç eder', '{11/12}'],
  ['Üç bölü dört artı bir bölü altı kaç eder?', '{11/12}'],
  ['3 bölü 4 artı 1 bölü 6 kaç eder', '{11/12}'],
  ['3/4 artı 1/6', '{11/12}'],
  ['dörtte üç artı altıda bir', '{11/12}'],
  ['three quarters plus one sixth', '{11/12}'],
  ['on iki çarpı sekiz', '96'],
  ['kırk beş eksi on yedi', '28'],
  ['yüz yirmi artı otuz', '150'],
  ['x artı 7 eşittir 15', 'x = 8'],
  ['twelve times eight', '96'],
  ['48 bölü 6 kaç eder', '8'],
  ['48 / 6', '8'],
  ['200 ün yüzde 15 i kaç', '30'],
])('understands "%s"', (said, result) => expect(solve(said)?.result).toBe(result));

it.each(['Bir örnek çöz', 'Paydaları neden eşitliyoruz?', 'İki kesri nasıl toplarım', 'Yüzde nedir?', 'one more example'])('leaves "%s" alone', (text) => expect(spokenMath(text)).toBe(text));
