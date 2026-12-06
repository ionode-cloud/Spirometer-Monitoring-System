import { X, User, Cpu, ShieldCheck } from 'lucide-react';

export default function SettingsModal({ open, onClose, user, socketStatus }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">System Settings & Sensor API</h2>
            <p className="text-xs text-slate-500">Account profile and external hardware integration</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          {/* Account section */}
          <div className="rounded-xl border border-slate-200/80 bg-[#F8F9FC] p-4">
            <div className="mb-2 flex items-center gap-2 font-bold text-slate-800">
              <User className="h-4 w-4 text-[#6D5BD0]" />
              Authenticated Account
            </div>
            <p className="text-slate-600">
              <strong>Name:</strong> {user?.name || '—'}
            </p>
            <p className="mt-1 text-slate-600">
              <strong>Email:</strong> {user?.email || '—'}
            </p>
            <p className="mt-1 text-slate-600">
              <strong>Real-Time WebSocket:</strong>{' '}
              <span
                className={
                  socketStatus === 'connected'
                    ? 'font-semibold text-emerald-600'
                    : 'font-semibold text-amber-600'
                }
              >
                {socketStatus}
              </span>
            </p>
          </div>

          {/* External Sensor Integration Guide */}
          <div className="rounded-xl border border-indigo-100 bg-[#F7F6FE] p-4">
            <div className="mb-2 flex items-center gap-2 font-bold text-slate-800">
              <Cpu className="h-4 w-4 text-[#6D5BD0]" />
              External Sensor / Controller Integration
            </div>
            <p className="leading-relaxed text-slate-600">
              When connecting a microcontroller or flow sensor gateway, send authenticated POST requests with your Bearer JWT token to push real-time readings into MongoDB and Socket.IO:
            </p>
            <pre className="mt-2.5 overflow-x-auto rounded-lg bg-[#1F1545] p-3 font-mono text-[11px] text-purple-100">
{`POST /api/sensor
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "First tube": true,
  "Second tube": true,
  "Third tube": false
}`}
            </pre>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Database credentials and JWT secrets remain strictly on the backend server via environment variables.
            </span>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#6D5BD0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5D4CC7]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
