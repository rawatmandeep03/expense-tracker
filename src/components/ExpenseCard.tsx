"use client";

import { getCategoryByValue } from "@/lib/categories";
import { format } from "date-fns";

interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string;
}

interface ExpenseCardProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseCard({ expense, onEdit, onDelete }: ExpenseCardProps) {
  const cat = getCategoryByValue(expense.category);

  return (
    <div className="expense-item">
      <div className="expense-icon" style={{ background: `${cat.color}20` }}>
        {cat.icon}
      </div>
      <div className="expense-info">
        <div className="expense-description">{expense.description}</div>
        <div className="expense-meta">
          {cat.label} · {format(new Date(expense.date), "MMM d, yyyy")}
        </div>
      </div>
      <div className="expense-amount">₹{expense.amount.toFixed(2)}</div>
      <div className="expense-actions">
        <button className="btn-icon" onClick={() => onEdit(expense)} title="Edit">
          ✏️
        </button>
        <button
          className="btn-icon danger"
          onClick={() => onDelete(expense.id)}
          title="Delete"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
