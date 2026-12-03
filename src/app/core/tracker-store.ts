import { Injectable, computed } from '@angular/core';
import { Collection } from './collection';
import { CheckIn, DayCell, FeelingLevel } from './tracker.models';
import { daysAgoKey, fromDateKey, todayKey } from './date-keys';

export type CheckInContent = Pick<CheckIn, 'feeling' | 'symptoms' | 'pain' | 'note'>;

const WEEKDAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const STRIP_LENGTH = 14;

export function buildStrip(entries: { date: string; feeling: FeelingLevel | null }[]): DayCell[] {
  const today = todayKey();
  const cells: DayCell[] = [];
  for (let offset = STRIP_LENGTH - 1; offset >= 0; offset--) {
    const key = daysAgoKey(offset);
    const onDay = entries.filter((entry) => entry.date === key);
    const rated = onDay.find((entry) => entry.feeling !== null);
    const date = fromDateKey(key);
    cells.push({
      date: key,
      weekdayInitial: WEEKDAY_INITIALS[date.getDay()],
      dayOfMonth: date.getDate(),
      isToday: key === today,
      feeling: rated?.feeling ?? null,
      logged: onDay.length > 0,
    });
  }
  return cells;
}

function normalize(entry: CheckIn): CheckIn {
  const feeling = entry.feeling === null && entry.flare ? 1 : entry.feeling;
  return { ...entry, pain: entry.pain ?? [], feeling, flare: feeling === 1 };
}

function hasEntry(entry: CheckIn): boolean {
  return (
    entry.feeling !== null ||
    entry.symptoms.length > 0 ||
    entry.pain.length > 0 ||
    entry.note.trim() !== ''
  );
}

@Injectable({ providedIn: 'root' })
export class TrackerStore {
  readonly collection = new Collection<CheckIn>('rht.check-ins.v1');

  readonly checkIns = computed(() =>
    this.collection
      .items()
      .map(normalize)
      .filter(hasEntry)
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)),
  );

  readonly recentDays = computed(() => buildStrip(this.checkIns()));

  add(date: string, content: CheckInContent): void {
    this.collection.create({ date, ...content, flare: content.feeling === 1 });
  }

  update(id: string, date: string, content: CheckInContent): void {
    this.collection.update(id, { date, ...content, flare: content.feeling === 1 });
  }

  remove(id: string): void {
    this.collection.remove(id);
  }

  clearLocal(): void {
    this.collection.clear();
  }
}
