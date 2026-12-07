import { useEffect, useMemo, useState } from 'react';
import { History, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatReadingDate, formatReadingTime, getStatusStyle } from '../utils/formatters';

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push('ellipsis-start');
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push('ellipsis-end');
  pages.push(totalPages);
  return pages;
}

export default function ReadingHistoryTable({
  readings = [],
  searchQuery = '',
  statusFilter = '',
  onStatusFilterChange,
  defaultPageSize = 10,
  showPageSizeSelector = false,
  title = 'Reading History',
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const totalPages = Math.max(1, Math.ceil(readings.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, searchQuery, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, readings.length);
  const displayed = useMemo(
    () => readings.slice(startIndex, endIndex),
    [readings, startIndex, endIndex]
  );

  const pageNumbers = useMemo(
    () => buildPageNumbers(safePage, totalPages),
    [safePage, totalPages]
  );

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

        <div className="flex flex-wrap items-center gap-2">
          {showPageSizeSelector && (
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              aria-label="Rows per page"
              className="rounded-xl border border-slate-200 bg-[#F7F8FC] px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#6D5BD0] focus:bg-white focus:outline-none"
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          )}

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
        <>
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

          {/* Pagination Controls */}
          <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
            <p className="text-xs text-slate-500">
              Showing <span className="font-semibold text-slate-800">{startIndex + 1}</span>–
              <span className="font-semibold text-slate-800">{endIndex}</span> of{' '}
              <span className="font-semibold text-slate-800">{readings.length}</span> readings
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>

              {pageNumbers.map((page) =>
                typeof page === 'string' ? (
                  <span key={page} className="px-1.5 text-xs text-slate-400">
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`min-w-[32px] rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                      page === safePage
                        ? 'bg-[#6D5BD0] text-white shadow-sm shadow-indigo-500/20'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-[#F2EFFE] hover:text-[#6D5BD0]'
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
