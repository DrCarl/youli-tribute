import { section } from './section.js';
import { meta, getQuestions, isCorrect, tierFor, type Question } from '../lib/quiz.js';

export function renderQuiz(): HTMLElement {
  const el = section({ id: 'quiz', eyebrow: meta.eyebrow, title: meta.title,
    bodyHTML: `<p class="quiz-intro reveal">${meta.intro}</p><div class="quiz-stage reveal"></div>`,
    className: 'section-quiz' });
  const stage = el.querySelector<HTMLDivElement>('.quiz-stage')!;
  start(stage);
  return el;
}

function start(stage: HTMLElement): void {
  const questions = getQuestions();
  let index = 0;
  let score = 0;

  function renderQuestion(): void {
    const q: Question = questions[index];
    stage.innerHTML = `
      <div class="quiz-card card">
        <div class="quiz-progress mono">第 ${index + 1} / ${questions.length} 题 · 得分 ${score}</div>
        <p class="quiz-q display">${q.q}</p>
        <div class="quiz-options">
          ${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${o}</button>`).join('')}
        </div>
        <div class="quiz-feedback" hidden></div>
        <button class="quiz-next" hidden>${index + 1 < questions.length ? '下一题 →' : '看结果 →'}</button>
      </div>`;

    const opts = stage.querySelectorAll<HTMLButtonElement>('.quiz-opt');
    const feedback = stage.querySelector<HTMLDivElement>('.quiz-feedback')!;
    const next = stage.querySelector<HTMLButtonElement>('.quiz-next')!;

    opts.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.i);
        const ok = isCorrect(chosen, q.answer);
        if (ok) score += 1;
        opts.forEach((b, i) => {
          b.disabled = true;
          if (i === q.answer) b.classList.add('is-correct');
          else if (i === chosen) b.classList.add('is-wrong');
        });
        feedback.hidden = false;
        feedback.innerHTML = `<b class="display">${ok ? '答对了！' : '差一点～'}</b> ${q.why}`;
        next.hidden = false;
      });
    });

    next.addEventListener('click', () => {
      index += 1;
      if (index < questions.length) renderQuestion();
      else renderResult();
    });
  }

  function renderResult(): void {
    const tier = tierFor(score);
    stage.innerHTML = `
      <div class="quiz-card card quiz-done">
        <div class="quiz-score display">${score} / ${questions.length}</div>
        <div class="quiz-tier mono">${tier.label}</div>
        <p class="quiz-tier-text">${tier.text}</p>
        <button class="quiz-restart mono">↺ 再来一次</button>
      </div>`;
    stage.querySelector<HTMLButtonElement>('.quiz-restart')!.addEventListener('click', () => {
      index = 0; score = 0; renderQuestion();
    });
  }

  renderQuestion();
}
