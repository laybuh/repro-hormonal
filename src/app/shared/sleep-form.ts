import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { todayKey } from '../core/date-keys';
import { EMOTION_OPTIONS } from '../core/mood-store';
import { SleepInput } from '../core/sleep-store';
import { FeelingLevel } from '../core/tracker.models';

function empty(): SleepInput {
  return { date: '', bedtime: '', wake: '', quality: null, note: '' };
}

@Component({
  selector: 'app-sleep-form',
  templateUrl: './sleep-form.html',
  styleUrl: './sleep-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SleepForm implements OnInit {
  readonly initial = input<SleepInput>(empty());
  readonly idPrefix = input.required<string>();
  readonly submitLabel = input('Save entry');
  readonly cancellable = input(false);
  readonly clearAfterSave = input(false);

  readonly saved = output<SleepInput>();
  readonly cancelled = output<void>();

  protected readonly today = todayKey();
  protected readonly qualityOptions = EMOTION_OPTIONS;
  protected readonly draft = signal<SleepInput>(empty());
  protected readonly canSave = computed(() => {
    const entry = this.draft();
    return !!(entry.bedtime || entry.wake || entry.quality !== null || entry.note.trim());
  });

  ngOnInit(): void {
    this.draft.set({ ...this.initial() });
  }

  protected set(field: 'date' | 'bedtime' | 'wake' | 'note', value: string): void {
    this.draft.update((current) => ({ ...current, [field]: value }));
  }

  protected openPicker(event: Event): void {
    const field = event.target as HTMLInputElement;
    try {
      field.showPicker();
    } catch {}
  }

  protected setQuality(level: FeelingLevel): void {
    this.draft.update((current) => ({
      ...current,
      quality: current.quality === level ? null : level,
    }));
  }

  protected save(): void {
    const entry = this.draft();
    this.saved.emit({
      date: entry.date && entry.date <= this.today ? entry.date : this.today,
      bedtime: entry.bedtime,
      wake: entry.wake,
      quality: entry.quality,
      note: entry.note.trim(),
    });
    if (this.clearAfterSave()) this.draft.set(empty());
  }
}
