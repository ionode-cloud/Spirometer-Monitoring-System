import { Menu, Wifi, WifiOff } from 'lucide-react';
import { formatTimestamp } from '../utils/formatters';

export default function Header({
  socketStatus,
  latestReading,
  onOpenMobileMenu,
}) {
  const isConnected = socketStatus === 'connected';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              Spirometer Monitoring
            </h1>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  isConnected ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                {isConnected ? (
                  <Wifi className="h-3.5 w-3.5" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5" />
                )}
                {isConnected ? 'Real-Time Stream Active' : 'Connecting Stream...'}
              </span>
              {latestReading && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="hidden sm:inline">
                    Latest: {formatTimestamp(latestReading.recordedAt)}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
