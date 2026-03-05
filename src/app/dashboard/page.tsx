"use client";

import { useState, useEffect, useCallback } from "react";
import ExpenseCard from "@/components/ExpenseCard";
import ExpenseForm from "@/components/ExpenseForm";
import CategoryChart from "@/components/CategoryChart";
import { format } from "date-fns";

interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string;
}

interface Stats {
  today: { total: number; count: number };
  week: { total: number; count: number };
  month: { total: number; count: number };
  categoryBreakdown: { category: string; total: number; count: number }[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, expensesRes] = await Promise.all([
        fetch("/api/stats"),
        fetch("/api/expenses?limit=10"),
      ]);
      const statsData = await statsRes.json();
      const expensesData = await expensesRes.json();
      setStats(statsData);
      setExpenses(expensesData);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
      fetchData();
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
      fetchData();
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!confirm("Delete this expense?")) return;
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    if (res.ok) fetchData();
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon">📅</div>
            <span className="stat-card-label">Today</span>
          </div>
          <div className="stat-card-value">
            ₹{(stats?.today.total || 0).toFixed(2)}
          </div>
          <div className="stat-card-meta">
            {stats?.today.count || 0} transaction{stats?.today.count !== 1 ? "s" : ""}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon">📊</div>
            <span className="stat-card-label">This Week</span>
          </div>
          <div className="stat-card-value">
            ₹{(stats?.week.total || 0).toFixed(2)}
          </div>
          <div className="stat-card-meta">
            {stats?.week.count || 0} transaction{stats?.week.count !== 1 ? "s" : ""}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon">💰</div>
            <span className="stat-card-label">This Month</span>
          </div>
          <div className="stat-card-value">
            ₹{(stats?.month.total || 0).toFixed(2)}
          </div>
          <div className="stat-card-meta">
            {stats?.month.count || 0} transaction{stats?.month.count !== 1 ? "s" : ""}
          </div>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Category Chart */}
        <div className="dashboard-card">
          <h2 className="dashboard-card-title">Spending by Category</h2>
          <CategoryChart data={stats?.categoryBreakdown || []} />
        </div>

        {/* Recent Expenses */}
        <div className="dashboard-card">
          <h2 className="dashboard-card-title">Recent Expenses</h2>
          {expenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🧾</div>
              <div className="empty-state-text">
                No expenses yet. Tap + to add one!
              </div>
            </div>
          ) : (
            <div className="expense-list">
              {expenses.map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  onEdit={(e) => setEditingExpense(e)}
                  onDelete={handleDeleteExpense}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => setShowForm(true)} title="Add Expense">
        +
      </button>

      {/* Add Modal */}
      {showForm && (
        <ExpenseForm
          onSubmit={handleAddExpense}
          onClose={() => setShowForm(false)}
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
