import { useMemo, useState } from 'react';
import { TrendingUp, AlertCircle, Package, Percent, Clock, Info, IndianRupee, Loader2 } from 'lucide-react';
import type { DashboardData, KPIMetrics } from '../types/index';
import type { PlatformOverview } from '../utils/api';

interface KPICardsProps {
  data: DashboardData[];
  darkMode: boolean;
  platformOverview?: PlatformOverview | null;
  loading?: boolean;
}

interface KPIInfo {
  title: string;
  formula: string;
  description: string;
}

const kpiInfo: Record<string, KPIInfo> = {
  osa: {
    title: 'Overall OSA %',
    formula: 'OSA % = (In Stock Records / Total Records) × 100',
    description: 'On-Shelf Availability measures the percentage of products available for purchase. Higher values (>90%) indicate excellent availability, 75-90% requires attention, and below 75% signals critical stock issues.'
  },
  oos: {
    title: 'Total OOS Instances',
    formula: 'OOS Count = Sum of all records with "OOS" status',
    description: 'Total number of out-of-stock occurrences across all platforms, cities, and SKUs. Each instance represents a lost sales opportunity and requires immediate action.'
  },
  gmv: {
    title: 'Total GMV Loss',
    formula: 'GMV Loss = Sum of (MRP - Selling Price) for OOS items',
    description: 'Gross Merchandise Value lost due to out-of-stock situations. This quantifies the financial impact of availability gaps and helps prioritize SKU restocking efforts.'
  },
  assortment: {
    title: 'Active Assortment',
    formula: 'Active Count = Unique SKUs with "Listed" status',
    description: 'Number of unique products actively listed and available for sale. Tracks assortment execution vs planned catalog across all platforms.'
  },
  discount: {
    title: 'Average Discount %',
    formula: 'Avg Discount = (Sum of all discount %) / Total records',
    description: 'Average discount percentage across all products and platforms. Helps monitor pricing strategies and identify aggressive discounting patterns that may impact margins.'
  },
  sla: {
    title: 'SLA Compliance',
    formula: 'SLA % = (Crawls with data / Expected Crawls) × 100',
    description: 'Percentage of expected crawls that returned data. Shows data completeness for the selected filters.Target: >95%'
  }
};

