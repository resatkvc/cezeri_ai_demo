import { s } from './build';
import { mathTopics } from './math';
import { otherTopics } from './others';
import type { Question, Subject, SubjectId, TeacherId, Topic, Unit, L } from './types';

export * from './types';

export const subjects: Subject[] = [
  { id: 'math', title: s('Matematik | Mathematics'), color: '#1F6FB2', wash: '#E3EFF9', icon: 'calculator-variant-outline', teacherId: 'mizan' },
  { id: 'turkish', title: s('Türkçe | Turkish'), color: '#A8324A', wash: '#FAE6EA', icon: 'feather', teacherId: 'divit' },
  { id: 'science', title: s('Fen Bilimleri | Science'), color: '#12866F', wash: '#DFF3EE', icon: 'flask-outline', teacherId: 'damla' },
  { id: 'english', title: s('İngilizce | English'), color: '#7A5AB5', wash: '#EDE7F8', icon: 'translate', teacherId: 'echo' },
  { id: 'social', title: s('Sosyal Bilgiler | Social Studies'), color: '#C98A12', wash: '#FBF1DA', icon: 'earth', teacherId: 'divit' },
  { id: 'ict', title: s('Bilişim Teknolojileri | ICT'), color: '#D2622A', wash: '#FCEADF', icon: 'laptop', teacherId: 'mizan' },
];

const u = (id: string, subjectId: SubjectId, title: string, grade: 5 | 6 | 7 = 6): Unit => ({ id, subjectId, grade, title: s(title) });
export const units: Unit[] = [
  u('m6-u1', 'math', 'Kesirler | Fractions'),
  u('m6-u2', 'math', 'Ondalık ve Yüzde | Decimals and Percent'),
  u('m6-u3', 'math', 'Oran ve Cebir | Ratio and Algebra'),
  u('m6-u4', 'math', 'Geometri | Geometry'),
  u('m6-u5', 'math', 'Veri ve Olasılık | Data and Probability'),
  u('m5-u1', 'math', 'Doğal Sayılar | Whole Numbers', 5),
  u('m7-u1', 'math', 'Tam Sayılar | Integers', 7),
  u('t6-u1', 'turkish', 'Sözcükte Anlam ve Tür | Words and Meaning'),
  u('t6-u2', 'turkish', 'Paragraf | Paragraphs'),
  u('s6-u1', 'science', 'Güneş Sistemi ve Tutulmalar | Solar System and Eclipses'),
  u('s6-u2', 'science', 'Kuvvet ve Madde | Force and Matter'),
  u('e6-u1', 'english', 'Life and Time | Life and Time'),
  u('so6-u1', 'social', 'Tarihe Yolculuk | A Journey into History'),
  u('so6-u2', 'social', 'Evimiz Dünya | Our Home, the Earth'),
  u('i6-u1', 'ict', 'Dijital Dünya | The Digital World'),
];

export const topics: Topic[] = [...mathTopics, ...otherTopics];

const topicMap = new Map(topics.map((t) => [t.id, t]));
const subjectMap = new Map(subjects.map((x) => [x.id, x]));
const questionMap = new Map<string, Question>(topics.flatMap((t) => t.questions).map((q) => [q.id, q]));

export const getTopic = (id: string) => topicMap.get(id);
export const getSubject = (id: SubjectId) => subjectMap.get(id)!;
export const getQuestion = (id: string) => questionMap.get(id);
export const topicsOf = (subjectId: SubjectId, grade?: number) => topics.filter((t) => t.subjectId === subjectId && (!grade || t.grade === grade));

export type Teacher = { id: TeacherId; name: string; role: L; style: L; bio: L; subjects: SubjectId[]; gender: 'f' | 'm'; pitch: number; rate: number };
export const teachers: Teacher[] = [
  { id: 'mizan', name: 'Mizan', role: s('AI Matematik Öğretmeni | AI Maths Teacher'), style: s('Sabırlı, adım adım | Patient, step by step'), bio: s('Adı terazi demektir. Her soruyu küçük adımlara böler ve sana kontrol etmeyi öğretir. | The name means balance. Breaks every problem into small steps and teaches you to check.'), subjects: ['math', 'ict'], gender: 'm', pitch: 1, rate: 0.95 },
  { id: 'damla', name: 'Damla', role: s('AI Fen Bilimleri Öğretmeni | AI Science Teacher'), style: s('Meraklı, deneyci | Curious, loves experiments'), bio: s('Adını Cezeri’nin su saatlerinden alır. Her cevaba bir deneyle başlar. | Named after Cezeri’s water clocks. Every answer starts with an experiment.'), subjects: ['science'], gender: 'f', pitch: 1.06, rate: 1 },
  { id: 'divit', name: 'Divit', role: s('AI Türkçe Öğretmeni | AI Turkish Teacher'), style: s('Hikâyeci, nazik | A gentle storyteller'), bio: s('Adını yazı ustalarının kalem kutusundan alır. Kuralları hikâyelerle anlatır. | Named after the pen case of the old master writers. Explains rules through stories.'), subjects: ['turkish', 'social'], gender: 'm', pitch: 0.9, rate: 0.92 },
  { id: 'echo', name: 'Echo', role: s('AI İngilizce Öğretmeni | AI English Teacher'), style: s('Neşeli, konuşkan | Cheerful and talkative'), bio: s('Söylediğin her cümleyi yankılar, telaffuzunu güçlendirir. | Echoes every sentence you say and helps your pronunciation.'), subjects: ['english'], gender: 'f', pitch: 1, rate: 0.98 },
];
export const getTeacher = (id: TeacherId) => teachers.find((t) => t.id === id)!;
