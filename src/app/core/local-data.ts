import { Injectable, inject } from '@angular/core';
import { CareStore } from './care-store';
import { CatStore } from './cat-store';
import { JournalStore } from './journal-store';
import { removeKey } from './local-store';
import { STREAKS_KEY } from './streaks';
import { LOCK_ACTIVE_KEY, LOCK_KEY, PIN_ASKED_KEY } from './app-lock';
import { CustomStore } from './custom-store';
import { CycleStore } from './cycle-store';
import { MedicationStore } from './medication-store';
import { MoodStore } from './mood-store';
import { PlanStore } from './plan-store';
import { RecoveryStore } from './recovery-store';
import { SleepStore } from './sleep-store';
import { SupportStore } from './support-store';
import { TrackerStore } from './tracker-store';

export const JOURNAL_DRAFT_KEY = 'rht.journal-draft.v1';
const LEGACY_KEYS = [
  'rht.owner.v1',
  'rht.dek.v1',
  'rht.remember.v1',
  'rht.two-step-offered.v1',
  'rht.last-backup.v1',
  STREAKS_KEY,
  LOCK_KEY,
  PIN_ASKED_KEY,
  LOCK_ACTIVE_KEY,
];

@Injectable({ providedIn: 'root' })
export class LocalData {
  private readonly stores = [
    inject(TrackerStore),
    inject(CareStore),
    inject(PlanStore),
    inject(JournalStore),
    inject(SupportStore),
    inject(MoodStore),
    inject(MedicationStore),
    inject(SleepStore),
    inject(CycleStore),
    inject(RecoveryStore),
    inject(CustomStore),
    inject(CatStore),
  ];

  clearAll(): void {
    for (const store of this.stores) store.clearLocal();
    removeKey(JOURNAL_DRAFT_KEY);
    for (const key of LEGACY_KEYS) removeKey(key);
  }
}
