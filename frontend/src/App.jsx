import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { useSpirometerSocket } from './hooks/useSpirometerSocket';
import {
  fetchAnalysis,
  fetchLatestReading,
  fetchReadings,
  fetchSensorStatus,
  updateSensorStatus,
} from './services/spirometerService';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AnalysisPage from './pages/AnalysisPage';
import HistoryPage from './pages/HistoryPage';

const VALID_TABS = ['dashboard', 'analysis', 'history'];
const TAB_STORAGE_KEY = 'spirometer_active_tab';
const CHAMBER_FRESHNESS_MS = 30000;
const ALERT_DURATION_MS = 30000;

function resolveInitialTab() {
  const pathTab = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (VALID_TABS.includes(pathTab)) return pathTab;

  const savedTab = localStorage.getItem(TAB_STORAGE_KEY);
  if (VALID_TABS.includes(savedTab)) return savedTab;

  return 'dashboard';
}

function AuthenticatedApp() {
  const { user, token, logout } = useAuth();
  const [activeTab, setActiveTab] = useState(resolveInitialTab);
  const [readings, setReadings] = useState([]);
  const [latestReading, setLatestReading] = useState(null);
  const [chamberReading, setChamberReading] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [monitoringActive, setMonitoringActive] = useState(user?.monitoringActive !== false);
  const [updatingMonitoring, setUpdatingMonitoring] = useState(false);
  const [isNewAlert, setIsNewAlert] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState('');
  const latestReadingIdRef = useRef(null);
  const chamberLiveExpiresAtRef = useRef(0);

  useEffect(() => {
    latestReadingIdRef.current = latestReading?._id || null;
  }, [latestReading?._id]);

  const loadAllData = useCallback(async () => {
    try {
      setLoadingData(true);
      setLoadError('');
      const [readingsRes, latestRes, analysisRes, sensorStatusRes] = await Promise.all([
        fetchReadings(),
        fetchLatestReading(),
        fetchAnalysis(),
        fetchSensorStatus(),
      ]);
      setReadings(readingsRes.readings || []);
      const loadedLatest = latestRes.reading || null;
      setLatestReading(loadedLatest);
      if (loadedLatest?.recordedAt) {
        const ageMs = Date.now() - new Date(loadedLatest.recordedAt).getTime();
        if (ageMs < CHAMBER_FRESHNESS_MS) {
          chamberLiveExpiresAtRef.current =
            new Date(loadedLatest.recordedAt).getTime() + CHAMBER_FRESHNESS_MS;
          setChamberReading(loadedLatest);
        } else {
          setChamberReading(null);
        }
      } else {
        setChamberReading(null);
      }
      setAnalysis(analysisRes.analysis || null);
      if (typeof sensorStatusRes?.monitoringActive === 'boolean') {
        setMonitoringActive(sensorStatusRes.monitoringActive);
      }
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to load spirometer data.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleIncomingReading = useCallback((payload) => {
    if (!payload?.reading) return;
    latestReadingIdRef.current = payload.reading._id;
    chamberLiveExpiresAtRef.current = Date.now() + CHAMBER_FRESHNESS_MS;
    setLatestReading(payload.reading);
    setChamberReading(payload.reading);
    if (payload.analysis) {
      setAnalysis(payload.analysis);
    }
    setReadings((prev) => {
      const exists = prev.some((item) => item._id === payload.reading._id);
      if (exists) return prev;
      return [payload.reading, ...prev];
    });
    setAlertDismissed(false);
    setIsNewAlert(true);
  }, []);

  // Show recommendation alert for 30 seconds then remove
  useEffect(() => {
    if (!latestReading?._id || alertDismissed || !isNewAlert) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setAlertDismissed(true);
      setIsNewAlert(false);
    }, ALERT_DURATION_MS);

    return () => clearTimeout(timer);
  }, [latestReading?._id, alertDismissed, isNewAlert]);

  // Clear Three-Chamber Spirometer Monitoring display if no new reading arrives for 30 seconds
  useEffect(() => {
    if (!chamberReading?._id) {
      return undefined;
    }

    const remainingMs = Math.max(0, chamberLiveExpiresAtRef.current - Date.now());
    if (remainingMs === 0) {
      setChamberReading(null);
      return undefined;
    }

    const chamberTimer = setTimeout(() => {
      setChamberReading(null);
    }, remainingMs);

    return () => clearTimeout(chamberTimer);
  }, [chamberReading?._id]);

  const handleStatusChange = useCallback((payload) => {
    if (typeof payload?.monitoringActive === 'boolean') {
      setMonitoringActive(payload.monitoringActive);
    }
  }, []);

  const handleToggleMonitoring = useCallback(async (nextActive) => {
    try {
      setUpdatingMonitoring(true);
      setLoadError('');
      const res = await updateSensorStatus(nextActive);
      setMonitoringActive(Boolean(res.monitoringActive));
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to update monitoring state.');
    } finally {
      setUpdatingMonitoring(false);
    }
  }, []);

  const { socketStatus } = useSpirometerSocket(
    token,
    handleIncomingReading,
    handleStatusChange
  );

  // Automatic fallback sync so UI always updates even if a cloud proxy blocks WebSockets
  useEffect(() => {
    if (!monitoringActive) return undefined;

    const intervalMs = socketStatus === 'connected' ? 4000 : 2500;
    const syncTimer = setInterval(async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const latestRes = await fetchLatestReading();
        const incoming = latestRes?.reading;
        if (!incoming?._id || incoming._id === latestReadingIdRef.current) {
          return;
        }
        const [readingsRes, analysisRes] = await Promise.all([
          fetchReadings(),
          fetchAnalysis(),
        ]);
        latestReadingIdRef.current = incoming._id;
        chamberLiveExpiresAtRef.current = Date.now() + CHAMBER_FRESHNESS_MS;
        setLatestReading(incoming);
        setChamberReading(incoming);
        setReadings(readingsRes.readings || []);
        setAnalysis(analysisRes.analysis || null);
        setAlertDismissed(false);
        setIsNewAlert(true);
      } catch {
        // Ignore transient background sync errors
      }
    }, intervalMs);

    return () => clearInterval(syncTimer);
  }, [monitoringActive, socketStatus]);

  const filteredReadings = useMemo(() => {
    return readings.filter((item) => {
      if (statusFilter && item.performanceStatus !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [readings, statusFilter]);

  const handleSelectTab = useCallback((nextTab) => {
    const safeTab = VALID_TABS.includes(nextTab) ? nextTab : 'dashboard';
    setActiveTab(safeTab);
    localStorage.setItem(TAB_STORAGE_KEY, safeTab);
    window.history.pushState(null, '', `/${safeTab}`);
  }, []);

  useEffect(() => {
    const expectedPath = `/${activeTab}`;
    if (window.location.pathname !== expectedPath || window.location.hash) {
      window.history.replaceState(null, '', expectedPath);
    }
    localStorage.setItem(TAB_STORAGE_KEY, activeTab);

    const onPopState = () => {
      const next = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
      if (VALID_TABS.includes(next)) {
        setActiveTab(next);
        localStorage.setItem(TAB_STORAGE_KEY, next);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [activeTab]);

  return (
    <DashboardLayout
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      onLogout={logout}
      user={user}
      socketStatus={socketStatus}
      latestReading={latestReading}
    >
      {loadError && (
        <div className="mb-5 flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={loadAllData}
            className="rounded-lg bg-red-600 px-3 py-1 font-semibold text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {loadingData ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-100 bg-white shadow-card">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#6D5BD0]/20 border-t-[#6D5BD0]" />
            <p className="text-xs font-medium text-slate-500">
              Loading spirometer measurements...
            </p>
          </div>
        </div>
      ) : activeTab === 'dashboard' ? (
        <DashboardPage
          latestReading={latestReading}
          chamberReading={chamberReading}
          readings={readings}
          filteredReadings={filteredReadings}
          analysis={analysis}
          monitoringActive={monitoringActive}
          updatingMonitoring={updatingMonitoring}
          onToggleMonitoring={handleToggleMonitoring}
          isNewAlert={isNewAlert}
          alertDismissed={alertDismissed}
          onDismissAlert={() => setAlertDismissed(true)}
        />
      ) : activeTab === 'analysis' ? (
        <AnalysisPage latestReading={chamberReading} analysis={analysis} />
      ) : (
        <HistoryPage
          readings={readings}
          filteredReadings={filteredReadings}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />
      )}
    </DashboardLayout>
  );
}

function AppGate() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6FA]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#6D5BD0]/20 border-t-[#6D5BD0]" />
          <p className="text-xs font-semibold text-slate-500">
            Verifying session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return <AuthenticatedApp key={user?.id || 'auth'} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppGate />
    </AuthProvider>
  );
}
