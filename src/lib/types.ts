export interface RawQuestion {
  id: string;
  stem: string;
  options: string[];
  /** Índex 0–3 de la resposta correcta oficial; null si la pregunta va ser anul·lada. */
  correct: number | null;
  annulled: boolean;
  needsImage: boolean;
  reserve: boolean;
  sources: { exam: string; model: string; number: number }[];
}

export interface Question extends RawQuestion {
  topicId: string;
}

export type Mode = "rapid" | "tema" | "errors" | "simulacre";

/** Una resposta donada per l'usuari. `c` és l'índex original de l'opció triada (null = en blanc). */
export interface Attempt {
  q: string;
  t: string;
  ok: boolean;
  c: number | null;
  ms: number;
  ts: number;
  mode: Mode;
}

export interface SessionRecord {
  ts: number;
  mode: Mode;
  topicId?: string;
  total: number;
  correct: number;
  durationMs: number;
}

export interface Settings {
  sessionSize: number;
  examMinutes: number;
  showTimer: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  sessionSize: 10,
  examMinutes: 90,
  showTimer: true,
};

export interface QuizItem {
  question: Question;
  /** Ordre de presentació: order[i] = índex original de l'opció mostrada en posició i. */
  order: number[];
}
