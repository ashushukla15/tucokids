import { useState, useMemo } from 'react';
import { Download, Search, Loader2 } from 'lucide-react';
import type { DashboardData } from '../types/index';
import { PlatformBadge } from '../components/PlatformBadge';

interface DiagnosticTableProps {
  data: DashboardData[];
  darkMode: boolean;
  loading?: boolean;
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
  onPageChange?: (page: number) => void;
  onExport?: () => void;
}

export function DiagnosticTable({
  data,
  darkMode,
  loading = false,
  pagination,
  onPageChange,
  onExport
}: DiagnosticTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Use API pagination if provided, otherwise use local pagination
  const useApiPagination = !!pagination && !!onPageChange;
  const [localPage, setLocalPage] = useState(1);
  const rowsPerPage = pagination?.limit || 20;

  const currentPage = useApiPagination ? pagination.page : localPage;
  const setCurrentPage = useApiPagination ? onPageChange : setLocalPage;

  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    const term = searchTerm.toLowerCase();
    return data.filter(d =>
      d.skuName.toLowerCase().includes(term) ||
      d.platform.toLowerCase().includes(term) ||
      d.city.toLowerCase().includes(term) ||
      d.areaName.toLowerCase().includes(term) ||
      d.pincode.includes(term)
    );
  }, [data, searchTerm]);

  // For local pagination only
  const paginatedData = useMemo(() => {
    if (useApiPagination) return filteredData; // API already handles pagination
    const start = (localPage - 1) * rowsPerPage;
    return filteredData.slice(start, start + rowsPerPage);
  }, [filteredData, localPage, rowsPerPage, useApiPagination]);

  const totalPages = useApiPagination
    ? Math.ceil((pagination?.total || 0) / rowsPerPage)
    : Math.ceil(filteredData.length / rowsPerPage);

  const totalRecords = useApiPagination ? pagination?.total || 0 : filteredData.length;

  const exportToCSV = () => {
    const headers = [
      'SKU Name', 'Platform', 'City', 'Area Name', 'Pincode', 'OSA %', 'Availability Status',
      'GMV Loss', 'Discount %', 'Assortment Status', 'Crawl Time', 'Aligned Price', 'MRP', 'Selling Price'
    ];

    const rows = data.map(d => [
      d.skuName,
      d.platform,
      d.city,
      d.areaName,
      d.pincode,
      d.osa,
      d.availabilityStatus,
      d.gmvLoss,
      d.discount,
      d.assortmentFlag,
      d.crawlTime,
      d.alignedPrice,
      d.mrp,
      d.sellingPrice
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const getOSAColor = (osa: number) => {
    if (osa >= 90) return 'text-green-600';
    if (osa >= 75) return 'text-amber-600';
    return 'text-red-600';
  };

  return (
    <div className={`rounded-lg border p-6 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Detailed Diagnostic Table
          {loading && <Loader2 className="inline-block ml-2 w-4 h-4 animate-spin" />}
        </h3>
        <button
          onClick={onExport || exportToCSV}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export to CSV
        </button>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'
            }`} />
          <input
            type="text"
            placeholder="Search by SKU, Platform, City, Area, or Pincode..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (!useApiPagination) setLocalPage(1);
            }}
            className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode
              ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500'
              : 'bg-white border-gray-300 text-gray-900'
              }`}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className={`w-8 h-8 animate-spin ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
            <span className={`ml-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Loading data...</span>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className={`border-b ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-gray-50'
                }`}>
                <th className={`text-left py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>SKU Name</th>
                <th className={`text-left py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Platform</th>
                <th className={`text-left py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>City</th>
                <th className={`text-left py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Area Name</th>
                <th className={`text-left py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Pincode</th>
                <th className={`text-right py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>OSA %</th>
                <th className={`text-center py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Status</th>
                <th className={`text-right py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>GMV Loss</th>
                <th className={`text-right py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Aligned Price</th>
                <th className={`text-right py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>MRP</th>
                <th className={`text-right py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Selling Price</th>
                <th className={`text-right py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Discount %</th>
                <th className={`text-center py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Assortment</th>
                <th className={`text-right py-3 px-4 text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Crawl Time</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, idx) => (
                <tr key={idx} className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'
                  }`}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <img src={row.productImage} alt={row.skuName} className="w-8 h-8 object-cover rounded" />
                      <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>{row.skuName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <PlatformBadge platform={row.platform} size="sm" />
                  </td>
                  <td className={`py-3 px-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>{row.city}</td>
                  <td className={`py-3 px-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>{row.areaName}</td>
                  <td className={`py-3 px-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>{row.pincode}</td>
                  <td className={`text-right py-3 px-4 text-sm font-semibold ${getOSAColor(row.osa)}`}>{row.osa}%</td>
                  <td className="text-center py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${row.availabilityStatus === 'In Stock'
                      ? darkMode
                        ? 'bg-green-900/30 text-green-400 border border-green-800'
                        : 'bg-green-50 text-green-700 border border-green-200'
                      : darkMode
                        ? 'bg-red-900/30 text-red-400 border border-red-800'
                        : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                      {row.availabilityStatus}
                    </span>
                  </td>
                  <td className={`text-right py-3 px-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>₹{row.gmvLoss.toLocaleString()}</td>
                  <td className={`text-right py-3 px-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>₹{row.alignedPrice?.toLocaleString() || 0}</td>
                  <td className={`text-right py-3 px-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>₹{row.mrp?.toLocaleString() || 0}</td>
                  <td className={`text-right py-3 px-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>₹{row.sellingPrice?.toLocaleString() || 0}</td>
                  <td className="text-right py-3 px-4 text-sm font-semibold text-purple-600">{row.discount}%</td>
                  <td className="text-center py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md ${row.assortmentFlag === 'Listed'
                      ? darkMode
                        ? 'bg-blue-900/30 text-blue-400 border border-blue-800'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                      : darkMode
                        ? 'bg-gray-800 text-gray-400 border border-gray-700'
                        : 'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}>
                      {row.assortmentFlag}
                    </span>
                  </td>
                  <td className={`text-right py-3 px-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>{row.crawlTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Showing {((currentPage - 1) * rowsPerPage) + 1} to {Math.min(currentPage * rowsPerPage, totalRecords)} of {totalRecords} results
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage?.(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1 || loading}
              className={`px-3 py-1 rounded ${darkMode
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-600'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400'
                } disabled:cursor-not-allowed`}
            >
              Previous
            </button>
            <span className={`px-3 py-1 ${darkMode ? 'text-gray-400' : 'text-gray-700'}`}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage?.(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages || loading}
              className={`px-3 py-1 rounded ${darkMode
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-600'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400'
                } disabled:cursor-not-allowed`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}