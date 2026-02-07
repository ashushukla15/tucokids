import { useMemo } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Package } from 'lucide-react';
import type { DashboardData } from '../types/index';

interface AssortmentTrackingProps {
  data: DashboardData[];
  darkMode: boolean;
}

export function AssortmentTracking({ data, darkMode }: AssortmentTrackingProps) {
  const assortmentStatus = useMemo(() => {
    const listed = data.filter(d => d.assortmentFlag === 'Listed').length;
    const notListed = data.filter(d => d.assortmentFlag === 'Not Listed').length;
    
    return [
      { name: 'Listed', value: listed, color: '#10b981' },
      { name: 'Not Listed', value: notListed, color: '#ef4444' }
    ];
  }, [data]);

  const platformCoverage = useMemo(() => {
    const byPlatform = data.reduce((acc, d) => {
      if (!acc[d.platform]) {
        acc[d.platform] = { listed: 0, total: 0 };
      }
      acc[d.platform].total++;
      if (d.assortmentFlag === 'Listed') {
        acc[d.platform].listed++;
      }
      return acc;
    }, {} as Record<string, any>);

    return Object.entries(byPlatform).map(([platform, data]: [string, any]) => ({
      platform,
      coverage: Math.round((data.listed / data.total) * 100)
    }));
  }, [data]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className={`rounded-lg border p-6 ${
        darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
      }`}>
        <div className="flex items-center gap-2 mb-4">
          <Package className="w-5 h-5 text-blue-600" />
          <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Assortment Status</h3>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={assortmentStatus}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {assortmentStatus.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ 
              backgroundColor: darkMode ? '#1f2937' : '#fff',
              border: darkMode ? '1px solid #374151' : '1px solid #e5e7eb',
              color: darkMode ? '#fff' : '#000'
            }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-4 mt-4">
          {assortmentStatus.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{item.name}: {item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={`lg:col-span-2 rounded-lg border p-6 ${
        darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
      }`}>
        <h3 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Platform Coverage %</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={platformCoverage}>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#f0f0f0'} />
            <XAxis dataKey="platform" tick={{ fontSize: 11, fill: darkMode ? '#9ca3af' : '#666' }} stroke={darkMode ? '#4b5563' : '#666'} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: darkMode ? '#9ca3af' : '#666' }} stroke={darkMode ? '#4b5563' : '#666'} />
            <Tooltip contentStyle={{ 
              backgroundColor: darkMode ? '#1f2937' : '#fff',
              border: darkMode ? '1px solid #374151' : '1px solid #e5e7eb',
              color: darkMode ? '#fff' : '#000'
            }} />
            <Bar dataKey="coverage" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}