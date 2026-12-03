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
import { CycleInput } from '../core/cycle-store';
import { todayKey } from '../core/date-keys';
import { MoodStore } from '../core/mood-store';
import { ListWord, WordList } from './word-list';

type TagField = 'symptoms' | 'places' | 'emotions';

function empty(): CycleInput {
  return { start: '', end: '', symptoms: [], places: [], emotions: [], note: '' };
}

function withMissing(saved: ListWord[], chosen: string[]): ListWord[] {
  const known = new Set(saved.map((item) => item.name));
  const missing = chosen
    .filter((name) => !known.has(name))
    .map((name) => ({ id: `entry:${name}`, name }));
  return [...saved, ...missing];
}

@Component({
  selector: 'app-cycle-form',
  imports: [WordList],
  templateUrl: './cycle-form.html',
  styleUrl: './cycle-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CycleForm implements OnInit {
  private readonly care = inject(CareStore);
  private readonly mood = inject(MoodStore);

  readonly initial = input<CycleInput>(empty());
  readonly idPrefix = input.required<string>();
  readonly submitLabel = input('Save entry');
  readonly cancellable = input(false);
  readonly clearAfterSave = input(false);

  readonly saved = output<CycleInput>();
  readonly cancelled = output<void>();

  private readonly symptomList = viewChild.required<WordList>('symptomList');
  private readonly placeList = viewChild.required<WordList>('placeList');
  private readonly emotionList = viewChild.required<WordList>('emotionList');

  protected readonly today = todayKey();
  protected readonly draft = signal<CycleInput>(empty());
  protected readonly pendingSymptom = signal('');
  protected readonly pendingPlace = signal('');
  protected readonly pendingEmotion = signal('');

  protected readonly mySymptoms = computed(() =>
    withMissing(this.care.symptoms(), this.draft().symptoms),
  );
  protected readonly myPlaces = computed(() =>
    withMissing(this.care.places(), this.draft().places),
  );
  protected readonly myEmotions = computed(() =>
    withMissing(this.mood.words(), this.draft().emotions),
  );

  protected readonly canSave = computed(() => {
    const entry = this.draft();
    const start = entry.start || this.today;
    return !entry.end || entry.end >= start;
  });

  ngOnInit(): void {
    this.draft.set({ ...empty(), ...this.initial() });
  }

  protected set(field: 'start' | 'end' | 'note', value: string): void {
    this.draft.update((current) => ({ ...current, [field]: value }));
  }

  protected toggle(field: TagField, name: string): void {
    this.draft.update((current) => ({
      ...current,
      [field]: current[field].includes(name)
        ? current[field].filter((item) => item !== name)
        : [...current[field], name],
    }));
  }

  private include(field: TagField, saved: ListWord[], name: string): void {
    const match = saved.find((item) => item.name.toLowerCase() === name.toLowerCase());
    const chosen = match?.name ?? name;
    this.draft.update((current) =>
      current[field].includes(chosen)
        ? current
        : { ...current, [field]: [...current[field], chosen] },
    );
  }

  private exclude(field: TagField, name: string | undefined): void {
    if (!name) return;
    this.draft.update((current) => ({
      ...current,
      [field]: current[field].filter((item) => item !== name),
    }));
  }

  protected addSymptom(name: string): void {
    this.care.addSymptom(name);
    this.include('symptoms', this.care.symptoms(), name);
  }

  protected deleteSymptom(id: string): void {
    const name = this.mySymptoms().find((item) => item.id === id)?.name;
    this.care.removeSymptom(id);
    this.exclude('symptoms', name);
  }

  protected addPlace(name: string): void {
    this.care.addPlace(name);
    this.include('places', this.care.places(), name);
  }

  protected deletePlace(id: string): void {
    const name = this.myPlaces().find((item) => item.id === id)?.name;
    this.care.removePlace(id);
    this.exclude('places', name);
  }

  protected addEmotion(name: string): void {
    this.mood.addWord(name);
    this.include('emotions', this.mood.words(), name);
  }

  protected deleteEmotion(id: string): void {
    const name = this.myEmotions().find((item) => item.id === id)?.name;
    this.mood.removeWord(id);
    this.exclude('emotions', name);
  }

  protected save(): void {
    const symptom = this.symptomList().takePending();
    if (symptom) this.addSymptom(symptom);
    const place = this.placeList().takePending();
    if (place) this.addPlace(place);
    const emotion = this.emotionList().takePending();
    if (emotion) this.addEmotion(emotion);

    const entry = this.draft();
    this.saved.emit({
      ...entry,
      start: entry.start && entry.start <= this.today ? entry.start : this.today,
      note: entry.note.trim(),
    });
    if (this.clearAfterSave()) this.draft.set(empty());
  }
}
