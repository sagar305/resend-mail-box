import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { CloseIcon } from './Icons.jsx';

/*
 * A month at a time, showing how much of each date is already booked.
 *
 * The daily cap is per delivery date, so "how full is the 10th" is the question
 * that decides whether a fifty-row send will be accepted — and answering it one
 * date at a time through the picker means finding out late. A month grid answers
 * it for every date at once.
 *
 * Counts are the scheduling ledger's, which is exact: it is the same number the
 * reservation checks against.
 */

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function monthLabel(month) {
  const [year, index] = month.split('-').map(Number);
  return new Date(Date.UTC(year, index - 1, 1)).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function shiftMonth(month, by) {
  const [year, index] = month.split('-').map(Number);
  const moved = new Date(Date.UTC(year, index - 1 + by, 1));
  return `${moved.getUTCFullYear()}-${String(moved.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Blank cells so the 1st lands under its weekday, with Monday first. */
function leadingBlanks(month) {
  const [year, index] = month.split('-').map(Number);
  const weekday = new Date(Date.UTC(year, index - 1, 1)).getUTCDay();
  return (weekday + 6) % 7;
}

function fillFor(used, limit) {
  if (used === 0) return 'bg-transparent text-slate-400';
  if (used >= limit) return 'bg-red-100 text-red-800 font-semibold';
  if (used >= limit * 0.8) return 'bg-amber-100 text-amber-900 font-medium';
  return 'bg-slate-100 text-slate-700 font-medium';
}

export default function ScheduleCalendar({ onClose }) {
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.scheduleCalendar(month)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [month]);

  const days = data?.days ?? [];
  const limit = data?.limit ?? 0;
  const booked = days.reduce((total, day) => total + day.used, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="flex w-full max-w-sm flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900">Scheduling calendar</h2>
            <p className="text-[11px] text-slate-500">
              {limit > 0 ? `Up to ${limit} per date` : 'Loading…'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="-mr-2 rounded p-2 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </header>

        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <button
            type="button"
            onClick={() => setMonth((current) => shiftMonth(current, -1))}
            aria-label="Previous month"
            className="min-h-9 rounded-lg border border-slate-300 px-2.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            ‹
          </button>
          <span className="text-sm font-medium text-slate-900">{monthLabel(month)}</span>
          <button
            type="button"
            onClick={() => setMonth((current) => shiftMonth(current, 1))}
            aria-label="Next month"
            className="min-h-9 rounded-lg border border-slate-300 px-2.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            ›
          </button>
        </div>

        {error && (
          <p className="mx-4 mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}

        <div className="px-4 pb-3">
          <div className="mb-1 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day, index) => (
              <span
                key={`${day}-${index}`}
                className="text-center text-[10px] font-medium tracking-wide text-slate-400 uppercase"
              >
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: leadingBlanks(month) }, (_unused, index) => (
              <span key={`blank-${index}`} />
            ))}

            {days.map((day) => {
              const isToday = day.day === data?.today;
              // The server will not take a schedule past the horizon, so those dates
              // are shown as unavailable rather than merely empty.
              const beyondHorizon = data?.bookableUntil && day.day > data.bookableUntil;
              const past = data?.today && day.day < data.today;

              return (
                <span
                  key={day.day}
                  title={
                    beyondHorizon
                      ? `${day.day} — too far ahead to schedule`
                      : `${day.day} — ${day.used} of ${limit} booked, ${day.remaining} left`
                  }
                  className={`flex aspect-square flex-col items-center justify-center rounded-md text-[11px] tabular-nums ${
                    past || beyondHorizon ? 'opacity-40' : ''
                  } ${fillFor(day.used, limit)} ${
                    isToday ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                  }`}
                >
                  <span className="leading-none">{Number(day.day.slice(-2))}</span>
                  {day.used > 0 && (
                    <span className="mt-0.5 text-[9px] leading-none opacity-80">{day.used}</span>
                  )}
                </span>
              );
            })}
          </div>
        </div>

        <footer className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-100 ring-1 ring-slate-200" /> some
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-100" /> nearly full
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-red-100" /> full
          </span>
          <span className="ml-auto">
            {loading ? 'Loading…' : `${booked} this month`}
          </span>
        </footer>
      </div>
    </div>
  );
}
