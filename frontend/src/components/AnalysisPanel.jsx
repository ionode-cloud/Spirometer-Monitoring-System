import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { getStatusStyle } from '../utils/formatters';

export default function AnalysisPanel({ analysis, expanded = false }) {
  const hasData = Boolean(analysis?.hasData && analysis?.latestReading);
  const style = getStatusStyle(analysis?.performanceCategory);
  const comparison = analysis?.comparison;
  const recs = analysis?.recommendations;

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2EFFE] text-[#6D5BD0]">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Breathing Analysis & Recommendations
            </h2>
            <p className="text-xs text-slate-500">
              Based on your latest recorded spirometer measurement
            </p>
          </div>
        </div>

        {hasData && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${style.badgeBg}`}
          >
            <span className={`h-2 w-2 rounded-full ${style.dot}`} />
            {analysis.performanceCategory}
          </span>
        )}
      </div>

      {!hasData ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No measurement available for analysis yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Record your first spirometer reading to view threshold comparisons and educational breathing guidance.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Core metrics grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-[#F8F9FC] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Measured Performance
              </p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">
                {analysis.measuredPerformance}
              </p>
            </div>

            <div className="rounded-xl bg-[#F8F9FC] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Reached Chamber
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {analysis.reachedChamberThreshold}
              </p>
            </div>

            <div className="rounded-xl bg-[#F8F9FC] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Vs Previous Reading
              </p>
              {comparison?.deltaFromPrevious === null ? (
                <p className="mt-1 text-sm font-semibold text-slate-500">First recorded reading</p>
              ) : (
                <p
                  className={`mt-1 inline-flex items-center gap-1 text-base font-bold ${
                    comparison.deltaFromPrevious >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  {comparison.deltaFromPrevious >= 0 ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4" />
                  )}
                  {comparison.deltaFromPrevious > 0 ? '+' : ''}
                  {comparison.deltaFromPrevious} cc/sec
                </p>
              )}
            </div>

            <div className="rounded-xl bg-[#F8F9FC] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Session Avg / Best
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {comparison?.averageValue} / {comparison?.bestValue} cc/sec
              </p>
              {comparison?.nextTarget && (
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {comparison.gapToNextTarget} cc/sec to {comparison.nextTarget} target
                </p>
              )}
            </div>
          </div>

          {/* Educational Recommendations */}
          {recs && (
            <div
              className={`rounded-2xl border p-4 ${
                recs.isWarning
                  ? 'border-red-200 bg-red-50/70'
                  : 'border-indigo-100 bg-[#F7F6FE]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {recs.isWarning ? (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                ) : (
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#6D5BD0]" />
                )}
                <div className="space-y-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{recs.headline}</h3>
                    <p className="mt-0.5 text-xs text-slate-700">{recs.summary}</p>
                  </div>
                  <ul
                    className={`list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 ${
                      expanded ? '' : 'max-w-3xl'
                    }`}
                  >
                    {recs.guidance.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                  {recs.associatedCondition && (
                    <div className="mt-2 rounded-xl border border-red-200 bg-white/90 p-3 text-xs text-red-900">
                      <span className="font-bold">
                        Possible Associated Condition: {recs.associatedCondition.name}
                      </span>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-700">
                        {recs.associatedCondition.note}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mandatory Medical Safety & Urgent Care Notice */}
      <div className="mt-4 space-y-2.5">
        {analysis?.performanceCategory === 'Very Poor' && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs leading-relaxed text-amber-950">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              <strong>Urgent Medical Guidance:</strong>{' '}
              {analysis?.urgentWarning ||
                'Seek urgent medical attention for severe breathlessness, chest pain, or blue lips.'}
            </p>
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
          <p>
            {analysis?.medicalDisclaimer ||
              'These labels represent device performance categories, not validated medical lung-health classifications or a substitute for clinical spirometry or medical evaluation.'}
          </p>
        </div>
      </div>
    </section>
  );
}
