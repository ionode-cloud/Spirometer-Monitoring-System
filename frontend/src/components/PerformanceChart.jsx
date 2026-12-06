import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { formatReadingDate, formatReadingTime, getStatusStyle } from '../utils/formatters';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  const style = getStatusStyle(item.performanceStatus);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
      <p className="font-bold text-slate-900">Reading #{item.readingNumber}</p>
      <p className="text-[11px] text-slate-500">
        {formatReadingDate(item.recordedAt)} • {formatReadingTime(item.recordedAt)}
      </p>
      <div className="mt-2 space-y-1">
        <p className="font-semibold text-slate-800">
          Measured: <span className="text-[#6D5BD0]">{item.measuredValue} cc/sec</span>
        </p>
        <p className="text-slate-600">Chamber: {item.highestReachedChamber}</p>
        <span
          className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${style.badgeBg}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
          {item.performanceStatus}
        </span>
      </div>
    </div>
  );
}

export default function PerformanceChart({ readings = [] }) {
  // Show chronological order (oldest -> newest) for trend visualization
  const chartData = [...readings]
    .slice(0, 20)
    .reverse()
    .map((r) => ({
      ...r,
      label: `#${r.readingNumber}`,
    }));

  const maxReading = chartData.reduce((max, r) => Math.max(max, r.measuredValue), 1200);
  const yDomainMax = Math.max(1400, Math.ceil((maxReading + 150) / 200) * 200);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Spirometer Performance Chart
          </h2>
          <p className="text-xs text-slate-500">
            Measured flow readings compared against the 600, 900, and 1200 cc/sec thresholds
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-red-600">
            <span className="h-2 w-4 rounded-xs bg-red-400" />
            600 cc/sec
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-600">
            <span className="h-2 w-4 rounded-xs bg-amber-400" />
            900 cc/sec
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-600">
            <span className="h-2 w-4 rounded-xs bg-emerald-500" />
            1200 cc/sec
          </span>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
          <BarChart3 className="mb-2 h-8 w-8 text-slate-300" />
          <p className="text-sm font-semibold text-slate-600">No spirometer readings yet</p>
          <p className="mt-1 max-w-sm text-xs text-slate-400">
            Record a manual measurement or connect an external sensor to visualize breathing performance against the three chamber targets.
          </p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 14, right: 20, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id="spiroGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6D5BD0" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6D5BD0" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#64748B' }}
                axisLine={{ stroke: '#E2E8F0' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, yDomainMax]}
                tick={{ fontSize: 12, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                unit=" cc"
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine
                y={600}
                stroke="#EF4444"
                strokeDasharray="5 5"
                label={{ value: '600', position: 'right', fill: '#EF4444', fontSize: 11 }}
              />
              <ReferenceLine
                y={900}
                stroke="#F59E0B"
                strokeDasharray="5 5"
                label={{ value: '900', position: 'right', fill: '#D97706', fontSize: 11 }}
              />
              <ReferenceLine
                y={1200}
                stroke="#10B981"
                strokeDasharray="5 5"
                label={{ value: '1200', position: 'right', fill: '#059669', fontSize: 11 }}
              />
              <Area
                type="monotone"
                dataKey="measuredValue"
                stroke="#6D5BD0"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#spiroGradient)"
                dot={{ r: 4, fill: '#6D5BD0', stroke: '#FFFFFF', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#4C3FB8', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
