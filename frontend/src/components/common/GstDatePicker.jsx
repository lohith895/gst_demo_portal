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
  value = '12/10/2026',
  onChange,
  placeholder = 'DD/MM/YYYY',
  disableFuture = true,
  maxDate = '12/10/2026',
  width = '230px',
  align = 'left'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState('date'); // 'date' | 'month' | 'year'
  
  // Parse input date (supports DD/MM/YYYY or YYYY-MM-DD)
  const parseDateStr = (str) => {
    if (!str || typeof str !== 'string') return new Date(2026, 9, 12);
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
    return new Date(2026, 9, 12);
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

  // Close when pressing Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setViewMode('date');
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Format date helper: DD/MM/YYYY
  const formatDateDDMMYYYY = (date) => {
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
  };

  // Header display string: e.g. "Mon, Oct 12"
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

  const handleSelectMonth = (monthIndex) => {
    setViewMonth(monthIndex);
    const maxDaysInNewMonth = new Date(viewYear, monthIndex + 1, 0).getDate();
    const currentDay = selectedDate.getDate();
    const newDay = Math.min(currentDay, maxDaysInNewMonth);
    const newDate = new Date(viewYear, monthIndex, newDay);
    setSelectedDate(newDate);
    setViewMode('date'); // Return to calendar day view as shown in Image 1
  };

  const handleSelectYear = (year) => {
    setViewYear(year);
    const maxDays = new Date(year, viewMonth + 1, 0).getDate();
    const newDay = Math.min(selectedDate.getDate(), maxDays);
    setSelectedDate(new Date(year, viewMonth, newDay));
    setViewMode('month'); // Switch to month view as in Image 2
  };

  const handleClear = () => {
    if (onChange) onChange('');
    setIsOpen(false);
    setViewMode('date');
  };

  const handleCancel = () => {
    setSelectedDate(parseDateStr(value));
    setIsOpen(false);
    setViewMode('date');
  };

  const handleOk = () => {
    const formatted = formatDateDDMMYYYY(selectedDate);
    if (onChange) onChange(formatted);
    setIsOpen(false);
    setViewMode('date');
  };

  // Available selectable years matching Image 3 (2026 down to 2017)
  const availableYears = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017];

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

      {/* Centered Modal Overlay in Middle of Screen (matching Image 2) */}
      {isOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999999,
            cursor: 'default'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsOpen(false);
              setViewMode('date');
            }
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '3px',
              boxShadow: '0 12px 36px rgba(0,0,0,0.3)',
              border: '1px solid #CBD5E1',
              width: '320px',
              fontFamily: 'Arial, Roboto, sans-serif',
              userSelect: 'none',
              overflow: 'hidden'
            }}
          >
            {/* Top Green Header Banner (Matches Image 2) */}
            <div style={{
              backgroundColor: '#43A047',
              color: '#FFFFFF',
              padding: '16px 20px 14px 20px'
            }}>
            {/* Year line: Clicking opens Year View (Image 3) */}
            <div 
              onClick={() => setViewMode(viewMode === 'year' ? 'date' : 'year')}
              style={{
                fontSize: '15px',
                fontWeight: 500,
                color: 'rgba(255,255,255,0.9)',
                lineHeight: 1.2,
                cursor: 'pointer'
              }}
              title="Click to select year"
            >
              {headerYear}
            </div>

            {/* Date line: Clicking opens Month View (Image 2) */}
            <div 
              onClick={() => setViewMode(viewMode === 'month' ? 'date' : 'month')}
              style={{
                fontSize: '26px',
                fontWeight: 600,
                color: '#FFFFFF',
                marginTop: '4px',
                letterSpacing: '0.2px',
                cursor: 'pointer'
              }}
              title="Click to select month"
            >
              {headerDayName}, {headerMonthAbbr} {headerDayNum}
            </div>
          </div>

          {/* ======================================================== */}
          {/* VIEW 1: CALENDAR DAY GRID (IMAGE 1)                      */}
          {/* ======================================================== */}
          {viewMode === 'date' && (
            <div style={{ padding: '12px 14px 14px 14px' }}>
              
              {/* Subheader: <  OCTOBER 2026 */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '4px 6px 12px 6px'
              }}>
                <div 
                  onClick={prevMonth}
                  style={{ 
                    cursor: 'pointer', 
                    color: '#1E293B', 
                    display: 'flex', 
                    alignItems: 'center',
                    padding: '2px'
                  }}
                  title="Previous Month"
                >
                  <ChevronLeft size={18} strokeWidth={2.5} />
                </div>

                {/* Clickable Month & Year Header Text */}
                <div style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#1E293B',
                  letterSpacing: '0.4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <span 
                    onClick={() => setViewMode('month')}
                    style={{ cursor: 'pointer' }}
                    title="Click to change month"
                    onMouseEnter={(e) => e.target.style.color = '#43A047'}
                    onMouseLeave={(e) => e.target.style.color = '#1E293B'}
                  >
                    {MONTH_NAMES[viewMonth]}
                  </span>
                  <span 
                    onClick={() => setViewMode('year')}
                    style={{ cursor: 'pointer' }}
                    title="Click to change year"
                    onMouseEnter={(e) => e.target.style.color = '#43A047'}
                    onMouseLeave={(e) => e.target.style.color = '#1E293B'}
                  >
                    {viewYear}
                  </span>
                </div>

                {canGoNext ? (
                  <div 
                    onClick={nextMonth}
                    style={{ 
                      cursor: 'pointer', 
                      color: '#1E293B', 
                      display: 'flex', 
                      alignItems: 'center',
                      padding: '2px'
                    }}
                    title="Next Month"
                  >
                    <ChevronRight size={18} strokeWidth={2.5} />
                  </div>
                ) : (
                  <div style={{ width: '18px' }} />
                )}
              </div>

              {/* Weekdays Row: S M T W T F S */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                textAlign: 'center',
                fontSize: '13.5px',
                fontWeight: 700,
                color: '#475569',
                marginBottom: '4px'
              }}>
                <span>S</span>
                <span>M</span>
                <span>T</span>
                <span>W</span>
                <span>T</span>
                <span>F</span>
                <span>S</span>
              </div>

              {/* Horizontal Divider Line matching Image 1 */}
              <div style={{ height: '1.5px', backgroundColor: '#E2E8F0', margin: '4px 0 10px 0' }} />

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

                {/* Day cells with leading zeroes (01, 02, ... 12) matching Image 1 */}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const isSelected = (
                    selectedDate.getDate() === dayNum &&
                    selectedDate.getMonth() === viewMonth &&
                    selectedDate.getFullYear() === viewYear
                  );

                  // Future dates past 12 Oct 2026 are disabled & light gray
                  const isFuture = (
                    viewYear > 2026 ||
                    (viewYear === 2026 && viewMonth > 9) ||
                    (viewYear === 2026 && viewMonth === 9 && dayNum > 12)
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
                        cursor: isFuture ? 'default' : 'pointer'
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
                        fontWeight: 700,
                        fontSize: '13px'
                      }}>
                        {formattedDay}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons Row: CLEAR, CANCEL, OK (Matches Image 1) */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '8px',
                marginTop: '22px'
              }}>
                <button
                  type="button"
                  onClick={handleClear}
                  style={{
                    backgroundColor: '#D9534F',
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

                <button
                  type="button"
                  onClick={handleCancel}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    border: '1.5px solid #1E293B',
                    borderRadius: '2px',
                    padding: '5px 14px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  CANCEL
                </button>

                <button
                  type="button"
                  onClick={handleOk}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '2px',
                    padding: '6px 16px',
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

          {/* ======================================================== */}
          {/* VIEW 2: MONTH VIEW (IMAGE 2)                             */}
          {/* ======================================================== */}
          {viewMode === 'month' && (
            <div style={{ padding: '12px 16px 16px 16px' }}>
              
              {/* Subheader: <   2026 */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '4px 6px 16px 6px'
              }}>
                <div 
                  onClick={() => setViewYear(prev => prev - 1)}
                  style={{ 
                    cursor: 'pointer', 
                    color: '#1E293B', 
                    display: 'flex', 
                    alignItems: 'center',
                    padding: '2px'
                  }}
                  title="Previous Year"
                >
                  <ChevronLeft size={18} strokeWidth={2.5} />
                </div>

                {/* Clickable 2026 Header Text: Opens Year View (Image 3) */}
                <div 
                  onClick={() => setViewMode('year')}
                  style={{
                    fontSize: '16px',
                    fontWeight: 700,
                    color: '#1E293B',
                    cursor: 'pointer',
                    letterSpacing: '0.3px'
                  }}
                  title="Click to change year"
                  onMouseEnter={(e) => e.target.style.color = '#43A047'}
                  onMouseLeave={(e) => e.target.style.color = '#1E293B'}
                >
                  {viewYear}
                </div>

                <div style={{ width: '18px' }} />
              </div>

              {/* 4 Columns x 3 Rows Month Grid (Exact layout from Image 2) */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                rowGap: '28px',
                columnGap: '8px',
                textAlign: 'center',
                padding: '16px 4px 24px 4px'
              }}>
                {MONTH_ABBR.map((mShort, mIdx) => {
                  const isSelected = viewMonth === mIdx;

                  return (
                    <div
                      key={mShort}
                      onClick={() => handleSelectMonth(mIdx)}
                      style={{
                        cursor: 'pointer',
                        fontSize: '15px',
                        fontWeight: isSelected ? 700 : 600,
                        color: isSelected ? '#1E293B' : '#1E293B',
                        padding: '6px 0',
                        borderRadius: '4px',
                        transition: 'color 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.target.style.color = '#43A047'}
                      onMouseLeave={(e) => e.target.style.color = isSelected ? '#1E293B' : '#1E293B'}
                    >
                      {mShort}
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons Row: CLEAR, CANCEL, OK (Matches Image 2) */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '8px',
                marginTop: '16px'
              }}>
                <button
                  type="button"
                  onClick={handleClear}
                  style={{
                    backgroundColor: '#D9534F',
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

                <button
                  type="button"
                  onClick={handleCancel}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    border: '1.5px solid #1E293B',
                    borderRadius: '2px',
                    padding: '5px 14px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  CANCEL
                </button>

                <button
                  type="button"
                  onClick={handleOk}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '2px',
                    padding: '6px 16px',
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

          {/* ======================================================== */}
          {/* VIEW 3: YEAR VIEW (IMAGE 3)                              */}
          {/* ======================================================== */}
          {viewMode === 'year' && (
            <div style={{ padding: '16px 16px 16px 16px' }}>
              
              {/* 4 Columns Year Grid (Exact layout from Image 3) */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                rowGap: '20px',
                columnGap: '8px',
                textAlign: 'center',
                padding: '16px 0 24px 0'
              }}>
                {availableYears.map((yr) => {
                  const isSelected = viewYear === yr;

                  return (
                    <div
                      key={yr}
                      onClick={() => handleSelectYear(yr)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      {isSelected ? (
                        <div style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          backgroundColor: '#1E293B',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '14.5px',
                          fontWeight: 700
                        }}>
                          {yr}
                        </div>
                      ) : (
                        <div 
                          style={{
                            height: '44px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '14.5px',
                            fontWeight: 700,
                            color: '#1E293B'
                          }}
                          onMouseEnter={(e) => e.target.style.color = '#43A047'}
                          onMouseLeave={(e) => e.target.style.color = '#1E293B'}
                        >
                          {yr}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons Row: CLEAR, CANCEL, OK (Matches Image 3) */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '8px',
                marginTop: '16px'
              }}>
                <button
                  type="button"
                  onClick={handleClear}
                  style={{
                    backgroundColor: '#D9534F',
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

                <button
                  type="button"
                  onClick={handleCancel}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    border: '1.5px solid #1E293B',
                    borderRadius: '2px',
                    padding: '5px 14px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  CANCEL
                </button>

                <button
                  type="button"
                  onClick={handleOk}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '2px',
                    padding: '6px 16px',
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
        </div>
      )}
    </div>
  );
}
