import React, { useEffect, useState } from "react";
import { fetchMyAppointments } from "../api";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import AnimatedPage from "../components/AnimatedPage";

export default function MyAppointments() {

  // 🚨 BLOCK ADMIN
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.role === "admin") {
      toast.error("Admins cannot access User Appointments");
      window.location.href = "/dashboard";
    }
  }, []);

  const [list, setList] = useState([]);
  const [filter, setFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [currentId, setCurrentId] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const load = async () => {
    try {
      const res = await fetchMyAppointments();
      setList(res || []);
    } catch {
      toast.error("Could not load appointments");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = list.filter((a) => {
    const apptDate = new Date(a.date);
    const now = new Date();
    if (filter === "past") return apptDate < now;
    if (filter === "upcoming") return apptDate >= now;
    return true;
  });

  const authFetch = async (url, method = "PUT", body = null) => {
    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:8000/api${url}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw await res.json();
    return res.json();
  };

  const submitReschedule = async () => {
    if (!newDate || !newTime) return toast.error("Select date & time");
    try {
      await authFetch(`/appointments/reschedule/${currentId}`, "PUT", {
        date: newDate,
        time: newTime,
      });
      toast.success("Appointment Rescheduled");
      setModalOpen(false);
      load();
    } catch {
      toast.error("Reschedule failed");
    }
  };

  const cancel = async (id) => {
    if (!confirm("Cancel appointment?")) return;
    try {
      await authFetch(`/appointments/cancel/${id}`, "PUT");
      toast.success("Canceled");
      load();
    } catch {
      toast.error("Cancel failed");
    }
  };

  return (
    <AnimatedPage title="My Appointments">

      {/* FILTER */}
      <div className="flex justify-end mb-8">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-3 rounded-xl bg-white/20 text-white border border-white/20 focus:border-cyan-400"
        >
          <option value="all">All</option>
          <option value="past">Past</option>
          <option value="upcoming">Upcoming</option>
        </select>
      </div>

      {/* LIST */}
      <div className="space-y-6">
        {filtered.length === 0 && (
          <p className="text-gray-300">No appointments found.</p>
        )}

        {filtered.map((a) => (
          <div
            key={a._id}
            className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20
                       hover:border-cyan-400/40 transition flex justify-between items-center"
          >
            <div>
              <h3 className="text-xl font-bold text-white">
                {a.vaccine?.name || "Vaccine"}
              </h3>
              <p className="text-gray-300">
                {new Date(a.date).toLocaleDateString()} at {a.time}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setCurrentId(a._id);
                  setModalOpen(true);
                }}
                className="px-4 py-2 bg-yellow-500/80 text-white rounded-xl hover:scale-105"
              >
                Reschedule
              </button>
              <button
                onClick={() => cancel(a._id)}
                className="px-4 py-2 bg-red-600/80 text-white rounded-xl hover:scale-105"
              >
                Cancel
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {modalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="bg-white/10 backdrop-blur-xl p-8 rounded-2xl border border-white/20 w-96"
          >
            <h2 className="text-xl font-bold text-white mb-4">
              Reschedule Appointment
            </h2>

            <input
              type="date"
              className="w-full mb-3 px-4 py-3 rounded-xl bg-white/20 text-white"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
            />
            <input
              type="time"
              className="w-full mb-4 px-4 py-3 rounded-xl bg-white/20 text-white"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 border border-white/30 text-white rounded-xl"
              >
                Close
              </button>
              <button
                onClick={submitReschedule}
                className="px-4 py-2 bg-cyan-600 text-white rounded-xl"
              >
                Update
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatedPage>
  );
}
