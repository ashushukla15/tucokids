import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Check } from 'lucide-react';

interface MultiSelectDropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  darkMode?: boolean;
}

export function MultiSelectDropdown({ 
  label, 
  options, 
  selected, 
  onChange, 
  placeholder = 'Select...',
  darkMode = false
}: MultiSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = (option: string) => {
    if (option === 'All') {
      onChange(['All']);
    } else {
      let newSelected = [...selected];
      
      // Remove 'All' if it's selected
      newSelected = newSelected.filter(item => item !== 'All');
      
      if (newSelected.includes(option)) {
        newSelected = newSelected.filter(item => item !== option);
      } else {
        newSelected.push(option);
      }
      
      // If nothing selected, default to 'All'
      if (newSelected.length === 0) {
        newSelected = ['All'];
      }
      
      onChange(newSelected);
    }
  };

  const handleClearAll = () => {
    onChange(['All']);
  };

  const displayText = () => {
    if (selected.includes('All')) {
      return 'All';
    }
    if (selected.length === 0) {
      return placeholder;
    }
    if (selected.length === 1) {
      return selected[0];
    }
    return `${selected.length} selected`;
  };

  const filteredOptions = options.filter(option => 
    option.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative" ref={dropdownRef}>
      {label && (
        <label className={`block text-sm font-medium mb-2 ${
          darkMode ? 'text-gray-300' : 'text-gray-700'
        }`}>
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-[38px] px-3 pr-8 text-sm border rounded-md transition-all flex items-center justify-between ${
          darkMode 
            ? 'bg-gray-800 border-gray-700 text-white hover:border-gray-600 focus:ring-blue-500 focus:border-blue-500' 
            : 'bg-white border-gray-300 text-gray-900 hover:border-gray-400 focus:ring-blue-500 focus:border-blue-500'
        } focus:outline-none focus:ring-2`}
      >
        <span className="truncate text-left flex-1">{displayText()}</span>
        <ChevronDown className={`w-4 h-4 flex-shrink-0 absolute right-3 transition-transform duration-200 ${
          isOpen ? 'rotate-180' : ''
        } ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
      </button>

      {isOpen && (
        <div className={`absolute top-full mt-1 left-0 w-full border rounded-md shadow-lg z-50 overflow-hidden ${
          darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'
        }`}>
          {/* Search Input */}
          {options.length > 10 && (
            <div className={`p-2 border-b ${
              darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-gray-50'
            }`}>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className={`w-full px-3 py-1.5 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  darkMode 
                    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          )}

          {/* Header with Clear All */}
          {!selected.includes('All') && selected.length > 0 && (
            <div className={`px-3 py-2 border-b flex items-center justify-between ${
              darkMode ? 'border-gray-700 bg-blue-900/30' : 'border-gray-200 bg-blue-50'
            }`}>
              <span className={`text-xs font-medium ${
                darkMode ? 'text-blue-400' : 'text-blue-700'
              }`}>{selected.length} selected</span>
              <button
                onClick={handleClearAll}
                className={`text-xs font-medium flex items-center gap-1 hover:underline ${
                  darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'
                }`}
              >
                <X className="w-3 h-3" />
                Clear
              </button>
            </div>
          )}

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <div className={`px-3 py-6 text-sm text-center ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                No results found
              </div>
            ) : (
              filteredOptions.map((option) => {
                const isSelected = selected.includes(option);
                const isAll = option === 'All';
                
                return (
                  <label
                    key={option}
                    className={`
                      flex items-center px-3 py-2.5 cursor-pointer transition-colors
                      ${isSelected 
                        ? darkMode ? 'bg-blue-900/30' : 'bg-blue-50' 
                        : darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                      }
                      ${isAll ? darkMode ? 'border-b border-gray-700 bg-gray-900' : 'border-b border-gray-200 bg-gray-50' : ''}
                    `}
                  >
                    <div className="relative flex items-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggle(option)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                      />
                      {isSelected && (
                        <Check className="w-3 h-3 text-white absolute left-0.5 top-0.5 pointer-events-none" />
                      )}
                    </div>
                    <span className={`ml-3 text-sm ${
                      isAll 
                        ? `font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}` 
                        : isSelected 
                          ? `font-medium ${darkMode ? 'text-white' : 'text-gray-900'}` 
                          : darkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      {option}
                    </span>
                  </label>
                );
              })
            )}
          </div>

          {/* Footer with selection count */}
          {!selected.includes('All') && selected.length > 1 && (
            <div className={`px-3 py-2 border-t ${
              darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-gray-50'
            }`}>
              <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {selected.length} of {options.length - 1} items selected
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}