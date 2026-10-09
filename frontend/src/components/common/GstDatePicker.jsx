import React, { useState, useEffect, useRef } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];

const MONTH_ABBR = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function GstDatePicker({
  value = '09/10/2026',
  onChange,
  placeholder = 'DD/MM/YYYY',
  disableFuture = true,
  maxDate = '09/10/2026',
  width = '230px',
  align = 'left'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isYearView, setIsYearView] = useState(false);
  
  // Parse input date (supports DD/MM/YYYY or YYYY-MM-DD)
  const parseDateStr = (str) => {
    if (!str || typeof str !== 'string') return new Date(2026, 9, 9);
    if (str.includes('/')) {
      const parts = str.split('/');
      if (parts.length === 3) {
        const d = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const y = parseInt(parts[2], 10);
        if (!isNaN(d) && !isNaN(m) && !isNaN(y)) {
          return new Date(y, m, d);
        }
      }
    } else if (str.includes('-')) {
      const parts = str.split('-');
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          const y = parseInt(parts[0], 10);
          const m = parseInt(parts[1], 10) - 1;
          const d = parseInt(parts[2], 10);
          if (!isNaN(d) && !isNaN(m) && !isNaN(y)) return new Date(y, m, d);
        } else {
          const d = parseInt(parts[0], 10);
          const m = parseInt(parts[1], 10) - 1;
          const y = parseInt(parts[2], 10);
          if (!isNaN(d) && !isNaN(m) && !isNaN(y)) return new Date(y, m, d);
        }
      }
    }
    return new Date(2026, 9, 9);
  };

  const [selectedDate, setSelectedDate] = useState(() => parseDateStr(value));
  const [viewMonth, setViewMonth] = useState(() => selectedDate.getMonth());
  const [viewYear, setViewYear] = useState(() => selectedDate.getFullYear());
  const pickerRef = useRef(null);

  useEffect(() => {
    const parsed = parseDateStr(value);
    setSelectedDate(parsed);
    setViewMonth(parsed.getMonth());
    setViewYear(parsed.getFullYear());
  }, [value]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setIsOpen(false);
        setIsYearView(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Format date helper: DD/MM/YYYY
  const formatDateDDMMYYYY = (date) => {
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
  };

  // Header display string: e.g. "Fri, Oct 09"
  const headerDayName = DAY_NAMES[selectedDate.getDay()];
  const headerMonthAbbr = MONTH_ABBR[selectedDate.getMonth()];
  const headerDayNum = String(selectedDate.getDate()).padStart(2, '0');
  const headerYear = selectedDate.getFullYear();

  // Calendar calculations
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sunday

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const canGoNext = !disableFuture || (viewYear < 2026 || (viewYear === 2026 && viewMonth < 9));

  const nextMonth = () => {
    if (!canGoNext) return;
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const handleSelectDay = (dayNum, isFuture) => {
    if (disableFuture && isFuture) return;
    const newDate = new Date(viewYear, viewMonth, dayNum);
    setSelectedDate(newDate);
  };

  const handleClear = () => {
    if (onChange) onChange('');
    setIsOpen(false);
    setIsYearView(false);
  };

  const handleCancel = () => {
    setSelectedDate(parseDateStr(value));
    setIsOpen(false);
    setIsYearView(false);
  };

  const handleOk = () => {
    const formatted = formatDateDDMMYYYY(selectedDate);
    if (onChange) onChange(formatted);
    setIsOpen(false);
    setIsYearView(false);
  };

  // List of selectable years (2017 - 2026)
  const availableYears = [];
  for (let y = 2026; y >= 2017; y--) {
    availableYears.push(y);
  }

  return (
    <div ref={pickerRef} style={{ position: 'relative', display: 'inline-block', width }}>
      {/* Input Field with Calendar Icon Button */}
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          border: '1px solid #CBD5E1',
          borderRadius: '3px',
          backgroundColor: '#FFFFFF',
          overflow: 'hidden',
          cursor: 'pointer'
        }}
        onClick={() => setIsOpen(true)}
      >
        <input 
          type="text"
          value={value}
          readOnly
          placeholder={placeholder}
          style={{
            border: 'none',
            outline: 'none',
            padding: '7px 10px',
            fontSize: '13px',
            color: '#1E293B',
            width: '100%',
            backgroundColor: '#FFFFFF',
            cursor: 'pointer'
          }}
        />
        <div style={{
          padding: '7px 10px',
          backgroundColor: '#F1F5F9',
          borderLeft: '1px solid #CBD5E1',
          color: '#64748B',
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer'
        }}>
          <CalendarIcon size={15} />
        </div>
      </div>

      {/* Custom Popup Modal matching Screenshot Exactly */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: align === 'right' ? 'auto' : 0,
          right: align === 'right' ? 0 : 'auto',
          zIndex: 999999,
          backgroundColor: '#FFFFFF',
          borderRadius: '3px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
          border: '1px solid #CBD5E1',
          width: '310px',
          fontFamily: 'Roboto, Arial, sans-serif',
          userSelect: 'none',
          overflow: 'hidden'
        }}>
          {/* Top Green Header Banner (Matches Screenshot Style & Colors) */}
          <div style={{
            backgroundColor: '#388E3C',
            color: '#FFFFFF',
            padding: '16px 20px 14px 20px'
          }}>
            <div 
              onClick={() => setIsYearView(!isYearView)}
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: 'rgba(255,255,255,0.85)',
                lineHeight: 1.2,
                cursor: 'pointer'
              }}
              title="Click to select year"
            >
              {headerYear}
            </div>
            <div 
              onClick={() => setIsYearView(false)}
              style={{
                fontSize: '26px',
                fontWeight: 700,
                color: '#FFFFFF',
                marginTop: '4px',
                letterSpacing: '0.2px',
                cursor: 'pointer'
              }}
            >
              {headerDayName}, {headerMonthAbbr} {headerDayNum}
            </div>
          </div>

          {/* Calendar Body or Year View */}
          {isYearView ? (
            <div style={{
              maxHeight: '280px',
              overflowY: 'auto',
              padding: '12px 16px',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '10px'
            }}>
              {availableYears.map(yr => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setViewYear(yr);
                    const newDate = new Date(yr, viewMonth, selectedDate.getDate());
                    setSelectedDate(newDate);
                    setIsYearView(false);
                  }}
                  style={{
                    padding: '8px 4px',
                    border: yr === viewYear ? '2px solid #388E3C' : '1px solid #E2E8F0',
                    backgroundColor: yr === viewYear ? '#E8F5E9' : '#FFFFFF',
                    color: yr === viewYear ? '#2E7D32' : '#1E293B',
                    fontWeight: yr === viewYear ? 700 : 500,
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  {yr}
                </button>
              ))}
            </div>
          ) : (
            <div style={{ padding: '14px 18px 16px 18px' }}>
              
              {/* Month & Year Navigation Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px',
                padding: '0 4px'
              }}>
                <div 
                  onClick={prevMonth}
                  style={{ 
                    cursor: 'pointer', 
                    color: '#334155', 
                    display: 'flex', 
                    alignItems: 'center',
                    padding: '4px',
                    borderRadius: '4px'
                  }}
                  title="Previous Month"
                >
                  <ChevronLeft size={20} />
                </div>

                <div style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#1E293B',
                  letterSpacing: '0.5px'
                }}>
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </div>

                {canGoNext ? (
                  <div 
                    onClick={nextMonth}
                    style={{ 
                      cursor: 'pointer', 
                      color: '#334155', 
                      display: 'flex', 
                      alignItems: 'center',
                      padding: '4px',
                      borderRadius: '4px'
                    }}
                    title="Next Month"
                  >
                    <ChevronRight size={20} />
                  </div>
                ) : (
                  <div style={{ width: '28px' }} />
                )}
              </div>

              {/* Weekdays Row: S M T W T F S */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                textAlign: 'center',
                fontSize: '13px',
                fontWeight: 700,
                color: '#475569',
                marginBottom: '6px'
              }}>
                <span>S</span>
                <span>M</span>
                <span>T</span>
                <span>W</span>
                <span>T</span>
                <span>F</span>
                <span>S</span>
              </div>

              {/* Divider Line below weekdays */}
              <div style={{ height: '1px', backgroundColor: '#E2E8F0', marginBottom: '8px' }} />

              {/* Days Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                rowGap: '6px',
                textAlign: 'center',
                fontSize: '13px'
              }}>
                {/* Empty leading cells */}
                {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                  <div key={`empty-${idx}`} style={{ height: '32px' }} />
                ))}

                {/* Day cells */}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const isSelected = (
                    selectedDate.getDate() === dayNum &&
                    selectedDate.getMonth() === viewMonth &&
                    selectedDate.getFullYear() === viewYear
                  );

                  // Max allowed date: 09/10/2026
                  const isFuture = (
                    viewYear > 2026 ||
                    (viewYear === 2026 && viewMonth > 9) ||
                    (viewYear === 2026 && viewMonth === 9 && dayNum > 9)
                  );

                  const formattedDay = String(dayNum).padStart(2, '0');

                  return (
                    <div
                      key={`day-${dayNum}`}
                      onClick={() => handleSelectDay(dayNum, isFuture)}
                      style={{
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: isFuture ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <div style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: isSelected ? '#43A047' : 'transparent',
                        color: isSelected 
                          ? '#FFFFFF' 
                          : isFuture 
                            ? '#CBD5E1' 
                            : '#0F172A',
                        fontWeight: isSelected ? 700 : isFuture ? 400 : 700,
                        transition: 'all 0.1s ease'
                      }}>
                        {formattedDay}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons Row matching Screenshot: CLEAR, CANCEL, OK */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '8px',
                marginTop: '22px',
                paddingTop: '6px'
              }}>
                {/* CLEAR Button (Red) */}
                <button
                  type="button"
                  onClick={handleClear}
                  style={{
                    backgroundColor: '#D32F2F',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '2px',
                    padding: '6px 14px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    letterSpacing: '0.4px'
                  }}
                >
                  CLEAR
                </button>

                {/* CANCEL Button (White with border) */}
                <button
                  type="button"
                  onClick={handleCancel}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    border: '1px solid #1E293B',
                    borderRadius: '2px',
                    padding: '6px 14px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  CANCEL
                </button>

                {/* OK Button (Navy Blue) */}
                <button
                  type="button"
                  onClick={handleOk}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '2px',
                    padding: '6px 18px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    letterSpacing: '0.4px'
                  }}
                >
                  OK
                </button>
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
}
