import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  X,
} from 'lucide-react';
import { formatTimestamp, getStatusStyle } from '../utils/formatters';

const ALERT_DURATION_SECONDS = 30;

export default function RecommendationAlert({
  analysis,
  latestReading,
  isNewAlert,
  dismissed,
  onDismiss,
}) {
  const [secondsLeft, setSecondsLeft] = useState(ALERT_DURATION_SECONDS);

  useEffect(() => {
    if (dismissed || !latestReading?._id) {
      return undefined;
    }

    setSecondsLeft(ALERT_DURATION_SECONDS);
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [dismissed, latestReading?._id]);

  if (dismissed || !latestReading || !analysis?.recommendations) {
    return null;
  }

  const status = latestReading.performanceStatus;
  const style = getStatusStyle(status);
  const recs = analysis.recommendations;
  const progressPercent = Math.round((secondsLeft / ALERT_DURATION_SECONDS) * 100);

  const containerTheme =
    status === 'Very Poor'
      ? 'border-red-300 bg-red-50/90'
      : status === 'Average'
        ? 'border-orange-300 bg-orange-50/90'
        : status === 'Good'
          ? 'border-blue-300 bg-blue-50/90'
          : 'border-emerald-300 bg-emerald-50/90';

  const iconWrapTheme =
    status === 'Very Poor'
      ? 'bg-red-100 text-red-700'
      : status === 'Average'
        ? 'bg-orange-100 text-orange-700'
        : status === 'Good'
          ? 'bg-blue-100 text-blue-700'
          : 'bg-emerald-100 text-emerald-700';

  const progressBarTheme =
    status === 'Very Poor'
      ? 'bg-red-500'
      : status === 'Average'
        ? 'bg-orange-500'
        : status === 'Good'
          ? 'bg-blue-500'
          : 'bg-emerald-500';

  return (
    <section
      role="alert"
      aria-live="polite"
      className={`overflow-hidden rounded-2xl border shadow-card transition-all ${containerTheme} ${
        isNewAlert ? 'ring-2 ring-[#6D5BD0]/40' : ''
      }`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconWrapTheme}`}
            >
              {status === 'Very Poor' ? (
                <AlertTriangle className="h-5 w-5" />
              ) : isNewAlert ? (
                <BellRing className="h-5 w-5 animate-bounce" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-slate-900">
                  Recommendation Alert: {recs.headline}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border bg-white px-2.5 py-0.5 text-[11px] font-bold ${style.badgeBg}`}
                >
                  <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                  {status} ({latestReading.measuredValue} cc/sec)
                </span>
                {isNewAlert && (
                  <span className="rounded-full bg-[#6D5BD0] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    New Reading
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-slate-700">
                  <Clock className="h-3 w-3 text-[#6D5BD0]" />
                  {secondsLeft}s
                </span>
              </div>

              <p className="text-xs font-medium text-slate-700">{recs.summary}</p>

              {/* Tube reach status pills */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                <span
                  className={`rounded-lg px-2.5 py-1 ${
                    latestReading.chambers?.first?.reached
                      ? 'bg-red-600 text-white'
                      : 'bg-white/80 text-slate-500 ring-1 ring-slate-200'
                  }`}
                >
                  First tube (600): {latestReading.chambers?.first?.reached ? 'Reached' : 'Not Reached'}
                </span>
                <span
                  className={`rounded-lg px-2.5 py-1 ${
                    latestReading.chambers?.second?.reached
                      ? 'bg-amber-500 text-white'
                      : 'bg-white/80 text-slate-500 ring-1 ring-slate-200'
                  }`}
                >
                  Second tube (900): {latestReading.chambers?.second?.reached ? 'Reached' : 'Not Reached'}
                </span>
                <span
                  className={`rounded-lg px-2.5 py-1 ${
                    latestReading.chambers?.third?.reached
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white/80 text-slate-500 ring-1 ring-slate-200'
                  }`}
                >
                  Third tube (1200): {latestReading.chambers?.third?.reached ? 'Reached' : 'Not Reached'}
                </span>
                <span className="text-slate-500">
                  • {formatTimestamp(latestReading.recordedAt)}
                </span>
              </div>

              <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
                {recs.guidance.slice(0, 3).map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>

              {recs.associatedCondition && (
                <div className="rounded-xl border border-red-200 bg-white/90 px-3 py-2 text-xs text-red-900">
                  <span className="font-bold">
                    Possible Associated Condition: {recs.associatedCondition.name}
                  </span>
                  <span className="ml-1.5 text-[11px] text-slate-600">
                    — {recs.associatedCondition.note}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-slate-600">
                {status === 'Very Poor' && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-900">
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-700" />
                    {analysis.urgentWarning ||
                      'Seek urgent medical attention for severe breathlessness, chest pain, or blue lips.'}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Info className="h-3.5 w-3.5" />
                  Device performance category only (not a medical diagnosis).
                </span>
              </div>
            </div>
          </div>

          {typeof onDismiss === 'function' && (
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-white/70 hover:text-slate-700"
              aria-label="Dismiss recommendation alert"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Countdown progress bar */}
      <div className="h-1 w-full bg-white/60">
        <div
          className={`h-full transition-all duration-1000 ease-linear ${progressBarTheme}`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </section>
  );
}
