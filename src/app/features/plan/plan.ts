import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { CrisisLine } from '../../shared/crisis-line';
import { downloadPdf, textDoc } from '../../core/summary-pdf';
import { PLAN_SECTIONS, Plan as PlanRecord, PlanKey, PlanStore } from '../../core/plan-store';

@Component({
  selector: 'app-plan',
  imports: [RouterLink, CrisisLine, Cat],
  template: `
    <main class="ui-page">
      <a class="ui-back" routerLink="/dashboard">Back to your dashboard</a>

      <header>
        <app-cat pose="sleep" says="is by your side." />
        <h1 class="ui-title">My plan for rough days</h1>
        <p class="ui-lede">Write this when you're feeling okay, so it's here when you're not.</p>
      </header>

      @if (editing()) {
        <form class="ui-card" (submit)="$event.preventDefault()">
          @for (section of sections; track section.key) {
            <div class="ui-field">
              <label [for]="'plan-' + section.key">{{ section.label }}</label>
              <textarea
                [id]="'plan-' + section.key"
                class="ui-textarea"
                [value]="draft()[section.key] ?? ''"
                (input)="setSection(section.key, $any($event.target).value)"
              ></textarea>
            </div>
          }

          <div class="ui-actions">
            <button type="button" class="ui-btn" [disabled]="!dirty()" (click)="save()">
              Save
            </button>
            @if (hasContent()) {
              <button type="button" class="ui-btn ui-btn--plain" (click)="cancel()">Cancel</button>
            }
          </div>
        </form>
      } @else {
        <section class="ui-card" aria-label="Your plan">
          @for (section of filled(); track section.key) {
            <div>
              <h2 class="ui-card__title">{{ section.label }}</h2>
              <p class="ui-read">{{ saved()[section.key] }}</p>
            </div>
          }

          <div class="ui-actions">
            <button type="button" class="ui-btn" (click)="edit()">Edit</button>
            <button type="button" class="ui-btn ui-btn--plain" (click)="savePdf()">
              Save as PDF
            </button>
          </div>
        </section>

        <app-crisis-line />
      }

      <p class="ui-status" role="status" aria-live="polite">{{ status() }}</p>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Plan {
  private readonly store = inject(PlanStore);

  protected readonly sections = PLAN_SECTIONS;
  protected readonly hasContent = this.store.hasContent;
  protected readonly saved = computed<PlanRecord['sections']>(
    () => this.store.plan()?.sections ?? {},
  );

  protected readonly mode = signal<'edit' | 'view' | null>(null);
  protected readonly editing = computed(
    () => (this.mode() ?? (this.hasContent() ? 'view' : 'edit')) === 'edit',
  );

  protected readonly draft = signal<PlanRecord['sections']>({});
  protected readonly dirty = signal(false);
  protected readonly status = signal('');

  protected readonly filled = computed(() =>
    PLAN_SECTIONS.filter((section) => (this.saved()[section.key] ?? '').trim() !== ''),
  );

  constructor() {
    effect(() => {
      const sections = this.saved();
      if (!untracked(this.dirty)) this.draft.set({ ...sections });
    });
  }

  protected setSection(key: PlanKey, value: string): void {
    this.draft.update((current) => ({ ...current, [key]: value }));
    this.dirty.set(true);
    this.status.set('Not saved yet.');
  }

  protected edit(): void {
    this.draft.set({ ...this.saved() });
    this.dirty.set(false);
    this.status.set('');
    this.mode.set('edit');
  }

  protected save(): void {
    this.store.save(this.draft());
    this.dirty.set(false);
    this.status.set('Saved.');
    if (this.hasContent()) this.mode.set('view');
  }

  protected cancel(): void {
    this.dirty.set(false);
    this.draft.set({ ...this.saved() });
    this.status.set('');
    this.mode.set('view');
  }

  protected async savePdf(): Promise<void> {
    const sections = this.saved();
    const doc = textDoc(
      'My plan for rough days',
      '',
      PLAN_SECTIONS.map(({ key, label }) => ({ heading: label, text: sections[key] ?? '' })),
    );
    try {
      await downloadPdf(doc, 'my-plan-for-rough-days.pdf');
      this.status.set('Saved to your device.');
    } catch {
      this.status.set('The PDF could not be made. Nothing was lost.');
    }
  }
}
