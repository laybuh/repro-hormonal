export type FeelingLevel = 1 | 2 | 3 | 4 | 5;

export interface FeelingOption {
  level: FeelingLevel;
  label: string;
  meaning: string;
}

export const FEELING_OPTIONS: readonly FeelingOption[] = [
  { level: 1, label: 'Rough', meaning: 'Today took everything I had' },
  { level: 2, label: 'Heavy', meaning: 'Hard, but I got through it' },
  { level: 3, label: 'Okay', meaning: 'Somewhere in the middle' },
  { level: 4, label: 'Steady', meaning: 'My body felt manageable' },
  { level: 5, label: 'Good', meaning: 'A lighter day' },
];

export type PainIntensity = 1 | 2 | 3;

export const PAIN_INTENSITIES: readonly { level: PainIntensity; label: string }[] = [
  { level: 1, label: 'Light' },
  { level: 2, label: 'Medium' },
  { level: 3, label: 'Strong' },
];

export interface PainMark {
  area: string;
  intensity: PainIntensity | null;
}

export function painLabel(mark: PainMark): string {
  const strength = PAIN_INTENSITIES.find((option) => option.level === mark.intensity);
  return strength ? `${mark.area} (${strength.label.toLowerCase()})` : mark.area;
}

export function feelingLabel(level: FeelingLevel | null): string {
  const option = FEELING_OPTIONS.find((item) => item.level === level);
  return option ? `${option.level} · ${option.label}` : '';
}

export interface CheckIn {
  id: string;
  date: string;
  feeling: FeelingLevel | null;
  flare: boolean;
  symptoms: string[];
  pain: PainMark[];
  note: string;
  updatedAt: string;
  deleted?: boolean;
}

export interface DoctorVisit {
  id: string;
  date: string;
  provider: string;
  specialty: string;
  said: string;
  tests: string;
  updatedAt: string;
  deleted?: boolean;
}

export type NoteKind = 'question' | 'topic';

export interface Question {
  id: string;
  text: string;
  kind?: NoteKind;
  asked: boolean;
  updatedAt: string;
  deleted?: boolean;
}

export interface Symptom {
  id: string;
  name: string;
  updatedAt: string;
  deleted?: boolean;
}

export interface DayCell {
  date: string;
  weekdayInitial: string;
  dayOfMonth: number;
  isToday: boolean;
  feeling: FeelingLevel | null;
  logged: boolean;
}
