export type Gender = 'f' | 'm';
export type DeviceVoice = { identifier: string; name: string; language: string; quality?: string };

// Devices do not say whether a voice is male or female, so the common ones are known by name.
const MALE = /\b(cem|tolga|ahmet|daniel|aaron|alex|arthur|evan|nathan|tom|oliver|gordon|rishi|guy|david|mark|christopher|eric|roger|steffan|brian|andrew|ryan|male)\b|-x-(ama|tmc|iom|iol|tpd)\b/i;
const FEMALE = /\b(yelda|filiz|emel|seda|aylin|samantha|ava|allison|susan|karen|moira|tessa|serena|kate|zoe|joelle|noelle|nicky|martha|zira|jenny|aria|michelle|ana|emma|google us english|google türkçe|female)\b|-x-(cfs|efu|mfm|sfg|tpf|tpc|iob|iog)\b/i;
/** Joke and robot voices that macOS and iOS list among the normal ones. */
const ODD = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|good news|jester|junior|organ|superstar|trinoids|whisper|zarvox|fred|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;

const FINE = /enhanced|premium|natural|neural|online|google/i;

/** The most natural voice that suits the teacher. When only the other gender exists, a changed pitch narrows the gap. */
export function chooseVoice(all: DeviceVoice[], lang: string, gender: Gender): { id?: string; pitch: number } {
  const mine = all.filter((v) => v.language.toLowerCase().startsWith(lang));
  const text = (v: DeviceVoice) => `${v.name} ${v.identifier}`;
  const genderOf = (v: DeviceVoice): Gender | null => (/\bfemale\b/i.test(text(v)) || FEMALE.test(text(v)) ? 'f' : MALE.test(text(v)) ? 'm' : null);
  const score = (v: DeviceVoice) => {
    const g = genderOf(v);
    return (ODD.test(v.name) ? -20 : 0) + (g === gender ? 8 : g ? 0 : 2) + (FINE.test(`${text(v)} ${v.quality ?? ''}`) ? 3 : 0);
  };
  const best = [...mine].sort((a, b) => score(b) - score(a))[0];
  if (!best) return { pitch: 1 };
  const g = genderOf(best);
  return { id: best.identifier, pitch: g === gender || !g ? 1 : gender === 'm' ? 0.72 : 1.25 };
}
