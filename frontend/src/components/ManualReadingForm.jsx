import { useState } from 'react';
import { PlusCircle, Cpu, AlertCircle, CheckCircle2 } from 'lucide-react';
import { recordReading } from '../services/spirometerService';

export default function ManualReadingForm({ onReadingCreated }) {
  const [measuredValue, setMeasuredValue] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const value = Number(measuredValue);
    if (measuredValue === '' || !Number.isFinite(value) || value < 0 || value > 3000) {
      setError('Enter a valid spirometer reading between 0 and 3000 cc/sec.');
      return;
    }

    try {
      setSubmitting(true);
      const result = await recordReading({
        measuredValue: value,
        source: 'manual',
        notes: notes.trim(),
      });
      setMeasuredValue('');
      setNotes('');
      setSuccessMsg(
        `Saved reading #${result.reading.readingNumber} (${result.reading.measuredValue} cc/sec — ${result.reading.performanceStatus}).`
      );
      if (typeof onReadingCreated === 'function') {
        onReadingCreated(result);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save spirometer reading.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Record Spirometer Reading</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Mechanical device manual entry • External sensor REST endpoint ready
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
          <Cpu className="h-3.5 w-3.5" />
          API Ready
        </span>
      </div>

      <div className="mb-4 rounded-xl border border-slate-200/80 bg-[#F8F9FC] p-3 text-xs leading-relaxed text-slate-600">
        The physical three-chamber spirometer is a mechanical device. Enter your observed flow measurement (cc/sec) below, or send automated measurements via{' '}
        <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px] text-slate-800">
          POST /api/spirometer/readings
        </code>
        .
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="measuredValue"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Measured Flow Reading (cc/sec)
          </label>
          <input
            id="measuredValue"
            type="number"
            min="0"
            max="3000"
            step="1"
            value={measuredValue}
            onChange={(e) => setMeasuredValue(e.target.value)}
            placeholder="e.g., 600, 900, 1200"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#6D5BD0] focus:outline-none focus:ring-2 focus:ring-[#6D5BD0]/15"
            required
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              { label: '< 600 (Very Poor)', val: '450' },
              { label: '600 (Red Ball)', val: '600' },
              { label: '900 (Yellow Ball)', val: '900' },
              { label: '1200 (Green Ball)', val: '1200' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setMeasuredValue(preset.val)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:border-[#6D5BD0]/40 hover:bg-[#F2EFFE] hover:text-[#6D5BD0]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="readingNotes" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Session Notes (Optional)
          </label>
          <input
            id="readingNotes"
            type="text"
            maxLength={300}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Morning breathing session, upright posture"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#6D5BD0] focus:outline-none focus:ring-2 focus:ring-[#6D5BD0]/15"
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6D5BD0] to-[#5646B5] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:from-[#5F4DC2] hover:to-[#4B3CA6] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <PlusCircle className="h-4 w-4" />
          {submitting ? 'Saving Reading...' : 'Record Measurement'}
        </button>
      </form>
    </section>
  );
}
