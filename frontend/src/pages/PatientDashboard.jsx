import React, { useEffect, useState } from "react";
import AnimatedPage from "../components/AnimatedPage";
import { fetchMyAppointments, cancelAppointment } from "../api";
import { toast } from "react-toastify";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";

export default function PatientDashboard() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // 🔐 AUTH GUARD
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);

  /* ---------------- USER INFO ---------------- */
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUserData(JSON.parse(storedUser));
      } catch {
        setUserData(null);
      }
    }
  }, []);

  /* ---------------- LOAD APPOINTMENTS ---------------- */
  async function loadAppointments() {
    try {
      setLoading(true);
      const data = await fetchMyAppointments();
      const sorted = (data || []).sort(
        (a, b) => new Date(a.date) - new Date(b.date)
      );
      setAppointments(sorted);
    } catch (err) {
      toast.error("Failed to load appointments");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  /* ---------------- ACTIONS ---------------- */
  async function handleCancelAppointment(id) {
    if (!window.confirm("Cancel this appointment?")) return;
    try {
      await cancelAppointment(id);
      toast.success("Appointment cancelled");
      loadAppointments();
    } catch {
      toast.error("Failed to cancel appointment");
    }
  }

  const handleBookNew = () => navigate("/book");

  /* ---------------- DERIVED DATA ---------------- */
  const upcoming = appointments.filter(
    (a) => new Date(a.date) > new Date()
  );
  const past = appointments.filter(
    (a) => new Date(a.date) <= new Date()
  );
  const cancelled = appointments.filter(
    (a) => a.status === "cancelled"
  );

  /* ---------------- UI ---------------- */
  return (
    <AnimatedPage title="Patient Dashboard">
      {/* WELCOME */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          Welcome back, {userData?.name || "Patient"}!
        </h1>
        <p className="text-gray-300 mt-2">
          Manage your vaccination appointments
        </p>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <SummaryCard label="Total" value={appointments.length} icon={<Calendar />} color="blue" />
        <SummaryCard label="Upcoming" value={upcoming.length} icon={<Clock />} color="green" />
        <SummaryCard label="Completed" value={past.length} icon={<CheckCircle />} color="purple" />
        <SummaryCard label="Cancelled" value={cancelled.length} icon={<XCircle />} color="red" />
      </div>

      {/* QUICK ACTIONS */}
      <div className="mb-10 flex gap-4 flex-wrap">
        <ActionButton onClick={handleBookNew} color="blue" icon={<Calendar />}>
          Book Appointment
        </ActionButton>

        <ActionButton onClick={() => navigate("/vaccines")} color="purple">
          View Vaccines
        </ActionButton>
      </div>

      {/* UPCOMING LIST */}
      <Section title="Upcoming Appointments" icon={<Clock />} count={upcoming.length}>
        {loading ? (
          <Loader />
        ) : upcoming.length === 0 ? (
          <EmptyState onBook={handleBookNew} />
        ) : (
          upcoming.map((a) => (
            <AppointmentCard
              key={a._id}
              appointment={a}
              onCancel={handleCancelAppointment}
            />
          ))
        )}
      </Section>
    </AnimatedPage>
  );
}

/* ================= COMPONENTS ================= */

function SummaryCard({ label, value, icon, color }) {
  const colors = {
    blue: "bg-blue-500/20 border-blue-500/30 text-blue-400",
    green: "bg-green-500/20 border-green-500/30 text-green-400",
    purple: "bg-purple-500/20 border-purple-500/30 text-purple-400",
    red: "bg-red-500/20 border-red-500/30 text-red-400",
  };

  return (
    <div className={`${colors[color]} border rounded-2xl p-6 backdrop-blur-xl`}>
      <div className="flex justify-between items-center">
        <div>
          <p className="text-gray-300 text-sm">{label}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
        </div>
        <div className="text-2xl">{icon}</div>
      </div>
    </div>
  );
}

function ActionButton({ onClick, children, color }) {
  const colors = {
    blue: "bg-blue-600 hover:bg-blue-700",
    purple: "bg-purple-600 hover:bg-purple-700",
  };

  return (
    <button
      onClick={onClick}
      className={`${colors[color]} text-white px-6 py-3 rounded-xl font-medium`}
    >
      {children}
    </button>
  );
}

function Section({ title, icon, count, children }) {
  return (
    <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
      <div className="flex justify-between mb-4 text-white">
        <h2 className="flex items-center gap-2">
          {icon} {title}
        </h2>
        <span className="text-gray-300">{count}</span>
      </div>
      {children}
    </div>
  );
}

function AppointmentCard({ appointment, onCancel }) {
  const date = new Date(appointment.date);

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-3">
      <h3 className="text-white font-semibold">
        {appointment.vaccine?.name || "Vaccination"}
      </h3>

      <div className="flex gap-4 text-gray-300 text-sm mt-2">
        <span className="flex items-center gap-1">
          <Calendar size={14} /> {date.toLocaleDateString()}
        </span>
        <span className="flex items-center gap-1">
          <Clock size={14} /> {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>

      {appointment.status !== "cancelled" && (
        <button
          onClick={() => onCancel(appointment._id)}
          className="mt-3 text-sm text-red-400 hover:text-red-500"
        >
          Cancel Appointment
        </button>
      )}
    </div>
  );
}

function EmptyState({ onBook }) {
  return (
    <div className="text-center py-10 text-gray-300">
      <p>No upcoming appointments</p>
      <button
        onClick={onBook}
        className="mt-4 bg-blue-600 px-4 py-2 rounded-lg text-white"
      >
        Book Now
      </button>
    </div>
  );
}

function Loader() {
  return (
    <div className="text-center py-10">
      <div className="animate-spin h-8 w-8 border-b-2 border-blue-500 rounded-full mx-auto" />
      <p className="text-gray-300 mt-2">Loading...</p>
    </div>
  );
}
