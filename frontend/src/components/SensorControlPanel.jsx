import { Play, Power, Radio } from 'lucide-react';

export default function SensorControlPanel({
  monitoringActive,
  updating,
  onToggle,
}) {
  return (
    <section
      aria-label="Sensor Monitoring Controls"
      className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-4">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              monitoringActive
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-rose-50 text-rose-600'
            }`}
          >
            <Radio className="h-5 w-5" />
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-slate-900">
                Sensor Receiver Control
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  monitoringActive
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    monitoringActive ? 'animate-pulse bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                {monitoringActive ? 'ON (Listening)' : 'OFF'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {monitoringActive
                ? 'Live spirometer sensor monitoring is active.'
                : 'Monitoring is paused. Click Start to accept incoming sensor readings.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={updating}
          onClick={() => onToggle(!monitoringActive)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md transition disabled:cursor-not-allowed disabled:opacity-60 ${
            monitoringActive
              ? 'bg-rose-600 shadow-rose-500/20 hover:bg-rose-700'
              : 'bg-emerald-600 shadow-emerald-500/20 hover:bg-emerald-700'
          }`}
        >
          {monitoringActive ? (
            <>
              <Power className="h-4 w-4" />
              {updating ? 'Updating...' : 'Off'}
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              {updating ? 'Updating...' : 'Start'}
            </>
          )}
        </button>
      </div>
    </section>
  );
}
