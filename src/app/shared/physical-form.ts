import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CareStore } from '../core/care-store';
import { todayKey } from '../core/date-keys';
import { CheckInContent } from '../core/tracker-store';
import { FEELING_OPTIONS, FeelingLevel } from '../core/tracker.models';
import { ListWord, WordList } from './word-list';

export interface PhysicalSave {
  date: string;
  content: CheckInContent;
}

function empty(): CheckInContent {
  return { feeling: null, symptoms: [], pain: [], note: '' };
}

function withMissing(saved: ListWord[], chosen: string[]): ListWord[] {
  const known = new Set(saved.map((item) => item.name));
  const missing = chosen
    .filter((name) => !known.has(name))
    .map((name) => ({ id: `entry:${name}`, name }));
  return [...saved, ...missing];
}

@Component({
  selector: 'app-physical-form',
  imports: [WordList],
  templateUrl: './physical-form.html',
  styleUrl: './physical-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhysicalForm implements OnInit {
  protected readonly care = inject(CareStore);

  readonly initial = input<CheckInContent>(empty());
  readonly initialDate = input('');
  readonly idPrefix = input.required<string>();
  readonly submitLabel = input('Save entry');
  readonly cancellable = input(false);
  readonly clearAfterSave = input(false);

  readonly saved = output<PhysicalSave>();
  readonly cancelled = output<void>();

  protected readonly today = todayKey();
  protected readonly feelingOptions = FEELING_OPTIONS;
  private readonly symptomList = viewChild.required<WordList>('symptomList');
  private readonly placeList = viewChild.required<WordList>('placeList');

  protected readonly date = signal('');
  protected readonly draft = signal<CheckInContent>(empty());

  protected readonly placeNames = computed(() => this.draft().pain.map((mark) => mark.area));
  protected readonly mySymptoms = computed(() =>
    withMissing(this.care.symptoms(), this.draft().symptoms),
  );
  protected readonly myPlaces = computed(() => withMissing(this.care.places(), this.placeNames()));
  protected readonly pendingSymptom = signal('');
  protected readonly pendingPlace = signal('');
  protected readonly canSave = computed(() => {
    const content = this.draft();
    return (
      content.feeling !== null ||
      content.symptoms.length > 0 ||
      content.pain.length > 0 ||
      content.note.trim() !== '' ||
      this.pendingSymptom().trim() !== '' ||
      this.pendingPlace().trim() !== ''
    );
  });

  ngOnInit(): void {
    this.date.set(this.initialDate());
    this.draft.set({ ...this.initial() });
  }

  protected setFeeling(level: FeelingLevel): void {
    this.draft.update((current) => ({
      ...current,
      feeling: current.feeling === level ? null : level,
    }));
  }

  protected toggleSymptom(name: string): void {
    this.draft.update((current) => ({
      ...current,
      symptoms: current.symptoms.includes(name)
        ? current.symptoms.filter((item) => item !== name)
        : [...current.symptoms, name],
    }));
  }

  protected addSymptom(name: string): void {
    this.care.addSymptom(name);
    const match = this.care
      .symptoms()
      .find((item) => item.name.toLowerCase() === name.toLowerCase());
    const chosen = match?.name ?? name;
    this.draft.update((current) =>
      current.symptoms.includes(chosen)
        ? current
        : { ...current, symptoms: [...current.symptoms, chosen] },
    );
  }

  protected deleteSymptom(id: string): void {
    const name = this.mySymptoms().find((item) => item.id === id)?.name;
    this.care.removeSymptom(id);
    if (name) {
      this.draft.update((current) => ({
        ...current,
        symptoms: current.symptoms.filter((item) => item !== name),
      }));
    }
  }

  protected togglePlace(name: string): void {
    this.draft.update((current) => ({
      ...current,
      pain: current.pain.some((mark) => mark.area === name)
        ? current.pain.filter((mark) => mark.area !== name)
        : [...current.pain, { area: name, intensity: null }],
    }));
  }

  protected addPlace(name: string): void {
    this.care.addPlace(name);
    const match = this.care.places().find((item) => item.name.toLowerCase() === name.toLowerCase());
    const chosen = match?.name ?? name;
    this.draft.update((current) =>
      current.pain.some((mark) => mark.area === chosen)
        ? current
        : { ...current, pain: [...current.pain, { area: chosen, intensity: null }] },
    );
  }

  protected deletePlace(id: string): void {
    const name = this.myPlaces().find((item) => item.id === id)?.name;
    this.care.removePlace(id);
    if (name) {
      this.draft.update((current) => ({
        ...current,
        pain: current.pain.filter((mark) => mark.area !== name),
      }));
    }
  }

  protected setNote(text: string): void {
    this.draft.update((current) => ({ ...current, note: text }));
  }

  protected save(): void {
    const symptom = this.symptomList().takePending();
    if (symptom) this.addSymptom(symptom);
    const place = this.placeList().takePending();
    if (place) this.addPlace(place);

    const date = this.date() && this.date() <= this.today ? this.date() : this.today;
    this.saved.emit({ date, content: this.draft() });
    if (this.clearAfterSave()) {
      this.date.set('');
      this.draft.set(empty());
    }
  }
}
