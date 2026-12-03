import { CustomEntry, CustomTracker, entryTimes } from './custom-store';
import { CycleEntry, cycleDates } from './cycle-store';
import { daysAgoKey, longDate, toDateKey, todayKey } from './date-keys';
import { JournalEntry } from './journal-store';
import { Medication } from './medication-store';
import { MoodEntry, emotionLabel } from './mood-store';
import { PLAN_SECTIONS, Plan } from './plan-store';
import { Recovery, RecoveryUpdate, recoveryDates } from './recovery-store';
import { SleepEntry, sleepTimes } from './sleep-store';
import { SUPPORT_SECTIONS, SupportPage } from './support-store';
import { CheckIn, DoctorVisit, PAIN_INTENSITIES, Question } from './tracker.models';

export interface SummaryOptions {
  days: 30 | 90 | 'all';
  roughDays: boolean;
  symptoms: boolean;
  pain: boolean;
  notes: boolean;
  mood: boolean;
  sleep: boolean;
  cycles: boolean;
  recovery: boolean;
  custom: boolean;
  medications: boolean;
  journal: boolean;
  visits: boolean;
  questions: boolean;
  plan: boolean;
  support: boolean;
}

export interface SummaryData {
  checkIns: CheckIn[];
  moods: MoodEntry[];
  sleep: SleepEntry[];
  cycles: CycleEntry[];
  recoveries: Recovery[];
  recoveryUpdates: RecoveryUpdate[];
  customTrackers: CustomTracker[];
  customEntries: CustomEntry[];
  medications: Medication[];
  journal: JournalEntry[];
  visits: DoctorVisit[];
  questions: Question[];
  plan: Plan | null;
  support: SupportPage[];
}

export interface SummaryLine {
  text: string;
  detail?: boolean;
}

export interface SummarySection {
  heading: string;
  lines: SummaryLine[];
}

export interface SummaryDoc {
  title: string;
  range: string;
  sections: SummarySection[];
}

