import { Activity, Moon, Sun } from 'lucide-react';

interface DashboardHeaderProps {
  darkMode: boolean;
  setDarkMode: (darkMode: boolean) => void;
}

export function DashboardHeader({ darkMode, setDarkMode }: DashboardHeaderProps) {
  return (
    <div className={`border-b transition-colors duration-200 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="max-w-[1600px] mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className={`w-8 h-8 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
            <div>
              <h1 className={`text-2xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Availability & Performance Dashboard
              </h1>
              <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                E-Commerce Operations | Real-time OSA & Execution Monitoring
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-lg transition-all duration-200 ${
                darkMode 
                  ? 'bg-gray-700 hover:bg-gray-600 text-yellow-400' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
              aria-label="Toggle dark mode"
            >
              {darkMode ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
            
            {/* Placeholder logo - replace with your actual logo */}
            <div className={`h-16 flex items-center px-4 rounded-lg`}>
              <span className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
               <img src="./tuco.png" alt="" width={100} height={100} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}