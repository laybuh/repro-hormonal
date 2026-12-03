import { Injectable, inject, signal } from '@angular/core';
import { CareStore } from './care-store';
import { CatStore } from './cat-store';
import { Syncable } from './collection';
import { CustomStore } from './custom-store';
import { CycleStore } from './cycle-store';
import { JournalStore } from './journal-store';
import { MedicationStore } from './medication-store';
import { MoodStore } from './mood-store';
import { PlanStore } from './plan-store';
import { RecoveryStore } from './recovery-store';
import { SleepStore } from './sleep-store';
import { SupportStore } from './support-store';
import { TrackerStore } from './tracker-store';
import { readText, writeText } from './local-store';

const LAST_BACKUP_KEY = 'rht.last-backup.v1';
const REMIND_AFTER_DAYS = 14;

interface Section {
  name: string;
  all: () => Syncable[];
  merge: (items: Syncable[]) => void;
}

export interface ImportResult {
  added: number;
}

function looksLikeItem(value: unknown): value is Syncable {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item['id'] === 'string' && typeof item['updatedAt'] === 'string';
}

@Injectable({ providedIn: 'root' })
export class Backup {
  private readonly tracker = inject(TrackerStore);
  private readonly care = inject(CareStore);
  private readonly plan = inject(PlanStore);
  private readonly journal = inject(JournalStore);
  private readonly support = inject(SupportStore);
  private readonly mood = inject(MoodStore);
  private readonly medication = inject(MedicationStore);
  private readonly sleep = inject(SleepStore);
  private readonly cycle = inject(CycleStore);
  private readonly recovery = inject(RecoveryStore);
  private readonly custom = inject(CustomStore);
  private readonly cat = inject(CatStore);

  readonly lastBackup = signal<string | null>(readText(LAST_BACKUP_KEY));

  private readonly sections: Section[] = [
    this.section('check_ins', this.tracker.collection),
    this.section('visits', this.care.visitCollection),
    this.section('questions', this.care.questionCollection),
    this.section('symptoms', this.care.symptomCollection),
    this.section('places', this.care.placeCollection),
    this.section('plan', this.plan.collection),
    this.section('journal', this.journal.entryCollection),
    this.section('prompts', this.journal.promptCollection),
    this.section('support_pages', this.support.collection),
    this.section('mood', this.mood.entryCollection),
    this.section('feeling_words', this.mood.wordCollection),
    this.section('medications', this.medication.collection),
    this.section('cycles', this.cycle.collection),
    this.section('recoveries', this.recovery.collection),
    this.section('recovery_updates', this.recovery.updateCollection),
    this.section('custom_trackers', this.custom.trackerCollection),
    this.section('custom_entries', this.custom.entryCollection),
    this.section('cat', this.cat.collection),
    this.section('sleep', this.sleep.collection),
  ];

  private section(
    name: string,
    collection: { all: () => any[]; merge: (items: any[]) => void },
  ): Section {
    return { name, all: () => collection.all(), merge: (items) => collection.merge(items) };
  }

  needsReminder(): boolean {
    const last = this.lastBackup();
    if (!last) return true;
    const days = (Date.now() - new Date(last).getTime()) / 86_400_000;
    return days >= REMIND_AFTER_DAYS;
  }

  exportFile(): void {
    const file = {
      app: 'orbitr',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: Object.fromEntries(
        this.sections.map((section) => [
          section.name,
          section.all().filter((item) => !item.deleted),
        ]),
      ),
    };
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `orbitr-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    const now = new Date().toISOString();
    writeText(LAST_BACKUP_KEY, now);
    this.lastBackup.set(now);
  }

  importText(text: string): ImportResult | null {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return null;
    }
    if (!parsed || typeof parsed !== 'object') return null;
    const file = parsed as Record<string, unknown>;
    const data = file['data'];
    if (file['app'] !== 'orbitr' || !data || typeof data !== 'object') return null;

    let added = 0;
    for (const section of this.sections) {
      const incoming = (data as Record<string, unknown>)[section.name];
      if (!Array.isArray(incoming)) continue;
      const items = incoming.filter(looksLikeItem);
      const known = new Set(section.all().map((item) => item.id));
      added += items.filter((item) => !known.has(item.id)).length;
      section.merge(items);
    }
    return { added };
  }
}

export async function keepDataOnDevice(): Promise<void> {
  try {
    if (navigator.storage?.persisted && !(await navigator.storage.persisted())) {
      await navigator.storage.persist?.();
    }
  } catch {
    return;
  }
}
