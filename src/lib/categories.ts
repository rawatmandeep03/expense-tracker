export const CATEGORIES = [
  { value: "food", label: "Food & Dining", icon: "🍔", color: "#FF6B6B" },
  { value: "transport", label: "Transport", icon: "🚗", color: "#4ECDC4" },
  { value: "shopping", label: "Shopping", icon: "🛍️", color: "#45B7D1" },
  { value: "bills", label: "Bills & Utilities", icon: "📄", color: "#96CEB4" },
  { value: "entertainment", label: "Entertainment", icon: "🎮", color: "#FFEAA7" },
  { value: "health", label: "Health", icon: "💊", color: "#DDA0DD" },
  { value: "education", label: "Education", icon: "📚", color: "#98D8C8" },
  { value: "other", label: "Other", icon: "📌", color: "#B8B8B8" },
];

export function getCategoryByValue(value: string) {
  return CATEGORIES.find((c) => c.value === value) ?? CATEGORIES[CATEGORIES.length - 1];
}
