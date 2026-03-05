"use client";

import { useState, useEffect, useCallback } from "react";
import Calendar from "@/components/Calendar";
import ExpenseCard from "@/components/ExpenseCard";
import ExpenseForm from "@/components/ExpenseForm";
import {
  format,
  startOfMonth,
  endOfMonth,
} from "date-fns";

interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string;
}

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [monthExpenses, setMonthExpenses] = useState<Expense[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMonthExpenses = useCallback(async () => {
    try {
      const start = startOfMonth(currentMonth).toISOString();
      const end = endOfMonth(currentMonth).toISOString();
      const res = await fetch(
        `/api/expenses?startDate=${start}&endDate=${end}`
      );
      const data = await res.json();
      setMonthExpenses(data);
    } catch (err) {
      console.error("Failed to fetch expenses:", err);
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  useEffect(() => {
    setLoading(true);
    fetchMonthExpenses();
  }, [fetchMonthExpenses]);

  // Aggregate expenses per day for the calendar
  const dayExpenses: Record<string, number> = {};
  monthExpenses.forEach((exp) => {
    const key = format(new Date(exp.date), "yyyy-MM-dd");
    dayExpenses[key] = (dayExpenses[key] || 0) + exp.amount;
  });

  // Get expenses for the selected date
  const selectedDateKey = selectedDate
    ? format(selectedDate, "yyyy-MM-dd")
    : null;
  const selectedExpenses = monthExpenses.filter(
    (exp) => format(new Date(exp.date), "yyyy-MM-dd") === selectedDateKey
  );
  const selectedTotal = selectedExpenses.reduce(
    (sum, exp) => sum + exp.amount,
    0
  );

  const handleAddExpense = async (data: {
    amount: string;
    description: string;
    category: string;
    date: string;
  }) => {
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      setShowForm(false);
      fetchMonthExpenses();
    }
  };

  const handleEditExpense = async (data: {
    amount: string;
    description: string;
    category: string;
    date: string;
  }) => {
    if (!editingExpense) return;
    const res = await fetch(`/api/expenses/${editingExpense.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      setEditingExpense(null);
      fetchMonthExpenses();
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!confirm("Delete this expense?")) return;
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    if (res.ok) fetchMonthExpenses();
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="page-subtitle">View your expenses by date</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner" />
        </div>
      ) : (
        <div className="calendar-layout">
          <Calendar
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
            dayExpenses={dayExpenses}
          />

          <div className="calendar-sidebar">
            <div className="sidebar-header">
              <div className="sidebar-date">
                {selectedDate
                  ? format(selectedDate, "EEEE, MMM d")
                  : "Select a date"}
              </div>
              {selectedDate && (
                <div className="sidebar-total">
                  Total: ₹{selectedTotal.toFixed(2)} ·{" "}
                  {selectedExpenses.length} expense
                  {selectedExpenses.length !== 1 ? "s" : ""}
                </div>
              )}
            </div>

            {selectedExpenses.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📝</div>
                <div className="empty-state-text">
                  No expenses on this date
                </div>
              </div>
            ) : (
              <div className="expense-list">
                {selectedExpenses.map((expense) => (
                  <ExpenseCard
                    key={expense.id}
                    expense={expense}
                    onEdit={(e) => setEditingExpense(e)}
                    onDelete={handleDeleteExpense}
                  />
                ))}
              </div>
            )}

            <button
              className="sidebar-add-btn"
              onClick={() => setShowForm(true)}
            >
              + Add expense for{" "}
              {selectedDate ? format(selectedDate, "MMM d") : "this date"}
            </button>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showForm && (
        <ExpenseForm
          onSubmit={handleAddExpense}
          onClose={() => setShowForm(false)}
          defaultDate={
            selectedDate ? format(selectedDate, "yyyy-MM-dd") : undefined
          }
        />
      )}

      {/* Edit Modal */}
      {editingExpense && (
        <ExpenseForm
          onSubmit={handleEditExpense}
          onClose={() => setEditingExpense(null)}
          initialData={editingExpense}
        />
      )}
    </div>
  );
}
