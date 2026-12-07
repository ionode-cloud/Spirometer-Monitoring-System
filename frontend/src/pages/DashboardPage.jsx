import SensorControlPanel from '../components/SensorControlPanel';
import RecommendationAlert from '../components/RecommendationAlert';
import SummaryCards from '../components/SummaryCards';
import ThreeChamberVisualizer from '../components/ThreeChamberVisualizer';
import PerformanceChart from '../components/PerformanceChart';
import AnalysisPanel from '../components/AnalysisPanel';
import ReadingHistoryTable from '../components/ReadingHistoryTable';

export default function DashboardPage({
  latestReading,
  chamberReading,
  readings,
  filteredReadings,
  analysis,
  searchQuery,
  monitoringActive,
  updatingMonitoring,
  onToggleMonitoring,
  isNewAlert,
  alertDismissed,
  onDismissAlert,
}) {
  return (
    <div className="space-y-6">
      <SensorControlPanel
        monitoringActive={monitoringActive}
        updating={updatingMonitoring}
        onToggle={onToggleMonitoring}
      />

      <RecommendationAlert
        analysis={analysis}
        latestReading={latestReading}
        isNewAlert={isNewAlert}
        dismissed={alertDismissed}
        onDismiss={onDismissAlert}
      />

      <SummaryCards latestReading={latestReading} />

      <ThreeChamberVisualizer latestReading={chamberReading} />

      <PerformanceChart readings={readings} />

      <AnalysisPanel analysis={analysis} />

      <ReadingHistoryTable
        readings={filteredReadings}
        searchQuery={searchQuery}
        defaultPageSize={6}
        title="Recent Spirometer Readings"
      />
    </div>
  );
}
