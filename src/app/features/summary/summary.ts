import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { CareStore } from '../../core/care-store';
import { todayKey } from '../../core/date-keys';
import { JournalStore } from '../../core/journal-store';
import { CustomStore } from '../../core/custom-store';
import { CycleStore } from '../../core/cycle-store';
import { MedicationStore } from '../../core/medication-store';
import { MoodStore } from '../../core/mood-store';
import { PlanStore } from '../../core/plan-store';
import { RecoveryStore } from '../../core/recovery-store';
import { SleepStore } from '../../core/sleep-store';
import { SupportStore } from '../../core/support-store';
import { SummaryOptions, buildSummary } from '../../core/summary';
import { downloadPdf } from '../../core/summary-pdf';
import { TrackerStore } from '../../core/tracker-store';

type Include = Exclude<keyof SummaryOptions, 'days'>;

@Component({
  selector: 'app-summary',
  imports: [RouterLink, Cat],
  templateUrl: './summary.html',
  styleUrl: './summary.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Summary {
  private readonly tracker = inject(TrackerStore);
  private readonly care = inject(CareStore);
  private readonly mood = inject(MoodStore);
  private readonly journal = inject(JournalStore);
  private readonly plan = inject(PlanStore);
  private readonly support = inject(SupportStore);
  private readonly medication = inject(MedicationStore);
  private readonly sleep = inject(SleepStore);
  private readonly cycle = inject(CycleStore);
  private readonly recovery = inject(RecoveryStore);
  private readonly custom = inject(CustomStore);

  protected readonly choices: { key: Include; label: string }[] = [
    { key: 'roughDays', label: 'Rough days' },
    { key: 'symptoms', label: 'Symptoms logged most often' },
    { key: 'pain', label: 'Where it hurt' },
    { key: 'notes', label: 'My notes from physical wellbeing' },
    { key: 'mood', label: 'Emotional wellbeing' },
    { key: 'sleep', label: 'Sleep' },
    { key: 'cycles', label: 'Cycles' },
    { key: 'recovery', label: 'Recovery' },
    { key: 'medications', label: 'My medications' },
    { key: 'journal', label: 'Journal entries' },
    { key: 'visits', label: 'Visits' },
    { key: 'questions', label: 'Questions and things I want to bring up' },
    { key: 'plan', label: 'My plan for rough days' },
    { key: 'support', label: 'How to support me' },
    { key: 'custom', label: 'My own trackers' },
  ];

  protected readonly options = signal<SummaryOptions>({
    days: 30,
    roughDays: true,
    symptoms: true,
    pain: true,
    notes: false,
    mood: false,
    sleep: false,
    cycles: true,
    recovery: true,
    custom: false,
    medications: true,
    journal: false,
    visits: true,
    questions: false,
    plan: false,
    support: false,
  });

  protected readonly anyChosen = computed(() =>
    this.choices.some((item) => this.options()[item.key]),
  );
  protected readonly busy = signal(false);
  protected readonly message = signal('');

  protected setDays(days: 30 | 90 | 'all'): void {
    this.options.update((current) => ({ ...current, days }));
  }

  protected toggle(key: Include, checked: boolean): void {
    this.options.update((current) => ({ ...current, [key]: checked }));
  }

  protected async make(): Promise<void> {
    this.busy.set(true);
    this.message.set('');

    try {
      const summary = buildSummary(this.options(), {
        checkIns: this.tracker.checkIns(),
        moods: this.mood.entries(),
        sleep: this.sleep.entries(),
        cycles: this.cycle.entries(),
        recoveries: this.recovery.recoveries(),
        recoveryUpdates: this.recovery.updates(),
        customTrackers: this.custom.trackers(),
        customEntries: this.custom.entries(),
        medications: this.medication.medications(),
        journal: this.journal.entries(),
        visits: this.care.visits(),
        questions: this.care.notes(),
        plan: this.plan.plan(),
        support: this.support.pages(),
      });
      await downloadPdf(summary, `summary-${todayKey()}.pdf`);
      this.message.set('Saved to your device.');
    } catch {
      this.message.set('The PDF could not be made. Nothing was lost, so you can try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
