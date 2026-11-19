import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function GstRegistrationDatePicker({
  id,
  value = '',
  onChange,
  hasFromPrefix = false,
  placeholder = 'DD/MM/YYYY',
  minYear = 1950,
  maxYear = 2035,
  style = {}
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Parse DD/MM/YYYY string to Date object
  const parseDate = (dateStr) => {
    if (!dateStr || typeof dateStr !== 'string') return new Date();
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const y = parseInt(parts[2], 10);
      if (!isNaN(d) && !isNaN(m) && !isNaN(y) && y >= 1900) {
        return new Date(y, m, d);
      }
    }
    return new Date();
  };

  const initialDate = parseDate(value);
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth());
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());

  useEffect(() => {
    if (value && value.includes('/')) {
      const d = parseDate(value);
      setCurrentMonth(d.getMonth());
      setCurrentYear(d.getFullYear());
    }
  }, [value]);

  // Click outside listener to close calendar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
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

  const formatDate = (d, m, y) => {
    const dd = String(d).padStart(2, '0');
    const mm = String(m + 1).padStart(2, '0');
    return `${dd}/${mm}/${y}`;
  };

  // Calendar math
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleDaySelect = (day) => {
    const formatted = formatDate(day, currentMonth, currentYear);
    if (onChange) onChange(formatted);
    setIsOpen(false);
  };

  const handleTodaySelect = () => {
    const today = new Date();
    const formatted = formatDate(today.getDate(), today.getMonth(), today.getFullYear());
    setCurrentMonth(today.getMonth());
    setCurrentYear(today.getFullYear());
    if (onChange) onChange(formatted);
    setIsOpen(false);
  };

  const handleClear = () => {
    if (onChange) onChange('');
    setIsOpen(false);
  };

  // Check if a day is the currently selected date
  const isSelectedDay = (day) => {
    if (!value) return false;
    const parts = value.split('/');
    if (parts.length === 3) {
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const y = parseInt(parts[2], 10);
      return d === day && m === currentMonth && y === currentYear;
    }
    return false;
  };

  const isToday = (day) => {
    const now = new Date();
    return now.getDate() === day && now.getMonth() === currentMonth && now.getFullYear() === currentYear;
  };

  // Year options for dropdown
  const yearOptions = [];
  for (let y = maxYear; y >= minYear; y--) {
    yearOptions.push(y);
  }

  return (
    <div 
      ref={containerRef} 
      style={{ 
        position: 'relative', 
        width: '100%', 
        zIndex: isOpen ? 999999 : 2,
        ...style 
      }}
    >
      {/* Input Group matching exact User Screenshot */}
      <div 
        onClick={() => {
          if (!isOpen) setIsOpen(true);
        }}
        style={{ 
          display: 'flex', 
          alignItems: 'stretch',
          border: '1px solid #CBD5E1', 
          borderRadius: '2px', 
          background: '#FFFFFF',
          transition: 'border-color 0.15s',
          borderColor: isOpen ? '#2C4E86' : '#CBD5E1',
          cursor: 'pointer'
        }}
      >
        {/* From Badge (matching Image 1) */}
        {hasFromPrefix && (
          <span 
            style={{ 
              background: '#EEEEEE', 
              padding: '7px 11px', 
              fontSize: '12.5px', 
              color: '#262626', 
              borderRight: '1px solid #CBD5E1',
              display: 'flex',
              alignItems: 'center',
              userSelect: 'none'
            }}
          >
            From
          </span>
        )}

        {/* Text Input */}
        <input
          id={id}
          type="text"
          placeholder={placeholder}
          value={value || ''}
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(true);
          }}
          onFocus={() => {
            setIsOpen(true);
          }}
          onChange={(e) => {
            if (onChange) onChange(e.target.value);
          }}
          style={{
            flex: 1,
            padding: '7px 10px',
            fontSize: '13px',
            border: 'none',
            outline: 'none',
            background: 'transparent',
            color: '#262626',
            minWidth: '90px',
            cursor: 'text'
          }}
        />

        {/* Calendar Icon Button with exact 17 Red Header (matching Image 1 & 2) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsOpen((prev) => !prev);
          }}
          title="Open Calendar"
          style={{
            background: '#EEEEEE',
            padding: '6px 10px',
            border: 'none',
            borderLeft: '1px solid #CBD5E1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <div style={{
            width: '18px',
            height: '17px',
            border: '1px solid #718096',
            borderRadius: '2px',
            background: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
          }}>
            <div style={{ background: '#8B1E1E', height: '5px', width: '100%' }}></div>
            <div style={{ 
              flex: 1, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontSize: '8.5px', 
              fontWeight: 800, 
              color: '#1E293B', 
              lineHeight: 1 
            }}>
              17
            </div>
          </div>
        </button>
      </div>

      {/* Interactive Calendar Popover */}
      {isOpen && (
        <div 
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            background: '#FFFFFF',
            border: '1px solid #94A3B8',
            borderRadius: '3px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.22)',
            zIndex: 999999,
            width: '280px',
            padding: '12px 14px',
            userSelect: 'none',
            fontFamily: 'Helvetica, Arial, sans-serif'
          }}
        >
          {/* Calendar Header with Month/Year Selection & Arrows */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            marginBottom: '10px',
            paddingBottom: '8px',
            borderBottom: '1px solid #E2E8F0'
          }}>
            <button
              type="button"
              onClick={handlePrevMonth}
              title="Previous Month"
              style={{
                background: '#F1F5F9',
                border: '1px solid #CBD5E1',
                borderRadius: '3px',
                width: '26px',
                height: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#334155'
              }}
            >
              <ChevronLeft size={16} />
            </button>

            <div style={{ display: 'flex', gap: '6px' }}>
              {/* Month Dropdown */}
              <select
                value={currentMonth}
                onChange={(e) => setCurrentMonth(parseInt(e.target.value, 10))}
                style={{
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#1E293B',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  padding: '3px 6px',
                  background: '#FFFFFF',
                  cursor: 'pointer'
                }}
              >
                {MONTHS.map((m, idx) => (
                  <option key={m} value={idx}>{m}</option>
                ))}
              </select>

              {/* Year Dropdown */}
              <select
                value={currentYear}
                onChange={(e) => setCurrentYear(parseInt(e.target.value, 10))}
                style={{
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#1E293B',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  padding: '3px 6px',
                  background: '#FFFFFF',
                  cursor: 'pointer'
                }}
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              title="Next Month"
              style={{
                background: '#F1F5F9',
                border: '1px solid #CBD5E1',
                borderRadius: '3px',
                width: '26px',
                height: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#334155'
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Weekday Labels */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(7, 1fr)', 
            textAlign: 'center',
            marginBottom: '6px'
          }}>
            {WEEKDAYS.map((w, idx) => (
              <div 
                key={w} 
                style={{ 
                  fontSize: '11px', 
                  fontWeight: 700, 
                  color: idx === 0 ? '#DC2626' : '#475569',
                  padding: '3px 0' 
                }}
              >
                {w}
              </div>
            ))}
          </div>

          {/* Day Grid */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(7, 1fr)', 
            gap: '3px',
            textAlign: 'center'
          }}>
            {/* Blank cells before day 1 */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`blank-${i}`} style={{ height: '28px' }} />
            ))}

            {/* Days of current month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const selected = isSelectedDay(day);
              const today = isToday(day);

              return (
                <div
                  key={day}
                  onClick={() => handleDaySelect(day)}
                  style={{
                    height: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: selected || today ? 700 : 500,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    background: selected ? '#2C4E86' : (today ? '#E0E7FF' : 'transparent'),
                    color: selected ? '#FFFFFF' : (today ? '#1E3A8A' : '#1E293B'),
                    border: today && !selected ? '1px solid #818CF8' : 'none',
                    transition: 'all 0.12s'
                  }}
                  onMouseEnter={(e) => {
                    if (!selected) e.currentTarget.style.background = '#E2E8F0';
                  }}
                  onMouseLeave={(e) => {
                    if (!selected) e.currentTarget.style.background = today ? '#E0E7FF' : 'transparent';
                  }}
                >
                  {day}
                </div>
              );
            })}
          </div>

          {/* Bottom Bar: Today, Clear, Close */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginTop: '10px', 
            paddingTop: '8px', 
            borderTop: '1px solid #E2E8F0',
            fontSize: '11.5px'
          }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={handleTodaySelect}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2C4E86',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0
                }}
              >
                Today
              </button>
              <button
                type="button"
                onClick={handleClear}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0
                }}
              >
                Clear
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={{
                background: '#F1F5F9',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                padding: '3px 10px',
                fontSize: '11.5px',
                color: '#334155',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
