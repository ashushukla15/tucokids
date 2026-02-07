import { useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { DashboardData } from '../types/index';

interface PerformanceChartsProps {
  data: DashboardData[];
  osaTrend?: any[];
  gmvTrend?: any[];
  platformOos?: any[];
  darkMode: boolean;
}

export function PerformanceCharts({  osaTrend, gmvTrend, platformOos, darkMode }: PerformanceChartsProps) {
  // Merge OSA and GMV trends by date
  // This replaces local aggregation from 'data' prop
  const trendData = useMemo(() => {
    // If we have no API data, return empty array to trigger No Data state
    if (!osaTrend || !gmvTrend) return [];

    const merged: Record<string, any> = {};

    // Process OSA Trend
    osaTrend.forEach(d => {
      const dateStr = String(d.date).split('T')[0];
      merged[dateStr] = {
        date: dateStr.slice(5), // MM-DD format for chart axis
        fullDate: dateStr,      // YYYY-MM-DD for sorting
        osa: Number(d.osa_pct) || 0,
        oosCount: Number(d.oos_instances) || 0,
        gmvLoss: 0 // Will initialize or update below
      };
    });

    // Process GMV Trend
    gmvTrend.forEach(d => {
      const dateStr = String(d.date).split('T')[0];
      if (!merged[dateStr]) {
        merged[dateStr] = {
          date: dateStr.slice(5),
          fullDate: dateStr,
          osa: 0,
          oosCount: 0,
          gmvLoss: 0 // Will update below
        };
      }
      // GMV Loss is in raw units. Convert to Thousands (K) for display
      merged[dateStr].gmvLoss = Math.round((Number(d.gmv_loss) || 0) / 1000);
    });

    return Object.values(merged)
      .sort((a: any, b: any) => a.fullDate.localeCompare(b.fullDate))
      .slice(-14); // Keep last 14 data points for cleaner view
  }, [osaTrend, gmvTrend]);

  // Process Platform OOS Data
  const platformOOSData = useMemo(() => {
    if (!platformOos) return [];
    return platformOos.map((p: any) => ({
      platform: p.platform_name,
      count: Number(p.oos_instances) || 0
    })).sort((a: any, b: any) => b.count - a.count);
  }, [platformOos]);

  // Determine if we have valid data to show
  const noData = !trendData.length && !platformOOSData.length;

  if (noData) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* OSA Trend Fallback */}
        <div className={`rounded-lg border p-6 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
          <h3 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>OSA % Trend</h3>
          <div className={`h-[280px] flex items-center justify-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            No data available for selected filters
          </div>
        </div>
        {/* OOS by Platform Fallback */}
        <div className={`rounded-lg border p-6 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
          <h3 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>OOS Instances by Platform</h3>
          <div className={`h-[280px] flex items-center justify-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            No data available for selected filters
          </div>
        </div>
        {/* GMV Loss Trend Fallback */}
        <div className={`rounded-lg border p-6 lg:col-span-2 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
          <h3 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>GMV Loss Trend (Thousands)</h3>
          <div className={`h-[280px] flex items-center justify-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            No data available for selected filters
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: OSA % Trend */}
      <div className={`rounded-lg border p-6 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>OSA % Trend</h3>
          {/* Removed local filters (Platform/Weekday) as Global Filters now control the API data */}
        </div>
        {trendData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#f0f0f0'} />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: darkMode ? '#9ca3af' : '#666' }} stroke={darkMode ? '#4b5563' : '#666'} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: darkMode ? '#9ca3af' : '#666' }} stroke={darkMode ? '#4b5563' : '#666'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: darkMode ? '#1f2937' : '#fff',
                  border: darkMode ? '1px solid #374151' : '1px solid #e5e7eb',
                  color: darkMode ? '#fff' : '#000'
                }}
                formatter={(value: any) => [`${value}%`, 'OSA']}
              />
              <Line type="monotone" dataKey="osa" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className={`h-[280px] flex items-center justify-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            No trend data available
          </div>
        )}
      </div>

      {/* Chart 2: OOS Instances by Platform */}
      <div className={`rounded-lg border p-6 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
        <h3 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>OOS Instances by Platform</h3>
        {platformOOSData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={platformOOSData}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#f0f0f0'} />
              <XAxis
                dataKey="platform"
                tick={{ fontSize: 11, fill: darkMode ? '#9ca3af' : '#666' }}
                stroke={darkMode ? '#4b5563' : '#666'}
              />
              <YAxis tick={{ fontSize: 12, fill: darkMode ? '#9ca3af' : '#666' }} stroke={darkMode ? '#4b5563' : '#666'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: darkMode ? '#1f2937' : '#fff',
                  border: darkMode ? '1px solid #374151' : '1px solid #e5e7eb',
                  color: darkMode ? '#fff' : '#000'
                }}
                formatter={(value: any) => [value, 'OOS Count']}
              />
              <Bar dataKey="count" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className={`h-[280px] flex items-center justify-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            No platform data available
          </div>
        )}
      </div>

      {/* Chart 3: GMV Loss Trend */}
      <div className={`rounded-lg border p-6 lg:col-span-2 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
        <h3 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>GMV Loss Trend (Thousands)</h3>
        {trendData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#f0f0f0'} />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: darkMode ? '#9ca3af' : '#666' }} stroke={darkMode ? '#4b5563' : '#666'} />
              <YAxis tick={{ fontSize: 12, fill: darkMode ? '#9ca3af' : '#666' }} stroke={darkMode ? '#4b5563' : '#666'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: darkMode ? '#1f2937' : '#fff',
                  border: darkMode ? '1px solid #374151' : '1px solid #e5e7eb',
                  color: darkMode ? '#fff' : '#000'
                }}
                formatter={(value: any) => [`₹${value}K`, 'GMV Loss']}
              />
              <Area type="monotone" dataKey="gmvLoss" stroke="#ef4444" fill={darkMode ? '#7f1d1d' : '#fee2e2'} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className={`h-[280px] flex items-center justify-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            No trend data available
          </div>
        )}
      </div>
    </div>
  );
}