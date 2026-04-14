"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";

interface StatsData {
  overview: {
    totalBookings: number;
    totalRevenue: number;
    totalHotels: number;
    totalCruises: number;
    totalBlogs: number;
  };
  statusCounts: {
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  typeCounts: {
    hotel: number;
    cruise: number;
  };
  monthlyData: { month: string; bookings: number; revenue: number }[];
  topServices: { name: string; count: number; revenue: number }[];
  contactStats: {
    total: number;
    new: number;
    read: number;
    resolved: number;
  };
}

const STATUS_COLORS: Record<string, string> = {
  pending: "#eab308",
  confirmed: "#0d9488",
  completed: "#2563eb",
  cancelled: "#dc2626",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Cho xac nhan",
  confirmed: "Da xac nhan",
  completed: "Hoan thanh",
  cancelled: "Da huy",
};

const TYPE_COLORS = ["#8b5cf6", "#0ea5e9"];

function formatVND(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return value.toString();
}

export default function DashboardCharts() {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-xl bg-white shadow-sm ring-1 ring-gray-100" />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const statusPieData = Object.entries(data.statusCounts)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({
      name: STATUS_LABELS[key],
      value,
      color: STATUS_COLORS[key],
    }));

  const typePieData = [
    { name: "Khach san", value: data.typeCounts.hotel },
    { name: "Du thuyen", value: data.typeCounts.cruise },
  ].filter((d) => d.value > 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Monthly Bookings Area Chart */}
      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
        <h3 className="mb-4 text-sm font-semibold text-gray-700">
          Dat phong theo thang
        </h3>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={data.monthlyData}>
            <defs>
              <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip
              formatter={(value) => [String(value), "Dat phong"]}
              contentStyle={{ borderRadius: 8, fontSize: 13 }}
            />
            <Area
              type="monotone"
              dataKey="bookings"
              stroke="#0d9488"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorBookings)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly Revenue Bar Chart */}
      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
        <h3 className="mb-4 text-sm font-semibold text-gray-700">
          Doanh thu theo thang (VND)
        </h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data.monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={formatVND} />
            <Tooltip
              formatter={(value) => [
                new Intl.NumberFormat("vi-VN").format(Number(value)) + " VND",
                "Doanh thu",
              ]}
              contentStyle={{ borderRadius: 8, fontSize: 13 }}
            />
            <Bar dataKey="revenue" fill="#0d9488" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Booking Status Pie */}
      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
        <h3 className="mb-4 text-sm font-semibold text-gray-700">
          Trang thai dat phong
        </h3>
        {statusPieData.length === 0 ? (
          <p className="flex h-56 items-center justify-center text-sm text-gray-400">
            Chua co du lieu
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={statusPieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {statusPieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Legend
                formatter={(value) => <span style={{ fontSize: 12 }}>{value}</span>}
              />
              <Tooltip
                formatter={(value, name) => [String(value), String(name)]}
                contentStyle={{ borderRadius: 8, fontSize: 13 }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Booking Type + Top Services */}
      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
        <h3 className="mb-4 text-sm font-semibold text-gray-700">
          Top dich vu
        </h3>
        {data.topServices.length === 0 ? (
          <p className="flex h-56 items-center justify-center text-sm text-gray-400">
            Chua co du lieu
          </p>
        ) : (
          <div className="space-y-3">
            {data.topServices.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-700">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-gray-800">
                    {s.name}
                  </p>
                  <div className="mt-1 h-2 w-full rounded-full bg-gray-100">
                    <div
                      className="h-2 rounded-full bg-teal-500"
                      style={{
                        width: `${(s.count / (data.topServices[0]?.count || 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-gray-700">{s.count}</p>
                  <p className="text-xs text-gray-400">dat phong</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
