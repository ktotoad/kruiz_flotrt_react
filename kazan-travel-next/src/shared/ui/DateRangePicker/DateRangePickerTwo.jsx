"use client";

import React, { useState, useRef, useEffect } from 'react';
import {formatRangeLabel, parseDateStr, formatDate} from '@/shared/utils/dataRangePickerUtils'
import { useMediaQuery } from "react-responsive";
import MobileDropdown from "@/shared/ui/mobile-dropdown";
import './DateRangePicker.css';

const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const DateRangePicker = ({
  value = { from: '', to: '' },
  onChange,
  placeholder = 'дд.мм.гггг – дд.мм.гггг',
  className = '',
  home = false,
  defaultRangeDays = 14,
  defaultRangeMonths = 0,
  seasonFromApril = false,
}) => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState('days');
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [hoverDate, setHoverDate] = useState(null);
  const dropdownRef = useRef(null);

  const startDate = parseDateStr(value.from);
  const endDate = parseDateStr(value.to);

  useEffect(() => {
    if (!value.from && !value.to) {
      if (seasonFromApril) {
        const now = new Date();
        const year = now.getMonth() < 3 ? now.getFullYear() : now.getFullYear() + 1;
        onChange({
          from: formatDate(new Date(year, 3, 1)),
          to: formatDate(new Date(year, 5, 30)),
        });
        return;
      }
      const today = new Date();
      const todayStr = formatDate(today);

      const endDate = new Date(today);
      if (defaultRangeMonths > 0) {
        endDate.setMonth(endDate.getMonth() + defaultRangeMonths);
      } else {
        endDate.setDate(endDate.getDate() + defaultRangeDays);
      }
      const defaultEndStr = formatDate(endDate);

      onChange({ from: todayStr, to: defaultEndStr });
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      const baseDate = startDate || endDate || new Date();
      setCurrentYear(baseDate.getFullYear());
      setCurrentMonth(baseDate.getMonth());
    }
  }, [isOpen]);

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
    const calendars = [];

    for (let offset = 0; offset < 2; offset++) {
      const month = (currentMonth + offset) % 12;
      const year = currentYear + Math.floor((currentMonth + offset) / 12);

      const firstDay = new Date(year, month, 1);
      const startDay = new Date(firstDay);
      let dayOfWeek = firstDay.getDay();
      dayOfWeek = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      startDay.setDate(firstDay.getDate() - dayOfWeek);

      const days = [];
      const day = new Date(startDay);

      for (let i = 0; i < 42; i++) {
        const cellDate = new Date(day); // 🔥 КОПИЯ ДАТЫ для каждого дня!
        const isCurrentMonth = day.getMonth() === month && day.getFullYear() === year;
        const isToday = day.getDate() === new Date().getDate() &&
                        day.getMonth() === new Date().getMonth() &&
                        day.getFullYear() === new Date().getFullYear();
        const isSelectedStart = isDateSelected(cellDate, 'start');
        const isSelectedEnd = isDateSelected(cellDate, 'end');
        const inRange = isInRange(cellDate);

        days.push(
          <button
            key={cellDate.toISOString()} // уникальный ключ по дате
            type="button"
            onClick={() => handleDayClick(cellDate)}
            onMouseEnter={() => setHoverDate(cellDate)}
            onMouseLeave={() => setHoverDate(null)}
            className={`date-picker-day 
              ${isSelectedStart || isSelectedEnd ? 'selected' : ''}
              ${inRange ? 'in-range' : ''}
              ${isToday ? 'today' : ''}
              ${isCurrentMonth ? 'current-month' : 'other-month'}
              ${cellDate < new Date() && !isToday ? 'expired other-month' : 'actual'}
            `}
            disabled={!isCurrentMonth}
          >
            {day.getDate()}
          </button>
        );
        day.setDate(day.getDate() + 1);
      }

      calendars.push(
        <div key={offset} className="calendar">
          <div className="calendar-header">
            <span className="month-year">
              {MONTHS[month]} {year}
            </span>
          </div>
          <div className="weekdays">
            {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
              <div key={d} className="weekday">{d}</div>
            ))}
          </div>
          <div className="days-grid">{days}</div>
        </div>
      );
    }

    return calendars;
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

  const displayValue = formatRangeLabel(value.from, value.to);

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

      {isMobile ? (
        <MobileDropdown
                  isOpen={isOpen}
                  onClose={() => setIsOpen(false)}
                  
                >
                  <div className="date-picker-header"> 
            <button type="button" onClick={() => changeMonth(-1)} className="nav-btn">
              ‹
            </button>
            <button type="button" onClick={() => setView('months')} className="month-year-btn">
              {MONTHS[currentMonth]} {currentYear}
            </button>
            <button type="button" onClick={() => changeMonth(1)} className="nav-btn">
              ›
            </button>
          </div>

          {view === 'days' && (
            <div className="date-picker-calendars">
              {renderDays()}
            </div>
          )}
          {view === 'months' && renderMonths()}
          {view === 'years' && renderYears()}
                </MobileDropdown>
      ): (
        <></>
      )}

      {!isMobile && isOpen && (
        <div className={`date-picker-dropdown ${home ? 'home' : ''}`} ref={dropdownRef}>
          <div className="date-picker-header"> 
            <button type="button" onClick={() => changeMonth(-1)} className="nav-btn">
              ‹
            </button>
            <button type="button" onClick={() => setView('months')} className="month-year-btn">
              {MONTHS[currentMonth]} {currentYear}
            </button>
            <button type="button" onClick={() => changeMonth(1)} className="nav-btn">
              ›
            </button>
          </div>

          {view === 'days' && (
            <div className="date-picker-calendars">
              {renderDays()}
            </div>
          )}
          {view === 'months' && renderMonths()}
          {view === 'years' && renderYears()}
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;