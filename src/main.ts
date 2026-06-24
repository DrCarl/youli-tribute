import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import { initTheme } from './lib/theme.js';
import { initReveal } from './lib/reveal.js';
import { renderNav } from './components/nav.js';
import { renderHero } from './components/hero.js';
import { renderLetter } from './components/letter.js';
import { renderTeacher } from './components/teacher.js';
import { renderWorks } from './components/works.js';
import { renderTimeline } from './components/timeline.js';
import { renderDecks } from './components/decks.js';
import { renderMaps } from './components/maps.js';
import { renderWall } from './components/wall.js';
import { renderMoment321 } from './components/moment321.js';
import { renderFooter } from './components/footer.js';
import { renderDiagnosis } from './components/diagnosis.js';
import { renderQuiz } from './components/quiz.js';

initTheme();
const app = document.querySelector<HTMLDivElement>('#app');
if (app) {
  app.innerHTML = '';
  app.append(
    renderNav(),
    renderHero(),
    renderLetter(),
    renderTeacher(),
    renderWorks(),
    renderTimeline(),
    renderDecks(),
    renderMaps(),
    renderDiagnosis(),
    renderQuiz(),
    renderWall(),
    renderMoment321(),
    renderFooter()
  );
}
initReveal();
