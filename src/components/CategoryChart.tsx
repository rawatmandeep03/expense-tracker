"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { getCategoryByValue } from "@/lib/categories";

interface CategoryData {
  category: string;
  total: number;
  count: number;
}

interface CategoryChartProps {
  data: CategoryData[];
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: { name: string; value: number; fill: string } }> }) {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div
        style={{
          background: "rgba(18, 18, 26, 0.95)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "12px",
          padding: "12px 16px",
          color: "#f0f0f5",
          fontSize: "0.875rem",
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: 4 }}>{item.name}</div>
        <div style={{ color: item.fill }}>₹{item.value.toFixed(2)}</div>
      </div>
    );
  }
  return null;
}

export default function CategoryChart({ data }: CategoryChartProps) {
  if (!data.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📊</div>
        <div className="empty-state-text">No data yet</div>
      </div>
    );
  }

  const chartData = data.map((item) => {
    const cat = getCategoryByValue(item.category);
    return {
      name: cat.label,
      value: item.total,
      fill: cat.color,
    };
  });

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={3}
            dataKey="value"
            stroke="none"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          justifyContent: "center",
          marginTop: "8px",
        }}
      >
        {chartData.map((entry, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "0.75rem",
              color: "var(--text-secondary)",
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: entry.fill,
              }}
            />
            {entry.name}
          </div>
        ))}
      </div>
    </div>
  );
}
