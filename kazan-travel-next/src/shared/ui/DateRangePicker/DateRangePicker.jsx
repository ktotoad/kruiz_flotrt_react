"use client";

// src/components/ui/DateRangePicker.tsx
import React, { useState, useRef, useEffect } from 'react';
import './DateRangePicker.css';

const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const DateRangePicker = ({ value = { from: '', to: '' }, onChange, placeholder = 'дд.мм.гггг – дд.мм.гггг', className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState('days'); // 'days' | 'months' | 'years'
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [hoverDate, setHoverDate] = useState(null); // 🔥 для hover-подсветки
  const dropdownRef = useRef(null);

  const parseDateStr = (str) => {
    if (!str) return null;
    const [d, m, y] = str.split('.').map(Number);
    const date = new Date(y, m - 1, d);
    return isNaN(date.getTime()) ? null : date;
  };

  const formatDate = (date) => {
    if (!date) return '';
    return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
  };

  const startDate = parseDateStr(value.from);
  const endDate = parseDateStr(value.to);

  useEffect(() => {
    if (isOpen) {
      const baseDate = startDate || endDate || new Date();
      setCurrentYear(baseDate.getFullYear());
      setCurrentMonth(baseDate.getMonth());
    }
  }, [isOpen, value]);

  // Закрытие по клику вне
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
        setView('days');
        setHoverDate(null);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // 🔥 Определяем, входит ли дата в диапазон (с учётом hover)
  const isInRange = (date) => {
    if (!startDate) return false;
    const time = date.getTime();

    if (endDate) {
      const start = startDate.getTime();
      const end = endDate.getTime();
      const min = Math.min(start, end);
      const max = Math.max(start, end);
      return time > min && time < max;
    }

    if (hoverDate) {
      const start = startDate.getTime();
      const end = hoverDate.getTime();
      const min = Math.min(start, end);
      const max = Math.max(start, end);
      return time > min && time < max;
    }

    return false;
  };

  const isDateSelected = (date, type) => {
    if (type === 'start') return startDate && date.getTime() === startDate.getTime();
    if (type === 'end') return endDate && date.getTime() === endDate.getTime();
    return false;
  };

  const handleDayClick = (date) => {
    if (!startDate || (startDate && endDate)) {
      onChange({ from: formatDate(date), to: '' });
      setHoverDate(null);
    } else if (startDate && !endDate) {
      const end = date;
      let newFrom, newTo;
      if (end < startDate) {
        newFrom = formatDate(end);
        newTo = formatDate(startDate);
      } else {
        newFrom = formatDate(startDate);
        newTo = formatDate(end);
      }
      onChange({ from: newFrom, to: newTo });
      setIsOpen(false);
      setView('days');
      setHoverDate(null);
    }
  };

  const changeMonth = (dir) => {
    let newMonth = currentMonth + dir;
    let newYear = currentYear;
    if (newMonth < 0) {
      newMonth = 11;
      newYear -= 1;
    } else if (newMonth > 11) {
      newMonth = 0;
      newYear += 1;
    }
    setCurrentMonth(newMonth);
    setCurrentYear(newYear);
  };

  const renderDays = () => {
    const today = new Date();
    const firstDay = new Date(currentYear, currentMonth, 1);
    const startDay = new Date(firstDay);
    const dayOfWeek = firstDay.getDay();
    startDay.setDate(firstDay.getDate() - dayOfWeek);

    const days = [];
    const day = new Date(startDay);

    for (let i = 0; i < 42; i++) {
      const isCurrentMonth = day.getMonth() === currentMonth && day.getFullYear() === currentYear;
      const isToday =
        day.getDate() === today.getDate() &&
        day.getMonth() === today.getMonth() &&
        day.getFullYear() === today.getFullYear();

      const isSelectedStart = isDateSelected(day, 'start');
      const isSelectedEnd = isDateSelected(day, 'end');
      const inRange = isInRange(day);
      const cellDate = new Date(day);

      days.push(
        <button
          key={i}
          type="button"
          onClick={() => handleDayClick(cellDate)}
          onMouseEnter={() => setHoverDate(cellDate)} // 🔥 hover!
          className={`date-picker-day
            ${isSelectedStart || isSelectedEnd
              ? 'selected'
              : inRange
                ? 'in-range'
                : isToday
                  ? 'today'
                  : isCurrentMonth
                    ? 'text-gray-800 hover:bg-gray-100'
                    : 'text-gray-400 hover:bg-gray-50'}
          `}
        >
          {day.getDate()}
        </button>
      );
      day.setDate(day.getDate() + 1);
    }

    return (
      <>
        <div className="date-picker-header">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="text-gray-600 hover:text-gray-900 text-sm"
          >
            &lt;
          </button>
          <button
            type="button"
            onClick={() => setView('months')}
            className="font-medium text-gray-800 hover:text-[#222D75] text-sm"
          >
            {MONTHS[currentMonth]} {currentYear}
          </button>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="text-gray-600 hover:text-gray-900 text-sm"
          >
            &gt;
          </button>
        </div>
        <div className="weekdays">
          {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
            <div key={d} className="text-[11px] text-center text-gray-500 font-medium">{d}</div>
          ))}
        </div>
        <div className="days-grid">{days}</div>
      </>
    );
  };

  const renderMonths = () => (
    <>
      <div className="date-picker-header">
        <button type="button" onClick={() => setCurrentYear(y => y - 1)} className="nav-btn">
          ‹
        </button>
        <button type="button" onClick={() => setView('years')} className="month-year-btn">
          {currentYear}
        </button>
        <button type="button" onClick={() => setCurrentYear(y => y + 1)} className="nav-btn">
          ›
        </button>
      </div>

      <div className="months-grid">
        {MONTHS.map((month, idx) => (
          <button
            key={month}
            type="button"
            onClick={() => {
              setCurrentMonth(idx);
              setView('days');
            }}
            className={`month-btn ${currentMonth === idx ? 'active' : ''}`}
          >
            {month.substring(0, 3)}
          </button>
        ))}
      </div>
    </>
  );

  const renderYears = () => {
    const start = Math.floor(currentYear / 10) * 10;
    const years = Array.from({ length: 12 }, (_, i) => start - 1 + i);

    return (
      <>
        <div className="date-picker-header">
          <button type="button" onClick={() => setCurrentYear(y => y - 10)} className="nav-btn">
            ‹
          </button>
          <span className="month-year-btn">
            {start - 1} – {start + 10}
          </span>
          <button type="button" onClick={() => setCurrentYear(y => y + 10)} className="nav-btn">
            ›
          </button>
        </div>

        <div className="years-grid">
          {years.map(year => (
            <button
              key={year}
              type="button"
              onClick={() => {
                setCurrentYear(year);
                setView('months');
              }}
              className={`year-btn ${currentYear === year ? 'active' : ''}`}
            >
              {year}
            </button>
          ))}
        </div>
      </>
    );
  };

  const displayValue = value.to
    ? `${value.from} – ${value.to}`
    : value.from
      ? `${value.from} – ...`
      : '';

  return (
    <div className={`date-picker-wrapper ${className}`}>
      <input
        type="text"
        readOnly
        value={displayValue}
        placeholder={placeholder}
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) {
            setView('days');
            setHoverDate(null);
          }
        }}
        className="date-picker-input"
      />

      {isOpen && (
        <div className="date-picker-dropdown" ref={dropdownRef}>
          {view === 'days' && renderDays()}
          {view === 'months' && renderMonths()}
          {view === 'years' && renderYears()}
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;