const MAX_SYMPTOMS = 10;

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export function buildSummary(options: SummaryOptions, data: SummaryData): SummaryDoc {
  const { checkIns, visits, questions } = data;
  const from = options.days === 'all' ? '0000-01-01' : daysAgoKey(options.days - 1);
  const to = todayKey();
  const inRange = (date: string) => date >= from && date <= to;

  const entries = checkIns.filter((entry) => inRange(entry.date));
  const sections: SummarySection[] = [];

  if (options.roughDays) {
    const rough = [
      ...new Set(entries.filter((entry) => entry.flare).map((entry) => entry.date)),
    ].sort();
    sections.push({
      heading: 'Rough days',
      lines: rough.length
        ? [
            { text: `${plural(rough.length, 'day', 'days')} logged as rough.` },
            ...rough.map((date) => ({ text: longDate(date), detail: true })),
          ]
        : [{ text: 'No rough days logged in this period.' }],
    });
  }

  if (options.symptoms) {
    const counts = new Map<string, number>();
    for (const entry of entries) {
      for (const symptom of new Set(entry.symptoms)) {
        counts.set(symptom, (counts.get(symptom) ?? 0) + 1);
      }
    }
    const ranked = [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, MAX_SYMPTOMS);

    sections.push({
      heading: 'Symptoms logged most often',
      lines: ranked.length
        ? ranked.map(([name, days]) => ({
            text: `${name}: ${days} of ${plural(entries.length, 'check-in', 'check-ins')}`,
          }))
        : [{ text: 'No symptoms logged in this period.' }],
    });
  }

  if (options.pain) {
    const byArea = new Map<string, { days: number; strongest: number }>();
    for (const entry of entries) {
      for (const mark of entry.pain) {
        const key = mark.area.trim().toLowerCase();
        const current = byArea.get(key) ?? { days: 0, strongest: 0 };
        byArea.set(key, {
          days: current.days + 1,
          strongest: Math.max(current.strongest, mark.intensity ?? 0),
        });
      }
    }
    const ranked = [...byArea.entries()].sort(
      (a, b) => b[1].days - a[1].days || a[0].localeCompare(b[0]),
    );

    sections.push({
      heading: 'Where it hurt',
      lines: ranked.length
        ? ranked.map(([area, info]) => {
            const strongest = PAIN_INTENSITIES.find((option) => option.level === info.strongest);
            const suffix = strongest ? `, strongest: ${strongest.label.toLowerCase()}` : '';
            const label = area.charAt(0).toUpperCase() + area.slice(1);
            return { text: `${label}: ${plural(info.days, 'day', 'days')}${suffix}` };
          })
        : [{ text: 'No places written down in this period.' }],
    });
  }

  if (options.notes) {
    const noted = entries.filter((entry) => entry.note.trim());
    sections.push({
      heading: 'My notes from physical wellbeing',
      lines: noted.length
        ? noted.flatMap((entry) => [
            { text: longDate(entry.date) },
            { text: entry.note.trim(), detail: true },
          ])
        : [{ text: 'No notes written in this period.' }],
    });
  }

  if (options.mood) {
    const moods = data.moods
      .filter((entry) => inRange(entry.date))
      .sort((a, b) => a.date.localeCompare(b.date));

    const lines: SummaryLine[] = moods.flatMap((entry) => {
      const rows: SummaryLine[] = [
        {
          text:
            entry.feeling !== null
              ? `${longDate(entry.date)}: ${emotionLabel(entry.feeling)}`
              : longDate(entry.date),
        },
      ];
      if (entry.words.length)
        rows.push({ text: `Emotions: ${entry.words.join(', ')}`, detail: true });
      if (entry.note.trim()) rows.push({ text: entry.note.trim(), detail: true });
      return rows;
    });

    sections.push({
      heading: 'Emotional wellbeing',
      lines: lines.length ? lines : [{ text: 'No entries in this period.' }],
    });
  }

  if (options.sleep) {
    const nights = data.sleep
      .filter((entry) => inRange(entry.date))
      .sort((a, b) => a.date.localeCompare(b.date));

    const lines: SummaryLine[] = nights.flatMap((entry) => {
      const parts = [sleepTimes(entry), entry.quality !== null ? emotionLabel(entry.quality) : '']
        .filter(Boolean)
        .join(', ');
      const rows: SummaryLine[] = [
        { text: parts ? `${longDate(entry.date)}: ${parts}` : longDate(entry.date) },
      ];
      if (entry.note) rows.push({ text: entry.note, detail: true });
      return rows;
    });

    sections.push({
      heading: 'Sleep',
      lines: lines.length ? lines : [{ text: 'No sleep logged in this period.' }],
    });
  }

  if (options.cycles) {
    const cycles = data.cycles
      .filter((entry) => inRange(entry.start) || (entry.end && inRange(entry.end)))
      .sort((a, b) => a.start.localeCompare(b.start));

    const lines: SummaryLine[] = cycles.flatMap((entry) => {
      const rows: SummaryLine[] = [{ text: cycleDates(entry) }];
      if (entry.symptoms.length)
        rows.push({ text: `Symptoms: ${entry.symptoms.join(', ')}`, detail: true });
      if (entry.places.length)
        rows.push({ text: `Where it hurt: ${entry.places.join(', ')}`, detail: true });
      if (entry.emotions.length)
        rows.push({ text: `Emotions: ${entry.emotions.join(', ')}`, detail: true });
      if (entry.note) rows.push({ text: entry.note, detail: true });
      return rows;
    });

    sections.push({
      heading: 'Cycles',
      lines: lines.length ? lines : [{ text: 'No cycles logged in this period.' }],
    });
  }

  if (options.recovery) {
    const recoveries = data.recoveries
      .filter((item) => (!item.start || item.start <= to) && (!item.end || item.end >= from))
      .sort((a, b) => (a.start || '9999').localeCompare(b.start || '9999'));

    const lines: SummaryLine[] = recoveries.flatMap((item) => {
      const dates = recoveryDates(item);
      const rows: SummaryLine[] = [{ text: dates ? `${item.what}: ${dates}` : item.what }];
      if (item.note) rows.push({ text: item.note, detail: true });
      const updates = data.recoveryUpdates
        .filter((update) => update.recoveryId === item.id && inRange(update.date))
        .sort((a, b) => a.date.localeCompare(b.date));
      for (const update of updates) {
        const parts = [
          update.feeling !== null ? emotionLabel(update.feeling) : '',
          update.note,
        ].filter(Boolean);
        rows.push({ text: `${longDate(update.date)}: ${parts.join('. ')}`, detail: true });
      }
      return rows;
    });

    sections.push({
      heading: 'Recovery',
      lines: lines.length ? lines : [{ text: 'No recovery logged in this period.' }],
    });
  }

  if (options.custom) {
    if (!data.customTrackers.length) {
      sections.push({ heading: 'My own trackers', lines: [{ text: 'No trackers made yet.' }] });
    }
    for (const tracker of data.customTrackers) {
      const entries = data.customEntries
        .filter((entry) => entry.trackerId === tracker.id && (!entry.date || inRange(entry.date)))
        .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
      const lines: SummaryLine[] = entries.flatMap((entry) => {
        const head = [entry.date ? longDate(entry.date) : '', entryTimes(entry)]
          .filter(Boolean)
          .join(', ');
        if (!head) return [{ text: entry.note }];
        const rows: SummaryLine[] = [{ text: head }];
        if (entry.note) rows.push({ text: entry.note, detail: true });
        return rows;
      });
      sections.push({
        heading: tracker.name,
        lines: lines.length ? lines : [{ text: 'No entries in this period.' }],
      });
    }
  }

  if (options.medications) {
    const lines: SummaryLine[] = data.medications.flatMap((medication) => {
      const rows: SummaryLine[] = [
        { text: [medication.name, medication.dose].filter(Boolean).join(', ') },
      ];
      if (medication.schedule) rows.push({ text: medication.schedule, detail: true });
      if (medication.started)
        rows.push({ text: `Started ${longDate(medication.started)}`, detail: true });
      if (medication.note) rows.push({ text: medication.note, detail: true });
      return rows;
    });

    sections.push({
      heading: 'My medications',
      lines: lines.length ? lines : [{ text: 'No medications saved.' }],
    });
  }

  if (options.journal) {
    const written = data.journal
      .filter((entry) => inRange(toDateKey(new Date(entry.createdAt))))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    sections.push({
      heading: 'Journal entries',
      lines: written.length
        ? written.flatMap((entry) => {
            const day = longDate(toDateKey(new Date(entry.createdAt)));
            return [
              { text: entry.title ? `${day}: ${entry.title}` : day },
              { text: entry.body, detail: true },
            ];
          })
        : [{ text: 'No journal entries in this period.' }],
    });
  }

  if (options.visits) {
    const visitsInRange = visits
      .filter((visit) => inRange(visit.date))
      .sort((a, b) => a.date.localeCompare(b.date));

    const lines: SummaryLine[] = [];
    for (const visit of visitsInRange) {
      const who = [visit.provider, visit.specialty].filter(Boolean).join(', ');
      lines.push({ text: `${longDate(visit.date)}${who ? `: ${who}` : ''}` });
      if (visit.said) lines.push({ text: `What was said: ${visit.said}`, detail: true });
      if (visit.tests) lines.push({ text: visit.tests, detail: true });
    }

    sections.push({
      heading: 'Visits',
      lines: lines.length ? lines : [{ text: 'No visits logged in this period.' }],
    });
  }

  if (options.questions) {
    const open = questions.filter((note) => !note.asked);
    const toAsk = open.filter((note) => note.kind !== 'topic');
    const toRaise = open.filter((note) => note.kind === 'topic');

    sections.push({
      heading: 'Questions I want to ask',
      lines: toAsk.length
        ? toAsk.map((note) => ({ text: note.text }))
        : [{ text: 'No questions written down.' }],
    });

    if (toRaise.length) {
      sections.push({
        heading: 'Other things to bring up',
        lines: toRaise.map((note) => ({ text: note.text })),
      });
    }
  }

  if (options.plan) {
    const sectionsOfPlan = data.plan?.sections ?? {};
    const lines: SummaryLine[] = PLAN_SECTIONS.flatMap(({ key, label }) => {
      const text = (sectionsOfPlan[key] ?? '').trim();
      return text ? [{ text: `${label}:` }, { text, detail: true }] : [];
    });
    sections.push({
      heading: 'My plan for rough days',
      lines: lines.length ? lines : [{ text: 'No plan written yet.' }],
    });
  }

  if (options.support) {
    if (!data.support.length) {
      sections.push({ heading: 'How to support me', lines: [{ text: 'Nothing written yet.' }] });
    }
    for (const page of data.support) {
      const lines: SummaryLine[] = SUPPORT_SECTIONS.flatMap(({ key, label }) => {
        const text = (page.sections[key] ?? '').trim();
        return text ? [{ text: `${label}:` }, { text, detail: true }] : [];
      });
      sections.push({
        heading: page.name ? `How to support me: ${page.name}` : 'How to support me',
        lines: lines.length ? lines : [{ text: 'Nothing written yet.' }],
      });
    }
  }

  return {
    title: 'Summary for my doctor',
    range:
      options.days === 'all'
        ? `Everything saved, up to ${longDate(to)}`
        : `Last ${options.days} days: ${longDate(from)} to ${longDate(to)}`,
    sections,
  };
}
