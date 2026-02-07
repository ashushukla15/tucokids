import { useState, useEffect, useCallback } from 'react';
import { DashboardHeader } from './components/DashboardHeader';
import { KPICards } from './components/KPICards';
import { Filters } from './components/Filters';
import { PerformanceCharts } from './components/PerformanceCharts';
import { TopMovers } from './components/TopMovers';
import { DiscountingAnalysis } from './components/DiscountingAnalysis';
import { AssortmentTracking } from './components/AssortmentTracking';
import { DiagnosticTable } from './components/DiagnosticTable';
import {
  fetchAllFilters,
  fetchSkuDiagnosticView,
  fetchPlatformOverview,
  fetchTopGainers,
  fetchTopDecliners,
  fetchDiscountStats,
  fetchOsaTrend,
  fetchGmvTrend,
  fetchOosByPlatform,
  fetchHighDiscountLowOsa,
  checkHealth,
  fetchDiagnosticExport,
  type SkuDiagnosticRow,
  type FilterOptions,
  type PlatformOverview,
  type DiscountStat
} from './utils/api';
import type { FilterState, DashboardData } from './types/index';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiConnected, setApiConnected] = useState(false);

  // Data states
  const [diagnosticData, setDiagnosticData] = useState<DashboardData[]>([]);
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null);
  const [platformOverview, setPlatformOverview] = useState<PlatformOverview | null>(null);
  const [topGainers, setTopGainers] = useState<any[]>([]);
  const [topDecliners, setTopDecliners] = useState<any[]>([]);
  const [discountStats, setDiscountStats] = useState<DiscountStat[]>([]);
  const [osaTrend, setOsaTrend] = useState<any[]>([]);
  const [gmvTrend, setGmvTrend] = useState<any[]>([]);
  const [platformOos, setPlatformOos] = useState<any[]>([]);
  const [highDiscountProducts, setHighDiscountProducts] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });

  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 7);

  const [filters, setFilters] = useState<FilterState>({
    platform: ['All'],
    city: ['All'],
    areaName: ['All'],
    pincode: ['All'],
    dateRange: 'Last 7 Days',
    weekday: ['All'],
    startDate: sevenDaysAgo.toISOString().split('T')[0],
    endDate: today.toISOString().split('T')[0]
  });

  // Transform API data to match DashboardData type
  const transformApiData = (apiData: SkuDiagnosticRow[]): DashboardData[] => {
    return apiData.map(row => ({
      date: row.crawl_time?.split('T')[0] || '',
      platform: row.platform_name || '',
      skuName: row.sku_name || '',
      city: row.city || '',
      areaName: row.area_name || '',
      pincode: String(row.pincode || ''),
      availabilityStatus: row.status === 'In Stock' ? 'In Stock' : 'OOS',
      osa: Number(row.osa_pct) || 0,
      productUrl: '',
      productImage: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=100&h=100&fit=crop',
      alignedPrice: Number(row.avg_aligned_price) || 0,
      mrp: Number(row.avg_mrp) || 0,
      sellingPrice: Number(row.avg_selling_price) || 0,
      discount: Number(row.discount_pct) || 0,
      gmvLoss: Number(row.gmv_loss) || 0,
      assortmentFlag: row.assortment === 'Listed' ? 'Listed' : 'Not Listed',
      crawlTime: row.crawl_time ? new Date(row.crawl_time).toLocaleString() : ''
    }));
  };

  // Build API filter params
  const getApiFilters = useCallback(() => ({
    platform_name: filters.platform.includes('All') ? undefined : filters.platform[0],
    city: filters.city.includes('All') ? undefined : filters.city[0],
    area_name: filters.areaName.includes('All') ? undefined : filters.areaName[0],
    pincode: filters.pincode.includes('All') ? undefined : filters.pincode[0],
    weekday: filters.weekday.includes('All') ? undefined : filters.weekday[0],
    start_date: filters.startDate,
    end_date: filters.endDate
  }), [filters]);

  // Initial load - check API and fetch filter options
  useEffect(() => {
    async function init() {
      try {
        const isHealthy = await checkHealth();
        setApiConnected(isHealthy);

        if (isHealthy) {
          const options = await fetchAllFilters();
          setFilterOptions(options);
        }
      } catch (err) {
        console.error('Failed to connect to API:', err);
        setApiConnected(false);
      }
    }
    init();
  }, []);

  // Fetch data when filters change
  useEffect(() => {
    async function fetchData() {
      if (!apiConnected) return;

      setLoading(true);
      setError(null);

      try {
        const params = { ...getApiFilters(), page: pagination.page, limit: pagination.limit };

        // Fetch all data in parallel for better performance
        const [
          diagnosticResponse,
          platformResponse,
          gainersResponse,
          declinersResponse,
          discountStatsResponse,
          osaTrendResponse,
          gmvTrendResponse,
          oosResponse,
          highDiscountResponse
        ] = await Promise.all([
          fetchSkuDiagnosticView(params),
          fetchPlatformOverview(getApiFilters()),
          fetchTopGainers(getApiFilters()),
          fetchTopDecliners(getApiFilters()),
          fetchDiscountStats(getApiFilters()),
          fetchOsaTrend(getApiFilters()),
          fetchGmvTrend(getApiFilters()),
          fetchOosByPlatform(getApiFilters()),
          fetchHighDiscountLowOsa({ ...getApiFilters(), page: 1, limit: 10 })
        ]);

        setDiagnosticData(transformApiData(diagnosticResponse.data));
        setPagination(diagnosticResponse.pagination);
        setPlatformOverview(platformResponse.data);
        setTopGainers(gainersResponse.data);
        setTopDecliners(declinersResponse.data);
        setDiscountStats(discountStatsResponse.data);
        setOsaTrend(osaTrendResponse.data);
        setGmvTrend(gmvTrendResponse.data);
        setPlatformOos(oosResponse.data);
        setHighDiscountProducts(highDiscountResponse.data);

        setError(null);
      } catch (err) {
        console.error('Data fetch error:', err);
        setError('Failed to fetch dashboard data');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [filters, pagination.page, pagination.limit, filterOptions, getApiFilters]);

  const handleExport = async () => {
    try {
      const apiFilters = getApiFilters();
      const response = await fetchDiagnosticExport(apiFilters);
      if (response.success && response.data) {
        const headers = [
          'Crawl Date', 'Weekday', 'SKU Name', 'Platform', 'City', 'Area Name', 'Pincode',
          'Availability Status', 'OSA Remark', 'GMV Loss', 'Discount %', 'MRP', 'Selling Price', 'Assortment', 'Crawl Time'
        ];

        // Map backend keys to CSV row order
        const rows = response.data.map((row: any) => [
          row.crawled_date,
          row.weekday,
          `"${row.sku_name?.replace(/"/g, '""') || ''}"`, // Handle commas/quotes
          row.platform_name,
          row.city,
          `"${row.area_name?.replace(/"/g, '""') || ''}"`,
          row.pincode,
          row.status,
          row.osa_remark || '',
          row.gmv_loss,
          row.discount_pct,
          row.mrp,
          row.selling_price,
          row.assortment,
          row.crawl_time
        ]);

        const csvContent = [
          headers.join(','),
          ...rows.map((row: any[]) => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `corn_analytics_export_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Export failed:', err);
      setError('Failed to export data');
    }
  };

  // Show connection error if API is not available
  if (!apiConnected && !loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-950' : 'bg-gray-50'}`}>
        <div className="text-center p-8">
          <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            API Connection Error
          </h2>
          <p className={`mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Unable to connect to the backend API at http://localhost:3000
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-200 ${darkMode ? 'bg-gray-950' : 'bg-gray-50'}`}>
      <DashboardHeader darkMode={darkMode} setDarkMode={setDarkMode} />

      <div className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <Filters
          filters={filters}
          setFilters={setFilters}
          data={diagnosticData}
          darkMode={darkMode}
          filterOptions={filterOptions}
        />

        <KPICards
          data={diagnosticData}
          darkMode={darkMode}
          platformOverview={platformOverview}
          loading={loading}
        />

        <PerformanceCharts
          data={diagnosticData} // Keeping for now but unused by new logic
          osaTrend={osaTrend}
          gmvTrend={gmvTrend}
          platformOos={platformOos}
          darkMode={darkMode}
        />

        <TopMovers
          gainers={topGainers}
          losers={topDecliners}
          darkMode={darkMode}
          loading={loading}
        />

        <DiscountingAnalysis
          data={diagnosticData} // Keeping for now if needed, but props will override
          stats={discountStats}
          highDiscountProducts={highDiscountProducts}
          darkMode={darkMode}
        />

        <AssortmentTracking data={diagnosticData} darkMode={darkMode} />

        <Filters
          filters={filters}
          setFilters={setFilters}
          data={diagnosticData}
          darkMode={darkMode}
          filterOptions={filterOptions}
        />

        <DiagnosticTable
          data={diagnosticData}
          darkMode={darkMode}
          loading={loading}
          pagination={pagination}
          onPageChange={(page) => setPagination(prev => ({ ...prev, page }))}
          onExport={handleExport}
        />
      </div>
    </div>
  );
}