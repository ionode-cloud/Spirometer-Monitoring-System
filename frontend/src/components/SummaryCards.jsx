import { Gauge, Layers, ShieldCheck, Clock } from 'lucide-react';
import { formatTimestamp, getStatusStyle } from '../utils/formatters';

export default function SummaryCards({ latestReading }) {
  const statusStyle = getStatusStyle(latestReading?.performanceStatus);

  return (
    <section aria-label="Performance Summary Cards" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Card 1: Latest Reading */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition hover:shadow-md">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Latest Reading
            </p>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                {latestReading ? latestReading.measuredValue : '—'}
              </span>
              <span className="text-sm font-semibold text-slate-500">cc/sec</span>
            </div>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F2EFFE] text-[#6D5BD0]">
            <Gauge className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {latestReading ? formatTimestamp(latestReading.recordedAt) : 'Awaiting measurement'}
          </span>
          {latestReading && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold capitalize text-slate-600">
              {latestReading.source}
            </span>
          )}
        </div>
      </div>

      {/* Card 2: Highest Reached Chamber */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition hover:shadow-md">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Highest Reached Chamber
            </p>
            <p className="mt-2 text-lg font-bold leading-snug text-slate-900">
              {latestReading ? latestReading.highestReachedChamber : 'No Reading Yet'}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4FF] text-blue-600">
            <Layers className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                latestReading?.chambers?.first?.reached ? 'bg-red-500' : 'bg-slate-200'
              }`}
            />
            600
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                latestReading?.chambers?.second?.reached ? 'bg-yellow-400' : 'bg-slate-200'
              }`}
            />
            900
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                latestReading?.chambers?.third?.reached ? 'bg-emerald-500' : 'bg-slate-200'
              }`}
            />
            1200 cc/sec
          </span>
        </div>
      </div>

      {/* Card 3: Current Performance Category */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition hover:shadow-md">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Current Performance Category
            </p>
            <div className="mt-2.5">
              {latestReading ? (
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-sm font-bold ${statusStyle.badgeBg}`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${statusStyle.dot}`} />
                  {latestReading.performanceStatus}
                </span>
              ) : (
                <span className="text-lg font-bold text-slate-400">Not Classified</span>
              )}
            </div>
          </div>
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              latestReading ? statusStyle.softBg : 'bg-slate-100'
            } ${latestReading ? statusStyle.accentText : 'text-slate-400'}`}
          >
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>

        <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          Device performance category only (not a medical lung-health diagnosis).
        </p>
      </div>
    </section>
  );
}
