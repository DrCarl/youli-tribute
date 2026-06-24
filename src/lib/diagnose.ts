import data from '../data/diagnosis.json';

export interface Practice { name: string; file: string; }
export interface DiagnosisResult {
  title: string; cause: string; lessons: string[]; maps: string[];
  practice: Practice[]; tip: string;
}
export interface FollowupOption { id: string; label: string; result: string; }
export interface Symptom {
  id: string; label: string; result?: string;
  followup?: { q: string; options: FollowupOption[] };
}

export const meta = { eyebrow: data.eyebrow, title: data.title, intro: data.intro };
const results = data.results as Record<string, DiagnosisResult>;

export function getSymptoms(): Symptom[] {
  return data.symptoms as Symptom[];
}

export function getSymptom(id: string): Symptom | undefined {
  return getSymptoms().find((s) => s.id === id);
}

export function resolveResult(symptomId: string, answerId?: string): DiagnosisResult | undefined {
  const s = getSymptom(symptomId);
  if (!s) return undefined;
  let key: string | undefined;
  if (s.followup) {
    key = s.followup.options.find((o) => o.id === answerId)?.result;
  } else {
    key = s.result;
  }
  return key ? results[key] : undefined;
}
