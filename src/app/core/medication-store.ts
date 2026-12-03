import { Injectable, computed } from '@angular/core';
import { Collection, Syncable } from './collection';

export interface Medication extends Syncable {
  name: string;
  dose: string;
  schedule: string;
  started: string;
  note: string;
}

export type MedicationInput = Pick<Medication, 'name' | 'dose' | 'schedule' | 'started' | 'note'>;

@Injectable({ providedIn: 'root' })
export class MedicationStore {
  readonly collection = new Collection<Medication>('rht.medications.v1');

  readonly medications = computed(() =>
    [...this.collection.items()].sort(
      (a, b) => b.started.localeCompare(a.started) || a.name.localeCompare(b.name),
    ),
  );

  add(input: MedicationInput): void {
    this.collection.create(input);
  }

  update(id: string, input: MedicationInput): void {
    this.collection.update(id, input);
  }

  remove(id: string): void {
    this.collection.remove(id);
  }

  clearLocal(): void {
    this.collection.clear();
  }
}
