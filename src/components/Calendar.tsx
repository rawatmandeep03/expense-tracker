"use client";

import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
} from "date-fns";

interface DayExpense {
  [dateKey: string]: number;
}

interface CalendarProps {
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  selectedDate: Date | null;
  onDateSelect: (date: Date) => void;
  dayExpenses: DayExpense;
}

export default function Calendar({
  currentMonth,
  onMonthChange,
  selectedDate,
  onDateSelect,
  dayExpenses,
}: CalendarProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <div className="calendar-nav">
          <button
            className="calendar-nav-btn"
            onClick={() => onMonthChange(subMonths(currentMonth, 1))}
          >
            ‹
          </button>
          <h2 className="calendar-month-title">
            {format(currentMonth, "MMMM yyyy")}
          </h2>
          <button
            className="calendar-nav-btn"
            onClick={() => onMonthChange(addMonths(currentMonth, 1))}
          >
            ›
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {weekdays.map((day) => (
          <div key={day} className="calendar-weekday">
            {day}
          </div>
        ))}

        {days.map((day) => {
          const dateKey = format(day, "yyyy-MM-dd");
          const expense = dayExpenses[dateKey];
          const isSelected = selectedDate && isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, currentMonth);

          return (
            <button
              key={dateKey}
              className={`calendar-day ${
                !isCurrentMonth ? "other-month" : ""
              } ${isToday(day) ? "today" : ""} ${isSelected ? "selected" : ""}`}
              onClick={() => onDateSelect(day)}
            >
              <span className="day-number">{format(day, "d")}</span>
              {expense > 0 && (
                <span className="day-amount">₹{expense >= 1000 ? `${(expense / 1000).toFixed(1)}k` : Math.round(expense)}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
