// import React, { useState, useEffect, useCallback } from 'react';
// import { DashboardHeader } from '../components/DashboardHeader'
// import { KPICards } from '../components/KPICards';
// import { Filters } from '../components/Filters';
// import { PerformanceCharts } from '../components/PerformanceCharts';
// import { TopMovers } from '../components/TopMovers';
// import { DiscountingAnalysis } from '../components/DiscountingAnalysis';
// import { AssortmentTracking } from '../components/AssortmentTracking';
// import { DiagnosticTable } from '../components/DiagnosticTable';
// import {
//   fetchAllFilters,
//   fetchSkuDiagnosticView,
//   fetchPlatformOverview,
//   checkHealth,
//   type SkuDiagnosticRow,
//   type FilterOptions,
//   type PlatformOverview
// } from '../utils/api';
// import type { FilterState, DashboardData } from '../types/index';

// export default function App() {
//   const [darkMode, setDarkMode] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [apiConnected, setApiConnected] = useState(false);

//   // Data states
//   const [diagnosticData, setDiagnosticData] = useState<DashboardData[]>([]);
//   const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null);
//   const [platformOverview, setPlatformOverview] = useState<PlatformOverview | null>(null);
//   const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });

//   const today = new Date();
//   const sevenDaysAgo = new Date(today);
//   sevenDaysAgo.setDate(today.getDate() - 7);

//   const [filters, setFilters] = useState<FilterState>({
//     platform: ['All'],
//     city: ['All'],
//     areaName: ['All'],
//     pincode: ['All'],
//     dateRange: 'Last 7 Days',
//     weekday: ['All'],
//     startDate: sevenDaysAgo.toISOString().split('T')[0],
//     endDate: today.toISOString().split('T')[0]
//   });

//   // Transform API data to match DashboardData type
//   const transformApiData = (apiData: SkuDiagnosticRow[]): DashboardData[] => {
//     return apiData.map(row => ({
//       date: row.crawl_time?.split('T')[0] || '',
//       platform: row.platform_name || '',
//       skuName: row.sku_name || '',
//       city: row.city || '',
//       areaName: row.area_name || '',
//       pincode: String(row.pincode || ''),
//       availabilityStatus: row.status === 'In Stock' ? 'In Stock' : 'OOS',
//       osa: row.osa_pct || 0,
//       productUrl: '',
//       productImage: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=100&h=100&fit=crop',
//       mrp: 0,
//       sellingPrice: 0,
//       discount: row.discount_pct || 0,
//       gmvLoss: row.gmv_loss || 0,
//       assortmentFlag: row.assortment === 'Listed' ? 'Listed' : 'Not Listed',
//       crawlTime: row.crawl_time ? new Date(row.crawl_time).toLocaleString() : ''
//     }));
//   };

//   // Build API filter params
//   const getApiFilters = useCallback(() => ({
//     platform_name: filters.platform.includes('All') ? undefined : filters.platform[0],
//     city: filters.city.includes('All') ? undefined : filters.city[0],
//     area_name: filters.areaName.includes('All') ? undefined : filters.areaName[0],
//     pincode: filters.pincode.includes('All') ? undefined : filters.pincode[0],
//     weekday: filters.weekday.includes('All') ? undefined : filters.weekday[0],
//     start_date: filters.startDate,
//     end_date: filters.endDate
//   }), [filters]);

//   // Initial load - check API and fetch filter options
//   useEffect(() => {
//     async function init() {
//       try {
//         const isHealthy = await checkHealth();
//         setApiConnected(isHealthy);

//         if (isHealthy) {
//           const options = await fetchAllFilters();
//           setFilterOptions(options);
//         }
//       } catch (err) {
//         console.error('Failed to connect to API:', err);
//         setApiConnected(false);
//       }
//     }
//     init();
//   }, []);

//   // Fetch data when filters change
//   useEffect(() => {
//     async function fetchData() {
//       if (!apiConnected) return;

//       setLoading(true);
//       setError(null);

//       try {
//         const apiFilters = getApiFilters();

//         // Fetch diagnostic data
//         const diagnosticResponse = await fetchSkuDiagnosticView({
//           ...apiFilters,
//           page: pagination.page,
//           limit: pagination.limit
//         });

//         setDiagnosticData(transformApiData(diagnosticResponse.data));
//         setPagination(prev => ({ ...prev, total: diagnosticResponse.pagination.total }));

//         // Fetch platform overview
//         const overviewResponse = await fetchPlatformOverview(apiFilters);
//         setPlatformOverview(overviewResponse.data);

//       } catch (err) {
//         console.error('Failed to fetch data:', err);
//         setError(err instanceof Error ? err.message : 'Failed to fetch data');
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchData();
//   }, [filters, pagination.page, apiConnected, getApiFilters]);

//   // Show connection error if API is not available
//   if (!apiConnected && !loading) {
//     return (
//       <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-950' : 'bg-gray-50'}`}>
//         <div className="text-center p-8">
//           <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
//             API Connection Error
//           </h2>
//           <p className={`mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
//             Unable to connect to the backend API at http://localhost:3000
//           </p>
//           <button
//             onClick={() => window.location.reload()}
//             className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//           >
//             Retry
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className={`min-h-screen transition-colors duration-200 ${darkMode ? 'bg-gray-950' : 'bg-gray-50'}`}>
//       <DashboardHeader darkMode={darkMode} setDarkMode={setDarkMode} />

//       <div className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">
//         {error && (
//           <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
//             {error}
//           </div>
//         )}

//         <Filters
//           filters={filters}
//           setFilters={setFilters}
//           data={diagnosticData}
//           darkMode={darkMode}
//           filterOptions={filterOptions}
//         />

//         <KPICards
//           data={diagnosticData}
//           darkMode={darkMode}
//           platformOverview={platformOverview}
//           loading={loading}
//         />

//         <PerformanceCharts data={diagnosticData} darkMode={darkMode} />

//         <TopMovers data={diagnosticData} darkMode={darkMode} />

//         <DiscountingAnalysis data={diagnosticData} darkMode={darkMode} />

//         <AssortmentTracking data={diagnosticData} darkMode={darkMode} />

//         <Filters
//           filters={filters}
//           setFilters={setFilters}
//           data={diagnosticData}
//           darkMode={darkMode}
//           filterOptions={filterOptions}
//         />

//         <DiagnosticTable
//           data={diagnosticData}
//           darkMode={darkMode}
//           loading={loading}
//           pagination={pagination}
//           onPageChange={(page) => setPagination(prev => ({ ...prev, page }))}
//         />
//       </div>
//     </div>
//   );
// }