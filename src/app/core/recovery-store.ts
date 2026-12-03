import { Injectable, computed } from '@angular/core';
import { Collection, Syncable } from './collection';
import { daysBetween, longDate } from './date-keys';
import { FeelingLevel } from './tracker.models';

export interface Recovery extends Syncable {
  what: string;
  start: string;
  end: string;
  note: string;
}

export interface RecoveryUpdate extends Syncable {
  recoveryId: string;
  date: string;
  feeling: FeelingLevel | null;
  note: string;
}

export type RecoveryInput = Pick<Recovery, 'what' | 'start' | 'end' | 'note'>;
export type RecoveryUpdateInput = Pick<RecoveryUpdate, 'date' | 'feeling' | 'note'>;

export function recoveryDates(recovery: Pick<Recovery, 'start' | 'end'>): string {
  if (!recovery.start && !recovery.end) return '';
  if (!recovery.end) return `Since ${longDate(recovery.start)}`;
  if (!recovery.start) return `Until ${longDate(recovery.end)}`;
  const length = daysBetween(recovery.start, recovery.end) + 1;
  return `${longDate(recovery.start)} to ${longDate(recovery.end)} (${length} ${length === 1 ? 'day' : 'days'})`;
}

@Injectable({ providedIn: 'root' })
export class RecoveryStore {
  readonly collection = new Collection<Recovery>('rht.recoveries.v1');
  readonly updateCollection = new Collection<RecoveryUpdate>('rht.recovery-updates.v1');

  readonly recoveries = computed(() =>
    [...this.collection.items()].sort(
      (a, b) =>
        (b.start || b.updatedAt).localeCompare(a.start || a.updatedAt) ||
        b.updatedAt.localeCompare(a.updatedAt),
    ),
  );

  readonly updates = computed(() =>
    [...this.updateCollection.items()].sort(
      (a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt),
    ),
  );

  readonly updatesByRecovery = computed(() => {
    const grouped = new Map<string, RecoveryUpdate[]>();
    for (const update of this.updates()) {
      grouped.set(update.recoveryId, [...(grouped.get(update.recoveryId) ?? []), update]);
    }
    return grouped;
  });

  add(input: RecoveryInput): void {
    this.collection.create(input);
  }

  update(id: string, input: RecoveryInput): void {
    this.collection.update(id, input);
  }

  remove(id: string): void {
    for (const update of this.updatesByRecovery().get(id) ?? []) {
      this.updateCollection.remove(update.id);
    }
    this.collection.remove(id);
  }

  addUpdate(recoveryId: string, input: RecoveryUpdateInput): void {
    this.updateCollection.create({ recoveryId, ...input });
  }

  editUpdate(id: string, input: RecoveryUpdateInput): void {
    this.updateCollection.update(id, input);
  }

  removeUpdate(id: string): void {
    this.updateCollection.remove(id);
  }

  clearLocal(): void {
    this.collection.clear();
    this.updateCollection.clear();
  }
}
