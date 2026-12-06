import { History } from 'lucide-react';
import { formatReadingDate, formatReadingTime, getStatusStyle } from '../utils/formatters';

export default function ReadingHistoryTable({
  readings = [],
  searchQuery = '',
  statusFilter = '',
  onStatusFilterChange,
  limit,
  title = 'Reading History',
}) {
  const displayed = limit ? readings.slice(0, limit) : readings;

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF4FF] text-blue-600">
            <History className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
            <p className="text-xs text-slate-500">
              {readings.length} {readings.length === 1 ? 'record' : 'records'} stored in MongoDB
              {searchQuery ? ` matching "${searchQuery}"` : ''}
            </p>
          </div>
        </div>

        {typeof onStatusFilterChange === 'function' && (
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            aria-label="Filter by performance status"
            className="rounded-xl border border-slate-200 bg-[#F7F8FC] px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#6D5BD0] focus:bg-white focus:outline-none"
          >
            <option value="">All Categories</option>
            <option value="Very Good">Very Good (1200+)</option>
            <option value="Good">Good (900-1199)</option>
            <option value="Average">Average (600-899)</option>
            <option value="Very Poor">Very Poor (&lt; 600)</option>
          </select>
        )}
      </div>

      {displayed.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
          <p className="text-sm font-semibold text-slate-600">No spirometer readings found</p>
          <p className="mt-1 text-xs text-slate-400">
            {searchQuery || statusFilter
              ? 'Try clearing your search or category filter.'
              : 'Recorded measurements will appear here automatically in real time.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-4">Reading Number</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Time</th>
                <th className="pb-3 pr-4">Measured Value</th>
                <th className="pb-3 pr-4">Highest Reached Chamber</th>
                <th className="pb-3">Performance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayed.map((reading) => {
                const style = getStatusStyle(reading.performanceStatus);
                return (
                  <tr
                    key={reading._id || reading.readingNumber}
                    className="transition-colors hover:bg-[#F8F9FD]"
                  >
                    <td className="py-3.5 pr-4 font-bold text-slate-900">
                      #{reading.readingNumber}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium text-slate-600">
                      {formatReadingDate(reading.recordedAt)}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-500">
                      {formatReadingTime(reading.recordedAt)}
                    </td>
                    <td className="py-3.5 pr-4 font-bold text-[#5D4CC7]">
                      {reading.measuredValue} cc/sec
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium text-slate-700">
                      {reading.highestReachedChamber}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${style.badgeBg}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                        {reading.performanceStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
