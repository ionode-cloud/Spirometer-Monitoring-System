import { CheckCircle2, CircleDashed } from 'lucide-react';

const CHAMBERS = [
  {
    key: 'first',
    name: 'First Chamber',
    ballColor: 'Red',
    target: 600,
    ballClass: 'from-rose-400 to-red-600 shadow-red-500/40',
    ringClass: 'ring-red-200',
    pastelBg: 'bg-rose-50/70 border-rose-100',
    badgeClass: 'bg-red-100 text-red-700',
    pillDot: 'bg-red-500',
  },
  {
    key: 'second',
    name: 'Second Chamber',
    ballColor: 'Yellow',
    target: 900,
    ballClass: 'from-amber-300 to-yellow-500 shadow-amber-500/40',
    ringClass: 'ring-amber-200',
    pastelBg: 'bg-amber-50/70 border-amber-100',
    badgeClass: 'bg-amber-100 text-amber-800',
    pillDot: 'bg-yellow-400',
  },
  {
    key: 'third',
    name: 'Third Chamber',
    ballColor: 'Green',
    target: 1200,
    ballClass: 'from-emerald-400 to-green-600 shadow-emerald-500/40',
    ringClass: 'ring-emerald-200',
    pastelBg: 'bg-emerald-50/70 border-emerald-100',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    pillDot: 'bg-emerald-500',
  },
];

function getChamberValue(latestReading, chamberKey) {
  if (!latestReading) return null;
  const tubeValues = latestReading.tubeValues;
  if (
    tubeValues &&
    typeof tubeValues[chamberKey] === 'number' &&
    (tubeValues.first > 0 ||
      tubeValues.second > 0 ||
      tubeValues.third > 0 ||
      latestReading.measuredValue === 0)
  ) {
    return tubeValues[chamberKey];
  }
  return latestReading.measuredValue;
}

export default function ThreeChamberVisualizer({ latestReading }) {
  const measuredValue = latestReading ? latestReading.measuredValue : null;

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Three-Chamber Spirometer Monitoring
          </h2>
          <p className="text-xs text-slate-500">
            Physical three-chamber reference (600 / 900 / 1200 cc/sec thresholds)
          </p>
        </div>
        <span className="rounded-full bg-[#F2EFFE] px-3 py-1 text-xs font-semibold text-[#6D5BD0]">
          {measuredValue !== null ? `Measured: ${measuredValue} cc/sec` : 'No Active Reading'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Visual Physical 3-Chamber Spirometer Device */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200/80 bg-gradient-to-b from-[#F9FAFD] to-[#F1F3FA] p-5 xl:col-span-4">
          <div className="w-full text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Device Chamber State
            </span>
          </div>

          <div className="my-4 flex items-end justify-center gap-4">
            {CHAMBERS.map((chamber) => {
              const chamberVal = getChamberValue(latestReading, chamber.key);
              const reached = chamberVal !== null ? chamberVal >= chamber.target : false;
              const ratio =
                chamberVal !== null
                  ? Math.min(1, Math.max(0, chamberVal / chamber.target))
                  : 0;
              const liftPercent = reached ? 74 : Math.round(ratio * 62);

              return (
                <div key={chamber.key} className="flex flex-col items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-600">
                    {chamber.target}
                  </span>
                  <div className="relative h-40 w-12 overflow-hidden rounded-t-2xl rounded-b-lg border-2 border-slate-300/90 bg-gradient-to-r from-white/90 via-slate-50/60 to-slate-200/50 shadow-inner">
                    <div className="pointer-events-none absolute inset-x-1 top-3 border-t border-dashed border-slate-300" />
                    <div className="pointer-events-none absolute inset-x-2 top-1/2 border-t border-dashed border-slate-200" />
                    <div
                      className={`absolute left-1/2 h-8 w-8 -translate-x-1/2 rounded-full bg-gradient-to-br shadow-md ring-2 transition-all duration-700 ease-out ${chamber.ballClass} ${chamber.ringClass}`}
                      style={{ bottom: `${liftPercent}%`, marginBottom: '6px' }}
                      title={`${chamber.name} (${chamber.ballColor} ball)`}
                    >
                      <div className="ml-1.5 mt-1.5 h-2 w-2 rounded-full bg-white/60" />
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wide ${
                      reached
                        ? 'text-emerald-600'
                        : chamberVal > 0
                          ? 'text-indigo-600'
                          : 'text-slate-400'
                    }`}
                  >
                    {reached ? 'Lifted' : chamberVal > 0 ? `${chamberVal}` : 'Idle'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="h-3.5 w-48 rounded-full bg-gradient-to-r from-[#5D4CC7] via-[#6D5BD0] to-[#5D4CC7] shadow-sm" />
          <p className="mt-2.5 text-center text-[11px] text-slate-500">
            cc/sec inspiratory flow scale
          </p>
        </div>

        {/* Individual Parameter Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 xl:col-span-8">
          {CHAMBERS.map((chamber) => {
            const chamberVal = getChamberValue(latestReading, chamber.key);
            const reached = chamberVal !== null ? chamberVal >= chamber.target : false;

            return (
              <div
                key={chamber.key}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  reached
                    ? `${chamber.pastelBg} shadow-soft`
                    : 'border-slate-200/80 bg-slate-50/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">{chamber.name}</span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${chamber.badgeClass}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${chamber.pillDot}`} />
                      {chamber.ballColor} Ball
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                      <span className="text-slate-500">Target Capacity</span>
                      <span className="font-bold text-slate-800">{chamber.target} cc/sec</span>
                    </div>

                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                      <span className="text-slate-500">Measured Reading</span>
                      <span className="font-bold text-slate-900">
                        {chamberVal !== null ? `${chamberVal} cc/sec` : '—'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between pt-1">
                  <span className="text-xs font-medium text-slate-500">Performance Status</span>
                  {chamberVal === null ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/70 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      <CircleDashed className="h-3.5 w-3.5" />
                      Pending
                    </span>
                  ) : reached ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Reached
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      <CircleDashed className="h-3.5 w-3.5" />
                      Not Reached
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
