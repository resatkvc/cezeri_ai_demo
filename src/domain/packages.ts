import { s } from '@/content/build';
import type { L, SubjectId, Topic } from '@/content/types';

import type { Purchase } from './types';

export type Package = { id: string; title: L; tagline: L; features: L[]; monthly: number; yearly: number; subjects: SubjectId[]; icon: string; color: string; premium?: boolean };

const base = [s('Kilitli tüm konular açılır | Unlocks every locked topic'), s('Türkçe ve İngilizce video dersler | Video lessons in Turkish and English'), s('PDF özet ve testler | PDF summaries and quizzes')];

/** Sample prices in Turkish lira: comparable grade 6 products in December 2026 plus 30 percent (sources in PROJECT_MEMORY). */
export const packages: Package[] = [
  { id: 'math', title: s('Matematik Paketi | Maths Package'), tagline: s('Veri, olasılık ve 5–7. sınıf konuları | Data, probability and grades 5–7'), features: [...base, s('Mizan ile sınırsız soru çözümü | Unlimited problem solving with Mizan')], monthly: 449, yearly: 4429, subjects: ['math'], icon: 'calculator-variant-outline', color: '#1F6FB2' },
  { id: 'turkish', title: s('Türkçe Paketi | Turkish Package'), tagline: s('Mecaz anlam ve paragraf becerileri | Figurative meaning and paragraph skills'), features: [...base, s('Divit ile okuma ve anlam çalışması | Reading and meaning practice with Divit')], monthly: 389, yearly: 3839, subjects: ['turkish'], icon: 'feather', color: '#A8324A' },
  { id: 'science', title: s('Fen Bilimleri Paketi | Science Package'), tagline: s('Kuvvet, yoğunluk ve deneyler | Force, density and experiments'), features: [...base, s('Damla ile animasyonlu deneyler | Animated experiments with Damla')], monthly: 449, yearly: 4429, subjects: ['science'], icon: 'flask-outline', color: '#12866F' },
  { id: 'english', title: s('İngilizce Paketi | English Package'), tagline: s('Konuşma ve dil bilgisi | Speaking and grammar'), features: [...base, s('Echo ile konuşma pratiği | Speaking practice with Echo')], monthly: 419, yearly: 4139, subjects: ['english'], icon: 'translate', color: '#7A5AB5' },
  { id: 'premium', title: s('Cezeri AI Premium'), tagline: s('Altı dersin tamamı, dört AI öğretmen | All six subjects, four AI teachers'), features: [s('Bütün derslerdeki kilitli konular açılır | Unlocks locked topics in every subject'), s('Sosyal Bilgiler ve Bilişim dâhil | Includes Social Studies and ICT'), s('Videolar, PDF özetler ve testler | Videos, PDF summaries and quizzes'), s('Mizan, Damla, Divit ve Echo ile her konuda çalışma | Every topic with Mizan, Damla, Divit and Echo')], monthly: 1559, yearly: 14299, subjects: ['math', 'turkish', 'science', 'english', 'social', 'ict'], icon: 'crown-outline', color: '#C98A12', premium: true },
];

/** Fixed demo rate, close to the market rate of 26 December 2026. */
const TRY_PER_EUR = 55;
export const toEuro = (lira: number) => Math.round(lira / TRY_PER_EUR);

export const priceOf = (p: Package, plan: 'monthly' | 'yearly') => p[plan];
/** Saving of the yearly plan compared with twelve monthly payments, in percent. */
export const yearlySaving = (p: Package) => Math.round((1 - p.yearly / (p.monthly * 12)) * 100);

export function hasAccess(topic: Pick<Topic, 'free' | 'subjectId'>, purchases: Purchase[], studentId: string): boolean {
  if (topic.free) return true;
  return purchases.some((x) => x.studentId === studentId && packages.find((p) => p.id === x.packageId)?.subjects.includes(topic.subjectId));
}
export const ownsPackage = (packageId: string, purchases: Purchase[], studentId: string) => purchases.some((x) => x.studentId === studentId && (x.packageId === packageId || x.packageId === 'premium'));
export const packageFor = (subjectId: SubjectId) => packages.find((p) => !p.premium && p.subjects.includes(subjectId)) ?? packages[packages.length - 1];