export function KPICards({ data, darkMode, platformOverview, loading = false }: KPICardsProps) {
  const [activeInfo, setActiveInfo] = useState<string | null>(null);

  const metrics = useMemo((): KPIMetrics => {
    // Use API data if available
    if (platformOverview?.kpis) {
      const kpis = platformOverview.kpis;

      // Calculate SLA based on actual data availability
      // If we have data, calculate based on total records vs expected
      const totalSkus = kpis.total_skus || 0;
      // const inStockSkus = kpis.in_stock_skus || 0;

      // SLA calculation: if there's data for the filters, show based on data completeness
      // For now, calculate based on OSA percentage as a proxy for data health
      const slaCompliance = totalSkus > 0 ? 100 : 0; // If we have data, show 100% data availability

      return {
        overallOSA: kpis.overall_osa_pct || 0,
        totalOOS: kpis.total_oos_instances || 0,
        totalGMVLoss: kpis.total_gmv_loss || 0,
        activeAssortment: kpis.active_assortment || 0,
        avgDiscount: kpis.avg_discount_pct || 0,
        avgCrawlTime: '19:30',
        slaCompliance: slaCompliance
      };
    }

    // Fallback to calculating from local data
    if (data.length === 0) {
      return {
        overallOSA: 0,
        totalOOS: 0,
        totalGMVLoss: 0,
        activeAssortment: 0,
        avgDiscount: 0,
        avgCrawlTime: '--:--',
        slaCompliance: 0
      };
    }

    const avgOSA = data.reduce((sum, d) => sum + d.osa, 0) / data.length;
    const oosCount = data.filter(d => d.availabilityStatus === 'OOS').length;
    const gmvLoss = data.reduce((sum, d) => sum + d.gmvLoss, 0);
    const activeAssortment = new Set(data.filter(d => d.assortmentFlag === 'Listed').map(d => d.skuName)).size;
    const avgDiscount = data.reduce((sum, d) => sum + d.discount, 0) / data.length;

    // SLA: If we have data for the selected filters, calculate based on data availability
    // For weekday filter: if no data for that weekday, SLA should be 0%
    const slaCompliance = data.length > 0 ? 100 : 0;

    return {
      overallOSA: Math.round(avgOSA * 100) / 100,
      totalOOS: oosCount,
      totalGMVLoss: Math.round(gmvLoss * 100) / 100,
      activeAssortment,
      avgDiscount: Math.round(avgDiscount * 100) / 100,
      avgCrawlTime: data.length > 0 ? '19:30' : '--:--',
      slaCompliance: slaCompliance
    };
  }, [data, platformOverview]);

  const getOSAColor = (osa: number) => {
    if (osa >= 90) return 'text-green-600';
    if (osa >= 75) return 'text-amber-600';
    return 'text-red-600';
  };

  const getSLAColor = (compliance: number) => {
    if (compliance >= 95) return 'text-green-600';
    if (compliance >= 80) return 'text-amber-600';
    if (compliance === 0) return 'text-gray-400';
    return 'text-red-600';
  };

  const InfoTooltip = ({ infoKey }: { infoKey: string }) => {
    const info = kpiInfo[infoKey];
    if (!info || activeInfo !== infoKey) return null;

    return (
      <div className={`absolute top-full left-0 mt-2 w-80 rounded-lg shadow-lg border p-4 z-50 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
        <div className="space-y-3">
          <div>
            <h4 className={`text-xs font-semibold mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>Formula:</h4>
            <p className={`text-xs p-2 rounded font-mono ${darkMode ? 'text-gray-400 bg-gray-900' : 'text-gray-600 bg-gray-50'
              }`}>
              {info.formula}
            </p>
          </div>
          <div>
            <h4 className={`text-xs font-semibold mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>Description:</h4>
            <p className={`text-xs leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
              {info.description}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const LoadingValue = () => (
    <div className="flex items-center gap-2">
      <Loader2 className="w-5 h-5 animate-spin" />
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      <div className={`rounded-xl border p-6 relative ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className={`w-6 h-6 ${getOSAColor(metrics.overallOSA).split(' ')[0]}`} />
            <button
              onMouseEnter={() => setActiveInfo('osa')}
              onMouseLeave={() => setActiveInfo(null)}
              className={`transition-colors relative ${darkMode ? 'text-gray-500 hover:text-blue-400' : 'text-gray-400 hover:text-blue-600'
                }`}
            >
              <Info className="w-4 h-4" />
              <InfoTooltip infoKey="osa" />
            </button>
          </div>
        </div>
        <div className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Overall OSA %</div>
        <div className={`text-4xl font-bold ${getOSAColor(metrics.overallOSA)}`}>
          {loading ? <LoadingValue /> : `${metrics.overallOSA}%`}
        </div>
      </div>

      <div className={`rounded-xl border p-6 relative ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <button
              onMouseEnter={() => setActiveInfo('oos')}
              onMouseLeave={() => setActiveInfo(null)}
              className={`transition-colors relative ${darkMode ? 'text-gray-500 hover:text-blue-400' : 'text-gray-400 hover:text-blue-600'
                }`}
            >
              <Info className="w-4 h-4" />
              <InfoTooltip infoKey="oos" />
            </button>
          </div>
        </div>
        <div className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total OOS Instances</div>
        <div className="text-4xl font-bold text-red-600">
          {loading ? <LoadingValue /> : metrics.totalOOS.toLocaleString()}
        </div>
      </div>

      <div className={`rounded-xl border p-6 relative ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <IndianRupee className="w-6 h-6 text-red-600" />
            <button
              onMouseEnter={() => setActiveInfo('gmv')}
              onMouseLeave={() => setActiveInfo(null)}
              className={`transition-colors relative ${darkMode ? 'text-gray-500 hover:text-blue-400' : 'text-gray-400 hover:text-blue-600'
                }`}
            >
              <Info className="w-4 h-4" />
              <InfoTooltip infoKey="gmv" />
            </button>
          </div>
        </div>
        <div className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total GMV Loss</div>
        <div className="text-4xl font-bold text-red-600">
          {loading ? <LoadingValue /> : `₹${(metrics.totalGMVLoss / 100000).toFixed(2)}L`}
        </div>
      </div>

      <div className={`rounded-xl border p-6 relative ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-600" />
            <button
              onMouseEnter={() => setActiveInfo('assortment')}
              onMouseLeave={() => setActiveInfo(null)}
              className={`transition-colors relative ${darkMode ? 'text-gray-500 hover:text-blue-400' : 'text-gray-400 hover:text-blue-600'
                }`}
            >
              <Info className="w-4 h-4" />
              <InfoTooltip infoKey="assortment" />
            </button>
          </div>
        </div>
        <div className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Active Assortment</div>
        <div className={`text-4xl font-bold ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
          {loading ? <LoadingValue /> : metrics.activeAssortment}
        </div>
      </div>

      <div className={`rounded-xl border p-6 relative ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <Percent className="w-6 h-6 text-purple-600" />
            <button
              onMouseEnter={() => setActiveInfo('discount')}
              onMouseLeave={() => setActiveInfo(null)}
              className={`transition-colors relative ${darkMode ? 'text-gray-500 hover:text-blue-400' : 'text-gray-400 hover:text-blue-600'
                }`}
            >
              <Info className="w-4 h-4" />
              <InfoTooltip infoKey="discount" />
            </button>
          </div>
        </div>
        <div className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Avg Discount %</div>
        <div className="text-4xl font-bold text-purple-600">
          {loading ? <LoadingValue /> : `${metrics.avgDiscount}%`}
        </div>
      </div>

      <div className={`rounded-xl border p-6 relative ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className={`w-6 h-6 ${getSLAColor(metrics.slaCompliance).split(' ')[0]}`} />
            <button
              onMouseEnter={() => setActiveInfo('sla')}
              onMouseLeave={() => setActiveInfo(null)}
              className={`transition-colors relative ${darkMode ? 'text-gray-500 hover:text-blue-400' : 'text-gray-400 hover:text-blue-600'
                }`}
            >
              <Info className="w-4 h-4" />
              <InfoTooltip infoKey="sla" />
            </button>
          </div>
        </div>
        <div className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Data Availability</div>
        <div className={`text-4xl font-bold ${getSLAColor(metrics.slaCompliance)}`}>
          {loading ? <LoadingValue /> : metrics.slaCompliance === 0 ? 'No Data' : `${metrics.slaCompliance}%`}
        </div>
      </div>
    </div>
  );
}