import data from '../data/quiz.json';

export interface Question { q: string; options: string[]; answer: number; why: string; }
export interface Tier { min: number; label: string; text: string; }

export const meta = { eyebrow: data.eyebrow, title: data.title, intro: data.intro };

export function getQuestions(): Question[] {
  return data.questions as Question[];
}

export function isCorrect(chosen: number, answer: number): boolean {
  return chosen === answer;
}

export function tierFor(score: number): Tier {
  const tiers = data.tiers as Tier[];
  return tiers.reduce((best, t) => (score >= t.min ? t : best), tiers[0]);
}
