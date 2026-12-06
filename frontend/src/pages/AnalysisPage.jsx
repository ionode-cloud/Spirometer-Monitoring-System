import ThreeChamberVisualizer from '../components/ThreeChamberVisualizer';
import AnalysisPanel from '../components/AnalysisPanel';

const CLASSIFICATION_TABLE = [
  {
    reading: 'No chamber target reached (< 600 cc/sec)',
    status: 'Very Poor',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-500',
  },
  {
    reading: 'First chamber reached: 600 to < 900 cc/sec',
    status: 'Average',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    dotClass: 'bg-orange-500',
  },
  {
    reading: 'Second chamber reached: 900 to < 1200 cc/sec',
    status: 'Good',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
  },
  {
    reading: 'Third chamber reached: 1200 cc/sec or above',
    status: 'Very Good',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
];

export default function AnalysisPage({ latestReading, analysis }) {
  return (
    <div className="space-y-6">
      <ThreeChamberVisualizer latestReading={latestReading} />

      <AnalysisPanel analysis={analysis} expanded />

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">
        <h2 className="text-base font-bold text-slate-900 sm:text-lg">
          Breathing Performance Classification Reference
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Always displays the highest successfully reached chamber threshold. Categories represent device performance only.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-4">Spirometer Reading</th>
                <th className="pb-3">Performance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {CLASSIFICATION_TABLE.map((row) => (
                <tr key={row.status}>
                  <td className="py-3 pr-4 font-medium text-slate-700">{row.reading}</td>
                  <td className="py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-bold ${row.badgeClass}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${row.dotClass}`} />
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
