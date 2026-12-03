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
import { todayKey } from '../core/date-keys';
import { EMOTION_OPTIONS, MoodContent, MoodStore } from '../core/mood-store';
import { FeelingLevel } from '../core/tracker.models';
import { WordList } from './word-list';

export interface EmotionalSave {
  date: string;
  content: MoodContent;
}

function empty(): MoodContent {
  return { feeling: null, words: [], note: '' };
}

@Component({
  selector: 'app-emotional-form',
  imports: [WordList],
  templateUrl: './emotional-form.html',
  styleUrl: './emotional-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmotionalForm implements OnInit {
  protected readonly mood = inject(MoodStore);

  readonly initial = input<MoodContent>(empty());
  readonly initialDate = input('');
  readonly idPrefix = input.required<string>();
  readonly submitLabel = input('Save entry');
  readonly cancellable = input(false);
  readonly clearAfterSave = input(false);

  readonly saved = output<EmotionalSave>();
  readonly cancelled = output<void>();

  protected readonly today = todayKey();
  protected readonly emotionOptions = EMOTION_OPTIONS;
  protected readonly myWords = this.mood.words;

  protected readonly date = signal('');
  private readonly wordList = viewChild.required(WordList);

  protected readonly draft = signal<MoodContent>(empty());
  protected readonly pendingWord = signal('');
  protected readonly canSave = computed(() => {
    const content = this.draft();
    return (
      content.feeling !== null ||
      content.words.length > 0 ||
      content.note.trim() !== '' ||
      this.pendingWord().trim() !== ''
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

  protected toggleWord(name: string): void {
    this.draft.update((current) => ({
      ...current,
      words: current.words.includes(name)
        ? current.words.filter((item) => item !== name)
        : [...current.words, name],
    }));
  }

  protected addWord(name: string): void {
    this.mood.addWord(name);
    const match = this.mood.words().find((item) => item.name.toLowerCase() === name.toLowerCase());
    const chosen = match?.name ?? name;
    this.draft.update((current) =>
      current.words.includes(chosen) ? current : { ...current, words: [...current.words, chosen] },
    );
  }

  protected deleteWord(id: string): void {
    const name = this.mood.words().find((item) => item.id === id)?.name;
    this.mood.removeWord(id);
    if (name) {
      this.draft.update((current) => ({
        ...current,
        words: current.words.filter((item) => item !== name),
      }));
    }
  }

  protected setNote(text: string): void {
    this.draft.update((current) => ({ ...current, note: text }));
  }

  protected save(): void {
    const word = this.wordList().takePending();
    if (word) this.addWord(word);

    const date = this.date() && this.date() <= this.today ? this.date() : this.today;
    this.saved.emit({ date, content: this.draft() });
    if (this.clearAfterSave()) {
      this.date.set('');
      this.draft.set(empty());
    }
  }
}
