import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onDateChange: (startDate: string, endDate: string) => void;
  darkMode?: boolean;
}

export function DateRangePicker({ startDate, endDate, onDateChange, darkMode = false }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(startDate);
  const [tempEndDate, setTempEndDate] = useState(endDate);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const popupRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [popupPosition, setPopupPosition] = useState<'left' | 'right'>('left');

  // Calculate popup position to avoid overflow
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const popupWidth = 500; // Approximate width of popup
      const windowWidth = window.innerWidth;

      // Check if popup would overflow on the right
      if (buttonRect.left + popupWidth > windowWidth) {
        setPopupPosition('right');
      } else {
        setPopupPosition('left');
      }
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleApply = () => {
    if (tempStartDate) {
      // Allow single date selection - if no end date, use start date
      const finalEndDate = tempEndDate || tempStartDate;
      onDateChange(tempStartDate, finalEndDate);
      setIsOpen(false);
    }
  };

  const handlePresetClick = (preset: string) => {
    const today = new Date();
    let start = new Date();
    let end = new Date();

    switch (preset) {
      case 'Today':
        // Single day selection
        break;
      case 'Yesterday':
        start.setDate(today.getDate() - 1);
        end.setDate(today.getDate() - 1);
        break;
      case 'Last 3 Days':
        start.setDate(today.getDate() - 3);
        break;
      case 'Last 7 Days':
        start.setDate(today.getDate() - 7);
        break;
      case 'Last 14 Days':
        start.setDate(today.getDate() - 14);
        break;
      case 'Last 30 Days':
        start.setDate(today.getDate() - 30);
        break;
      case 'Current Month':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case 'Last Month':
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
        break;
    }

    const startStr = start.toISOString().split('T')[0];
    const endStr = end.toISOString().split('T')[0];
    setTempStartDate(startStr);
    setTempEndDate(endStr);
  };

  const formatDateDisplay = (start: string, end: string) => {
    if (!start) return 'Select Date Range';
    const startDate = new Date(start);

    if (!end || start === end) {
      // Single date
      return startDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    const endDate = new Date(end);
    return `${startDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} - ${endDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  // Helper to format date without timezone issues
  const formatDateStr = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateClick = (date: Date) => {
    const dateStr = formatDateStr(date);

    if (!tempStartDate || (tempStartDate && tempEndDate)) {
      // Start new selection
      setTempStartDate(dateStr);
      setTempEndDate('');
    } else {
      // Complete the range
      if (dateStr < tempStartDate) {
        setTempEndDate(tempStartDate);
        setTempStartDate(dateStr);
      } else if (dateStr === tempStartDate) {
        // Same date clicked - single date selection
        setTempEndDate(dateStr);
      } else {
        setTempEndDate(dateStr);
      }
    }
  };

  const isDateInRange = (date: Date) => {
    if (!tempStartDate || !tempEndDate) return false;
    const dateStr = formatDateStr(date);
    return dateStr >= tempStartDate && dateStr <= tempEndDate;
  };

  const isDateSelected = (date: Date) => {
    const dateStr = formatDateStr(date);
    return dateStr === tempStartDate || dateStr === tempEndDate;
  };

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const getNextMonth = () => {
    return new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1);
  };

  const renderCalendar = (monthDate: Date) => {
    const monthName = monthDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    const days = getDaysInMonth(monthDate);
    const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    return (
      <div className="flex-1 min-w-[180px]">
        <div className={`text-center font-medium text-xs mb-2 ${darkMode ? 'text-white' : 'text-gray-900'
          }`}>{monthName}</div>
        <div className="grid grid-cols-7 gap-0.5 mb-1">
          {weekDays.map((day) => (
            <div key={day} className={`text-center text-[10px] font-medium py-0.5 w-6 ${darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {days.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} className="w-6 h-6" />;
            }

            const inRange = isDateInRange(day);
            const selected = isDateSelected(day);
            const isToday = day.toDateString() === new Date().toDateString();

            return (
              <button
                key={index}
                onClick={() => handleDateClick(day)}
                className={`
                  w-6 h-6 flex items-center justify-center text-[10px] rounded transition-colors
                  ${selected ? 'bg-blue-600 text-white font-semibold' : ''}
                  ${inRange && !selected ? darkMode ? 'bg-blue-900/40 text-blue-300' : 'bg-blue-100 text-blue-900' : ''}
                  ${!inRange && !selected ? darkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-700' : ''}
                  ${isToday && !selected ? 'border border-blue-400' : ''}
                `}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const presets = [
    'Today',
    'Yesterday',
    'Last 3 Days',
    'Last 7 Days',
    'Last 14 Days',
    'Last 30 Days',
    'Current Month',
    'Last Month',
  ];

  return (
    <div className="relative" ref={popupRef}>
      <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'
        }`}>
        Date Range
      </label>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-[38px] px-3 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between ${darkMode
            ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-750'
            : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'
          }`}
      >
        <span className="truncate">{formatDateDisplay(startDate, endDate)}</span>
        <Calendar className={`w-4 h-4 flex-shrink-0 ml-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'
          }`} />
      </button>

      {isOpen && (
        <div
          className={`absolute top-full mt-2 border rounded-lg shadow-lg z-50 flex max-h-[400px] overflow-auto ${popupPosition === 'right' ? 'right-0' : 'left-0'
            } ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}
          style={{ maxWidth: 'calc(100vw - 32px)' }}
        >
          {/* Left Sidebar - Presets */}
          <div className={`w-32 border-r p-1.5 flex-shrink-0 ${darkMode ? 'border-gray-700' : 'border-gray-200'
            }`}>
            {presets.map((preset) => (
              <button
                key={preset}
                onClick={() => handlePresetClick(preset)}
                className={`w-full text-left px-2 py-1.5 text-xs rounded transition-colors ${darkMode
                    ? 'text-gray-300 hover:bg-blue-700 hover:text-white'
                    : 'text-gray-700 hover:bg-blue-600 hover:text-white'
                  }`}
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Right Side - Calendars */}
          <div className="p-3">
            <div className="flex items-center justify-between mb-2">
              <button
                onClick={previousMonth}
                className={`p-0.5 rounded ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                  }`}
              >
                <ChevronLeft className={`w-3.5 h-3.5 ${darkMode ? 'text-gray-400' : 'text-gray-600'
                  }`} />
              </button>
              <button
                onClick={nextMonth}
                className={`p-0.5 rounded ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                  }`}
              >
                <ChevronRight className={`w-3.5 h-3.5 ${darkMode ? 'text-gray-400' : 'text-gray-600'
                  }`} />
              </button>
            </div>

            <div className="flex gap-4 mb-2">
              {renderCalendar(currentMonth)}
              {renderCalendar(getNextMonth())}
            </div>

            {/* Selected dates display */}
            <div className={`text-xs mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {tempStartDate && (
                <span>
                  Selected: {tempStartDate}
                  {tempEndDate && tempEndDate !== tempStartDate && ` to ${tempEndDate}`}
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className={`flex gap-2 pt-2 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'
              }`}>
              <button
                onClick={() => setIsOpen(false)}
                className={`flex-1 px-2.5 py-1 border rounded text-xs font-medium ${darkMode
                    ? 'border-gray-700 text-gray-300 hover:bg-gray-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={!tempStartDate}
                className={`flex-1 px-2.5 py-1 rounded text-xs font-medium ${!tempStartDate
                    ? darkMode ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}