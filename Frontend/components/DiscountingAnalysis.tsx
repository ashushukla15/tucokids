import { useMemo } from 'react';
import { BarChart, Bar, Line, ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Percent } from 'lucide-react';
import type { DashboardData } from '../types/index';
import type { DiscountStat } from '../utils/api';
import { getPlatformLogo } from '../utils/platformLogos';

interface DiscountingAnalysisProps {
  data: DashboardData[];
  stats?: DiscountStat[];
  highDiscountProducts?: any[];
  darkMode: boolean;
}

export function DiscountingAnalysis({ data, stats, highDiscountProducts, darkMode }: DiscountingAnalysisProps) {
  // 1. Average Discount by Platform
  const platformDiscounts = useMemo(() => {
    const byPlatform = data.reduce((acc, d) => {
      if (!d.platform) return acc;
      if (!acc[d.platform]) {
        acc[d.platform] = { discounts: [], count: 0 };
      }
      acc[d.platform].discounts.push(d.discount);
      acc[d.platform].count++;
      return acc;
    }, {} as Record<string, any>);

    return Object.entries(byPlatform).map(([platform, data]: [string, any]) => ({
      platform,
      avgDiscount: Math.round((data.discounts.reduce((a: number, b: number) => a + b, 0) / data.count) * 10) / 10
    })).sort((a, b) => b.avgDiscount - a.avgDiscount);
  }, [data]);

  // 2. OSA vs Discount Range (Bucketed)
  // Replaces Scatter plot with Bucketed View
  const discountBuckets = useMemo(() => {
    // If we have API stats (global data), use them
    if (stats && stats.length > 0) {
      return stats.map(s => {
        // Handle 50+ special case or generic ranges
        const end = s.range_start + 10;
        const range = s.range_start >= 50 ? '50%+' : `${s.range_start}-${end}%`;
        return {
          range,
          avgOsa: Number(s.avg_osa),
          skuCount: Number(s.sku_count)
        };
      });
    }

    // Fallback: Define buckets: 0-10, 10-20, ... 50+ using visible pagination data
    const bucketSize = 10;
    const maxBucketStart = 50;

    // Initialize buckets
    const buckets: Record<string, { totalOsa: number, count: number, range: string }> = {};
    for (let i = 0; i <= maxBucketStart; i += bucketSize) {
      const range = i === maxBucketStart ? `${i}%+` : `${i}-${i + bucketSize}%`;
      buckets[i] = { totalOsa: 0, count: 0, range };
    }

    data.forEach(d => {
      // Find bucket
      let bucketStart = Math.floor(d.discount / bucketSize) * bucketSize;
      if (bucketStart > maxBucketStart) bucketStart = maxBucketStart;

      if (buckets[bucketStart]) {
        buckets[bucketStart].totalOsa += d.osa || 0;
        buckets[bucketStart].count++;
      }
    });

    return Object.values(buckets)
      .filter(b => b.range) // Ensure valid
      .map(b => ({
        range: b.range,
        avgOsa: b.count > 0 ? Math.round((b.totalOsa / b.count) * 10) / 10 : 0,
        skuCount: b.count
      }));
  }, [data, stats]);

  const discountTable = useMemo(() => {
    // Use API data if available, otherwise fallback to client-side filtering
    if (highDiscountProducts && highDiscountProducts.length > 0) {
      return highDiscountProducts.slice(0, 10).map(d => ({
        sku: d.product_name,
        image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=100&h=100&fit=crop',
        platform: d.platform_name,
        mrp: d.avg_mrp,
        sellingPrice: d.avg_sp,
        discount: d.avg_discount_pct,
        osa: d.osa_pct
      }));
    }

    // Fallback: High discount with low availability from filtered data
    return data
      .filter(d => d.discount > 20 && d.osa < 80)
      .slice(0, 10)
      .map(d => ({
        sku: d.skuName,
        image: d.productImage,
        platform: d.platform,
        mrp: d.mrp,
        sellingPrice: d.sellingPrice,
        discount: d.discount,
        osa: d.osa
      }));
  }, [data, highDiscountProducts]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Avg Discount by Platform */}
        <div className={`rounded-lg border p-6 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
          }`}>
          <h3 className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Average Discount % by Platform</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={platformDiscounts}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#f0f0f0'} />
              <XAxis dataKey="platform" tick={{ fontSize: 11, fill: darkMode ? '#9ca3af' : '#666' }} stroke={darkMode ? '#4b5563' : '#666'} />
              <YAxis tick={{ fontSize: 12, fill: darkMode ? '#9ca3af' : '#666' }} stroke={darkMode ? '#4b5563' : '#666'} unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: darkMode ? '#1f2937' : '#fff',
                  border: darkMode ? '1px solid #374151' : '1px solid #e5e7eb',
                  color: darkMode ? '#fff' : '#000'
                }}
                formatter={(value: number) => [`${value}%`, 'Avg Discount']}
              />
              <Bar dataKey="avgDiscount" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Avg Discount" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 2: OSA vs Discount Correlation (Bucketed) */}
        <div className={`rounded-lg border p-6 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
          }`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>OSA % vs Discount Range</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={discountBuckets}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#f0f0f0'} />
              <XAxis
                dataKey="range"
                tick={{ fontSize: 12, fill: darkMode ? '#9ca3af' : '#666' }}
                stroke={darkMode ? '#4b5563' : '#666'}
                label={{ value: 'Discount Range', position: 'insideBottom', offset: -5, fontSize: 10, fill: darkMode ? '#9ca3af' : '#666' }}
              />
              {/* Left Y-Axis: OSA % */}
              <YAxis
                yAxisId="left"
                orientation="left"
                tick={{ fontSize: 12, fill: darkMode ? '#9ca3af' : '#666' }}
                stroke="#10b981"
                domain={[0, 100]}
                unit="%"
                label={{ value: 'Avg OSA %', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#10b981' }}
              />
              {/* Right Y-Axis: SKU Count */}
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 12, fill: darkMode ? '#9ca3af' : '#666' }}
                stroke="#6366f1"
                label={{ value: 'SKU Count', angle: 90, position: 'insideRight', fontSize: 10, fill: '#6366f1' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: darkMode ? '#1f2937' : '#fff',
                  border: darkMode ? '1px solid #374151' : '1px solid #e5e7eb',
                  color: darkMode ? '#fff' : '#000'
                }}
              />
              <Legend verticalAlign="top" height={36} />

              {/* Bars for SKU Count */}
              <Bar yAxisId="right" dataKey="skuCount" name="# of SKUs" fill="#6366f1" opacity={0.3} radius={[4, 4, 0, 0]} />

              {/* Line for Avg OSA */}
              <Line yAxisId="left" type="monotone" dataKey="avgOsa" name="Avg OSA %" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table: High Discount Low OSA */}
      <div className={`rounded-lg border p-6 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-center gap-2 mb-4">
          <Percent className="w-5 h-5 text-purple-600" />
          <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>High Discount + Low OSA Products</h3>
          <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>(Discount &gt; 20% & OSA &lt; 80%)</span>
        </div>
        <div className="overflow-x-auto">
          {discountTable.length > 0 ? (
            <table className="w-full">
              <thead className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <tr>
                  <th className={`text-left py-3 px-4 text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>Product</th>
                  <th className={`text-left py-3 px-4 text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>Platform</th>
                  <th className={`text-right py-3 px-4 text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>MRP</th>
                  <th className={`text-right py-3 px-4 text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>Selling Price</th>
                  <th className={`text-right py-3 px-4 text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>Discount %</th>
                  <th className={`text-right py-3 px-4 text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>OSA %</th>
                </tr>
              </thead>
              <tbody>
                {discountTable.map((item, idx) => (
                  <tr key={idx} className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img src={item.image} alt={item.sku} className="w-10 h-10 object-cover rounded" />
                        <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>{item.sku}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <img src={getPlatformLogo(item.platform)} alt={item.platform} className="h-5 w-auto" />
                    </td>
                    <td className={`text-right py-3 px-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>₹{item.mrp || 0}</td>
                    <td className={`text-right py-3 px-4 text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>₹{item.sellingPrice || 0}</td>
                    <td className="text-right py-3 px-4 text-sm font-semibold text-purple-600">{item.discount}%</td>
                    <td className={`text-right py-3 px-4 text-sm font-semibold ${item.osa >= 80 ? 'text-green-600' : item.osa >= 60 ? 'text-amber-600' : 'text-red-600'
                      }`}>{item.osa}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className={`text-center py-8 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              No products found with high discount and low OSA
            </div>
          )}
        </div>
      </div>
    </div>
  );
}