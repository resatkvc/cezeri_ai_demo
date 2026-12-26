import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { MarkShape } from '@/brand';
import { BlueprintBackdrop, Visual, formulaTokens } from '@/visuals/Visual';
const F = ({ children }) => formulaTokens(children).map((t, i) => 'n' in t ? <span key={i} className="fr"><b>{t.n}</b><b>{t.d}</b></span> : <span key={i}>{t.s} </span>);
function Doc({ t, lang, subject, unit }) {
  const tr = lang === 'tr';
  return <>
    <header><svg viewBox="0 0 100 100" width="34" height="34"><MarkShape /></svg><div><strong>Cezeri AI</strong><span>{subject} · {unit}</span></div><em>{tr ? 'Konu özeti' : 'Topic summary'}</em></header>
    <main>
      <h1>{t.title[lang]}</h1><p className="goal">{t.goal[lang]}</p>
      <p><F>{t.summary[lang]}</F></p>
      <div className="two"><svg viewBox="0 0 640 360" className="board"><rect width="640" height="360" fill="#0F2E4A" /><BlueprintBackdrop w={640} h={360} /><Visual spec={t.scenes[0].visual} t={1} lang={lang} /></svg>
        <section><h2>{tr ? 'Aklında kalsın' : 'Remember'}</h2><ul>{t.keyPoints.map((k, i) => <li key={i}><F>{k[lang]}</F></li>)}</ul></section></div>
      <section className="ex"><h2>{tr ? 'Çözümlü örnek' : 'Worked example'}</h2><p><b><F>{t.example.question[lang]}</F></b></p><ol>{t.example.steps.map((k, i) => <li key={i}><F>{k[lang]}</F></li>)}</ol></section>
      <section className="qs"><h2>{tr ? 'Sıra sende' : 'Your turn'}</h2>{t.questions.slice(0, 4).map((q, i) => <div className="q" key={q.id}><p><b>{i + 1}. </b><F>{q.text[lang]}</F></p><p className="op">{q.options.map((o, k) => <span key={k}><b>{'ABCD'[k]})</b> <F>{o[lang]}</F></span>)}</p></div>)}</section>
      <p className="key">{tr ? 'Cevap anahtarı' : 'Answer key'}: {t.questions.slice(0, 4).map((q, i) => `${i + 1}-${'ABCD'[q.answer]}`).join('   ')}</p>
    </main></>;
}
const root = createRoot(document.getElementById('root'));
window.doc = (d) => flushSync(() => root.render(<Doc {...d} />));
