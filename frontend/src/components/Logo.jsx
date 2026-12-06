export default function Logo({ compact = false, light = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`flex items-center justify-center rounded-xl p-2 ${
          light
            ? 'bg-white/15 ring-1 ring-white/20'
            : 'bg-gradient-to-br from-[#6D5BD0] to-[#4C3FB8] shadow-md shadow-indigo-500/20'
        }`}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Three transparent chambers */}
          <rect x="4" y="5" width="6.5" height="20" rx="3.25" fill="white" fillOpacity="0.2" stroke="white" strokeWidth="1.5" />
          <rect x="12.75" y="5" width="6.5" height="20" rx="3.25" fill="white" fillOpacity="0.2" stroke="white" strokeWidth="1.5" />
          <rect x="21.5" y="5" width="6.5" height="20" rx="3.25" fill="white" fillOpacity="0.2" stroke="white" strokeWidth="1.5" />
          {/* Colored balls */}
          <circle cx="7.25" cy="18.5" r="2.2" fill="#EF4444" />
          <circle cx="16" cy="14" r="2.2" fill="#FACC15" />
          <circle cx="24.75" cy="9.5" r="2.2" fill="#22C55E" />
          {/* Base plate */}
          <rect x="2.5" y="25.5" width="27" height="3" rx="1.5" fill="white" fillOpacity="0.9" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <span
            className={`block text-sm font-bold tracking-tight ${
              light ? 'text-white' : 'text-slate-900'
            }`}
          >
            Spirometer
          </span>
          <span
            className={`block text-[11px] font-medium ${
              light ? 'text-purple-200/80' : 'text-slate-500'
            }`}
          >
            Monitoring System
          </span>
        </div>
      )}
    </div>
  );
}
