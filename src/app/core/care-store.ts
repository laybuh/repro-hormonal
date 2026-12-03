import { Injectable, computed } from '@angular/core';
import { Collection } from './collection';
import { DoctorVisit, NoteKind, Question, Symptom } from './tracker.models';

export type VisitInput = Pick<DoctorVisit, 'date' | 'provider' | 'specialty' | 'said' | 'tests'>;

@Injectable({ providedIn: 'root' })
export class CareStore {
  readonly visitCollection = new Collection<DoctorVisit>('rht.visits.v1');
  readonly questionCollection = new Collection<Question>('rht.questions.v1');
  readonly symptomCollection = new Collection<Symptom>('rht.symptoms.v1', true);
  readonly placeCollection = new Collection<Symptom>('rht.places.v1', true);

  readonly visits = computed(() =>
    [...this.visitCollection.items()].sort(
      (a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt),
    ),
  );

  readonly notes = this.questionCollection.items;
  readonly questions = computed(() => this.notes().filter((item) => item.kind !== 'topic'));
  readonly topics = computed(() => this.notes().filter((item) => item.kind === 'topic'));

  readonly symptoms = this.symptomCollection.items;
  readonly places = this.placeCollection.items;

  addVisit(input: VisitInput): void {
    this.visitCollection.create(input);
  }

  updateVisit(id: string, input: VisitInput): void {
    this.visitCollection.update(id, input);
  }

  removeVisit(id: string): void {
    this.visitCollection.remove(id);
  }

  addNote(text: string, kind: NoteKind): void {
    const clean = text.trim();
    if (clean) this.questionCollection.create({ text: clean, kind, asked: false });
  }

  setQuestionAsked(id: string, asked: boolean): void {
    this.questionCollection.update(id, { asked });
  }

  removeQuestion(id: string): void {
    this.questionCollection.remove(id);
  }

  addSymptom(name: string): void {
    const clean = name.trim();
    if (!clean) return;
    const exists = this.symptoms().some((item) => item.name.toLowerCase() === clean.toLowerCase());
    if (!exists) this.symptomCollection.create({ name: clean });
  }

  removeSymptom(id: string): void {
    this.symptomCollection.remove(id);
  }

  addPlace(name: string): void {
    const clean = name.trim();
    if (!clean) return;
    const exists = this.places().some((item) => item.name.toLowerCase() === clean.toLowerCase());
    if (!exists) this.placeCollection.create({ name: clean });
  }

  removePlace(id: string): void {
    this.placeCollection.remove(id);
  }

  clearLocal(): void {
    this.visitCollection.clear();
    this.questionCollection.clear();
    this.symptomCollection.clear();
    this.placeCollection.clear();
  }
}
