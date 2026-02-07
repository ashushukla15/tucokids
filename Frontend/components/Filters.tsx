import { useMemo } from 'react';
import { Filter } from 'lucide-react';
import type { DashboardData, FilterState } from '../types/index';
import { DateRangePicker } from './DateRangePicker';
import { MultiSelectDropdown } from './MultiSelectDropdown';
import type { FilterOptions } from '../utils/api';

interface FiltersProps {
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
  data: DashboardData[];
  darkMode: boolean;
  filterOptions?: FilterOptions | null;
}

export function Filters({ filters, setFilters, data, darkMode, filterOptions }: FiltersProps) {
  // Calculate weekdays that exist in the selected date range
  const weekdaysInRange = useMemo(() => {
    if (!filters.startDate || !filters.endDate) {
      return ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    }

    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weekdaySet = new Set<string>();

    const start = new Date(filters.startDate);
    const end = new Date(filters.endDate);

    // Iterate through each day in the range
    const current = new Date(start);
    while (current <= end) {
      weekdaySet.add(days[current.getDay()]);
      current.setDate(current.getDate() + 1);
    }

    // Return weekdays in order, only those that exist in range
    const orderedWeekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      .filter(day => weekdaySet.has(day));

    return ['All', ...orderedWeekdays];
  }, [filters.startDate, filters.endDate]);

  // Get platforms from API options (preferred) or data
  const platforms = useMemo(() => {
    // Priority: API Filter Options > Current Data
    if (filterOptions?.platforms && filterOptions.platforms.length > 0) {
      return ['All', ...filterOptions.platforms];
    }

    // Fallback to data-derived options if API not ready
    if (data.length > 0) {
      const platformSet = new Set(data.map(d => d.platform).filter(p => p));
      return ['All', ...Array.from(platformSet).sort()];
    }

    return ['All'];
  }, [data, filterOptions]);

  // Get cities from API options (preferred) or data
  const cities = useMemo(() => {
    // Priority: API Filter Options > Current Data
    if (filterOptions?.cities && filterOptions.cities.length > 0) {
      return ['All', ...filterOptions.cities];
    }

    if (data.length > 0) {
      const citySet = new Set(data.map(d => d.city).filter(c => c));
      return ['All', ...Array.from(citySet).sort()];
    }

    return ['All'];
  }, [data, filterOptions]);

  // Get areas from data (depends on selected city)
  const areaNames = useMemo(() => {
    let filteredData = data;

    // Filter by selected city
    if (!filters.city.includes('All') && filters.city.length > 0) {
      filteredData = data.filter(d => filters.city.includes(d.city));
    }

    const areaSet = new Set(filteredData.map(d => d.areaName).filter(a => a));
    return ['All', ...Array.from(areaSet).sort()];
  }, [data, filters.city]);

  // Get pincodes from data (depends on selected city and area)
  const pincodes = useMemo(() => {
    let filteredData = data;

    if (!filters.city.includes('All') && filters.city.length > 0) {
      filteredData = filteredData.filter(d => filters.city.includes(d.city));
    }

    if (!filters.areaName.includes('All') && filters.areaName.length > 0) {
      filteredData = filteredData.filter(d => filters.areaName.includes(d.areaName));
    }

    const pincodeSet = new Set(filteredData.map(d => d.pincode).filter(p => p));
    return ['All', ...Array.from(pincodeSet).sort()];
  }, [data, filters.city, filters.areaName]);

  return (
    <div className={`rounded-xl border shadow-sm p-6 transition-colors duration-200 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
      <div className="flex items-center gap-2 mb-6">
        <div className={`p-2 rounded-lg ${darkMode ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
          <Filter className={`w-5 h-5 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
        </div>
        <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Filters</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <MultiSelectDropdown
          label="Platform"
          options={platforms}
          selected={filters.platform}
          onChange={(selected) => setFilters({ ...filters, platform: selected })}
          placeholder="Select platforms"
          darkMode={darkMode}
        />

        <MultiSelectDropdown
          label="City"
          options={cities}
          selected={filters.city}
          onChange={(selected) => setFilters({
            ...filters,
            city: selected,
            // Reset dependent filters when city changes
            areaName: ['All'],
            pincode: ['All']
          })}
          placeholder="Select cities"
          darkMode={darkMode}
        />

        <MultiSelectDropdown
          label="Area Name"
          options={areaNames}
          selected={filters.areaName}
          onChange={(selected) => setFilters({
            ...filters,
            areaName: selected,
            // Reset pincode when area changes
            pincode: ['All']
          })}
          placeholder="Select areas"
          darkMode={darkMode}
        />

        <MultiSelectDropdown
          label="Pincode"
          options={pincodes.slice(0, 100)} // Limit to 100 for performance
          selected={filters.pincode}
          onChange={(selected) => setFilters({ ...filters, pincode: selected })}
          placeholder="Select pincodes"
          darkMode={darkMode}
        />

        <MultiSelectDropdown
          label="Weekday"
          options={weekdaysInRange}
          selected={filters.weekday}
          onChange={(selected) => setFilters({ ...filters, weekday: selected })}
          placeholder="Select weekdays"
          darkMode={darkMode}
        />

        <DateRangePicker
          startDate={filters.startDate}
          endDate={filters.endDate}
          onDateChange={(startDate, endDate) => setFilters({
            ...filters,
            startDate,
            endDate,
            // Reset weekday when date range changes
            weekday: ['All']
          })}
          darkMode={darkMode}
        />
      </div>
    </div>
  );
}