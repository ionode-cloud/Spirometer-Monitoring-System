import ReadingHistoryTable from '../components/ReadingHistoryTable';
import PerformanceChart from '../components/PerformanceChart';

export default function HistoryPage({
  readings,
  filteredReadings,
  searchQuery,
  statusFilter,
  onStatusFilterChange,
}) {
  return (
    <div className="space-y-6">
      <PerformanceChart readings={readings} />

      <ReadingHistoryTable
        readings={filteredReadings}
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={onStatusFilterChange}
        defaultPageSize={10}
        showPageSizeSelector
        title="Complete Reading History"
      />
    </div>
  );
}
