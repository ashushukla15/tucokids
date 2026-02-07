import { TrendingUp, TrendingDown } from 'lucide-react';

interface TopMoverItem {
  web_pid: string;
  product_name: string;
  platform_name: string;
  current_osa: number;
  prev_osa: number;
  osa_change: number;
}

interface TopMoversProps {
  gainers: TopMoverItem[];
  losers: TopMoverItem[];
  darkMode: boolean;
  loading?: boolean;
}

export function TopMovers({ gainers, losers, darkMode, loading }: TopMoversProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <div key={i} className={`rounded-lg border p-6 h-64 animate-pulse ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
            }`} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Gainers Card */}
      <div className={`rounded-lg border p-6 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-green-600" />
          <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Top 5 OSA Gainers</h3>
        </div>
        <div className="space-y-3">
          {gainers.length === 0 ? (
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No gainers found for this period</p>
          ) : (
            gainers.map((item, idx) => (
              <div key={idx} className={`flex items-center justify-between p-3 rounded ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50'
                }`}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded bg-gray-200 flex-shrink-0 flex items-center justify-center overflow-hidden">
                    <img
                      src={`https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=100&h=100&fit=crop`}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://placehold.co/100x100?text=Product';
                      }}
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className={`text-sm font-medium truncate ${darkMode ? 'text-gray-300' : 'text-gray-900'
                      }`} title={item.product_name}>{item.product_name}</span>
                    <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                      {item.platform_name}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                    {item.current_osa}%
                  </span>
                  <span className="text-sm font-semibold text-green-600">+{item.osa_change}%</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Losers Card */}
      <div className={`rounded-lg border p-6 ${darkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="w-5 h-5 text-red-600" />
          <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Top 5 OSA Decliners</h3>
        </div>
        <div className="space-y-3">
          {losers.length === 0 ? (
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No decliners found for this period</p>
          ) : (
            losers.map((item, idx) => (
              <div key={idx} className={`flex items-center justify-between p-3 rounded ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50'
                }`}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded bg-gray-200 flex-shrink-0 flex items-center justify-center overflow-hidden">
                    <img
                      src={`https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=100&h=100&fit=crop`}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://placehold.co/100x100?text=Product';
                      }}
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className={`text-sm font-medium truncate ${darkMode ? 'text-gray-300' : 'text-gray-900'
                      }`} title={item.product_name}>{item.product_name}</span>
                    <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                      {item.platform_name}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-900'}`}>
                    {item.current_osa}%
                  </span>
                  <span className="text-sm font-semibold text-red-600">{item.osa_change}%</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}