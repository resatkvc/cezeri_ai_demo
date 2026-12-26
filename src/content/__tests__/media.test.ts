import { topics } from '@/content';
import { media } from '@/content/media';

it('every topic has a video and a PDF in both languages', () => {
  for (const t of topics) {
    expect(media[t.id]?.video.tr && media[t.id]?.video.en).toBeTruthy();
    expect(media[t.id]?.pdf.tr && media[t.id]?.pdf.en).toBeTruthy();
  }
});
