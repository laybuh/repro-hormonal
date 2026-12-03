import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { RecoveryForm } from '../../shared/recovery-form';
import { RecoveryUpdateForm } from '../../shared/recovery-update-form';
import {
  Recovery as RecoveryItem,
  RecoveryInput,
  RecoveryStore,
  RecoveryUpdate,
  RecoveryUpdateInput,
  recoveryDates,
} from '../../core/recovery-store';
import { emotionLabel } from '../../core/mood-store';
import { longDate } from '../../core/date-keys';

@Component({
  selector: 'app-recovery',
  imports: [RouterLink, RecoveryForm, RecoveryUpdateForm, Cat],
  templateUrl: './recovery.html',
  styleUrl: './recovery.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Recovery {
  private readonly store = inject(RecoveryStore);

  protected readonly recoveries = this.store.recoveries;
  protected readonly editingId = signal<string | null>(null);
  protected readonly confirmingId = signal<string | null>(null);
  protected readonly addingTo = signal<string | null>(null);
  protected readonly editingUpdateId = signal<string | null>(null);
  protected readonly confirmingUpdateId = signal<string | null>(null);
  protected readonly longDate = longDate;
  protected readonly emotionLabel = emotionLabel;
  protected readonly recoveryDates = recoveryDates;

  protected updatesFor(id: string): RecoveryUpdate[] {
    return this.store.updatesByRecovery().get(id) ?? [];
  }

  protected inputOf(recovery: RecoveryItem): RecoveryInput {
    const { what, start, end, note } = recovery;
    return { what, start, end, note };
  }

  protected updateInputOf(item: RecoveryUpdate): RecoveryUpdateInput {
    const { date, feeling, note } = item;
    return { date, feeling, note };
  }

  protected add(recovery: RecoveryInput): void {
    this.store.add(recovery);
  }

  protected update(id: string, recovery: RecoveryInput): void {
    this.store.update(id, recovery);
    this.editingId.set(null);
  }

  protected remove(id: string): void {
    this.store.remove(id);
    this.confirmingId.set(null);
  }

  protected addUpdate(recoveryId: string, input: RecoveryUpdateInput): void {
    this.store.addUpdate(recoveryId, input);
    this.addingTo.set(null);
  }

  protected editUpdate(id: string, input: RecoveryUpdateInput): void {
    this.store.editUpdate(id, input);
    this.editingUpdateId.set(null);
  }

  protected removeUpdate(id: string): void {
    this.store.removeUpdate(id);
    this.confirmingUpdateId.set(null);
  }
}
