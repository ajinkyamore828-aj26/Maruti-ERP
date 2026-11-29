import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X, Check } from 'lucide-react';

export interface CalendarPickerProps {
  value?: string;
  onChange?: (val: string) => void;
  mode?: 'single' | 'range';
  label?: string;
  className?: string;
  align?: 'left' | 'right';
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const CalendarPicker: React.FC<CalendarPickerProps> = ({
  value = '21 Apr 2025 – 27 Apr 2025',
  onChange,
  mode = 'range',
  label,
  className = '',
  align = 'left'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Month navigation: default to April 2025 (reference month)
  const [currentYear, setCurrentYear] = useState(2025);
  const [currentMonth, setCurrentMonth] = useState(3); // 0-indexed: 3 = April

  // Selected state
  const [selectedDisplay, setSelectedDisplay] = useState(value);
  const [rangeStart, setRangeStart] = useState<number | null>(21);
  const [rangeEnd, setRangeEnd] = useState<number | null>(27);
  const [singleSelectedDay, setSingleSelectedDay] = useState<number>(21);

  useEffect(() => {
    if (value) {
      setSelectedDisplay(value);
    }
  }, [value]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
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

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  const handleDayClick = (day: number) => {
    if (mode === 'single') {
      setSingleSelectedDay(day);
      const monthShort = MONTH_NAMES[currentMonth].substring(0, 3);
      const formatted = `${String(day).padStart(2, '0')} ${monthShort} ${currentYear}`;
      setSelectedDisplay(formatted);
      onChange?.(formatted);
      setIsOpen(false);
    } else {
      // Range mode
      if (rangeStart === null || (rangeStart !== null && rangeEnd !== null)) {
        setRangeStart(day);
        setRangeEnd(null);
      } else {
        // End selected
        if (day < rangeStart) {
          setRangeEnd(rangeStart);
          setRangeStart(day);
          const monthShort = MONTH_NAMES[currentMonth].substring(0, 3);
          const formatted = `${String(day).padStart(2, '0')} ${monthShort} ${currentYear} – ${String(rangeStart).padStart(2, '0')} ${monthShort} ${currentYear}`;
          setSelectedDisplay(formatted);
          onChange?.(formatted);
        } else {
          setRangeEnd(day);
          const monthShort = MONTH_NAMES[currentMonth].substring(0, 3);
          const formatted = `${String(rangeStart).padStart(2, '0')} ${monthShort} ${currentYear} – ${String(day).padStart(2, '0')} ${monthShort} ${currentYear}`;
          setSelectedDisplay(formatted);
          onChange?.(formatted);
        }
        setIsOpen(false);
      }
    }
  };

  const applyPreset = (preset: string) => {
    let formatted = '';
    if (preset === 'Today') {
      setCurrentYear(2025);
      setCurrentMonth(3);
      setRangeStart(21);
      setRangeEnd(21);
      setSingleSelectedDay(21);
      formatted = 'Mon, 21 Apr 2025';
    } else if (preset === 'Last 7 Days') {
      setCurrentYear(2025);
      setCurrentMonth(3);
      setRangeStart(15);
      setRangeEnd(21);
      formatted = '15 Apr 2025 – 21 Apr 2025';
    } else if (preset === 'This Week') {
      setCurrentYear(2025);
      setCurrentMonth(3);
      setRangeStart(21);
      setRangeEnd(27);
      formatted = '21 Apr 2025 – 27 Apr 2025';
    } else if (preset === 'This Month') {
      setCurrentYear(2025);
      setCurrentMonth(3);
      setRangeStart(1);
      setRangeEnd(30);
      formatted = '01 Apr 2025 – 30 Apr 2025';
    }
    setSelectedDisplay(formatted);
    onChange?.(formatted);
    setIsOpen(false);
  };

  return (
    <div className={`relative inline-block ${className}`} ref={containerRef}>
      {/* Trigger Button with Calendar Icon */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-neutral-700 bg-white hover:bg-neutral-50 border border-neutral-200 hover:border-neutral-300 rounded-md transition-all shadow-[0_1px_2px_rgba(0,0,0,0.02)] focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
        title="Open interactive calendar"
      >
        <CalendarIcon className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
        <span className="truncate">{selectedDisplay}</span>
      </button>

      {/* Floating Interactive Calendar Popover */}
      {isOpen && (
        <div
          className={`absolute z-50 mt-1.5 w-72 bg-white rounded-lg shadow-xl border border-neutral-200 p-3.5 animate-fadeIn ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {/* Calendar Header with Month/Year & Navigation */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-neutral-100">
            <span className="text-xs font-bold text-neutral-900">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 rounded text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer"
                title="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 rounded text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer"
                title="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Presets Bar */}
          <div className="grid grid-cols-4 gap-1 mb-2.5 pb-2 border-b border-neutral-100 text-[10px]">
            <button
              type="button"
              onClick={() => applyPreset('Today')}
              className="px-1 py-1 rounded bg-neutral-50 hover:bg-neutral-100 text-neutral-700 font-medium text-center border border-neutral-200/60 cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => applyPreset('This Week')}
              className="px-1 py-1 rounded bg-neutral-50 hover:bg-neutral-100 text-neutral-700 font-medium text-center border border-neutral-200/60 cursor-pointer"
            >
              This Week
            </button>
            <button
              type="button"
              onClick={() => applyPreset('Last 7 Days')}
              className="px-1 py-1 rounded bg-neutral-50 hover:bg-neutral-100 text-neutral-700 font-medium text-center border border-neutral-200/60 cursor-pointer"
            >
              Last 7d
            </button>
            <button
              type="button"
              onClick={() => applyPreset('This Month')}
              className="px-1 py-1 rounded bg-neutral-50 hover:bg-neutral-100 text-neutral-700 font-medium text-center border border-neutral-200/60 cursor-pointer"
            >
              Month
            </button>
          </div>

          {/* Day of Week Labels */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {DAYS_SHORT.map((day) => (
              <span key={day} className="text-[10px] font-semibold text-neutral-400">
                {day}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-xs">
            {/* Empty padding days for first week */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="h-7 w-7" />
            ))}

            {/* Days of the month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              let isSelected = false;
              let isInRange = false;

              if (mode === 'single') {
                isSelected = singleSelectedDay === day;
              } else {
                if (rangeStart === day || rangeEnd === day) {
                  isSelected = true;
                } else if (rangeStart !== null && rangeEnd !== null && day > rangeStart && day < rangeEnd) {
                  isInRange = true;
                }
              }

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDayClick(day)}
                  className={`h-7 w-7 rounded flex items-center justify-center font-medium text-[11px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-neutral-900 text-white font-bold shadow-sm'
                      : isInRange
                      ? 'bg-neutral-100 text-neutral-900 font-semibold'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer note */}
          <div className="mt-3 pt-2 border-t border-neutral-100 flex items-center justify-between text-[10px] text-neutral-400">
            <span>Kolhapur Plant Shift Calendar</span>
            <span className="font-mono text-neutral-700 font-semibold">2025-26</span>
          </div>
        </div>
      )}
    </div>
  );
};
