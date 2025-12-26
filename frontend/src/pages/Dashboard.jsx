// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getDashboardStats } from "../api";
import AnimatedPage from "../components/AnimatedPage";
import { Navigate } from "react-router-dom";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend
);

export default function Dashboard() {
  /* 🔐 ADMIN-ONLY GUARD */
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (user?.role !== "admin") {
    return <Navigate to="/patient-dashboard" replace />;
  }

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadStats() {
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      toast.error("Could not load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
  }, []);

  /* ✅ CHART OPTIONS */
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: "#ffffff",
          font: { size: 12 },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#e5e7eb" },
        grid: { color: "rgba(255,255,255,0.15)" },
      },
      y: {
        ticks: { color: "#e5e7eb" },
        grid: { color: "rgba(255,255,255,0.15)" },
      },
    },
  };

  if (loading) {
    return (
      <AnimatedPage title="Dashboard">
        <p className="text-gray-300">Loading dashboard…</p>
      </AnimatedPage>
    );
  }

  if (!stats) {
    return (
      <AnimatedPage title="Dashboard">
        <p className="text-red-400">Failed to load stats</p>
      </AnimatedPage>
    );
  }

  const lineData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        label: "Appointments",
        data: [2, 4, 3, 6, 5, 7, 3],
        borderColor: "#22d3ee",
        backgroundColor: "rgba(34, 211, 238, 0.35)",
        tension: 0.4,
      },
    ],
  };

  const barData = {
    labels: ["Vaccines", "Ointments", "Appointments"],
    datasets: [
      {
        label: "Totals",
        data: [
          stats.totals.vaccines,
          stats.totals.ointments,
          stats.totals.appointments,
        ],
        backgroundColor: ["#22d3ee", "#34d399", "#facc15"],
      },
    ],
  };

  return (
    <AnimatedPage title="Dashboard">
      {/* TOTAL CARDS */}
      <div className="grid md:grid-cols-3 gap-8 mb-12">
        {[
          { label: "Vaccines", value: stats.totals.vaccines, color: "from-cyan-400 to-blue-500" },
          { label: "Ointments", value: stats.totals.ointments, color: "from-green-400 to-emerald-500" },
          { label: "Appointments", value: stats.totals.appointments, color: "from-yellow-400 to-orange-500" },
        ].map((c, i) => (
          <div
            key={i}
            className="bg-white/20 backdrop-blur-xl rounded-2xl p-6
                       border border-white/30 shadow-xl
                       hover:-translate-y-2 transition-all"
          >
            <div
              className={`w-14 h-14 rounded-xl bg-gradient-to-br ${c.color}
                          flex items-center justify-center text-2xl mb-4`}
            >
              📊
            </div>
            <div className="text-gray-300">{c.label}</div>
            <div className="text-4xl font-bold text-white">{c.value}</div>
          </div>
        ))}
      </div>

      {/* CHARTS */}
      <div className="grid lg:grid-cols-2 gap-10">
        <div className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/30">
          <h2 className="text-white font-semibold mb-4">Appointments Trend</h2>
          <Line data={lineData} options={chartOptions} />
        </div>

        <div className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/30">
          <h2 className="text-white font-semibold mb-4">Inventory Comparison</h2>
          <Bar data={barData} options={chartOptions} />
        </div>
      </div>
    </AnimatedPage>
  );
}
