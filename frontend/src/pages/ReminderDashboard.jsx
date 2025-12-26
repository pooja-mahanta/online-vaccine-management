import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API, { getUpcomingReminders } from "../api";
import AnimatedPage from "../components/AnimatedPage";

export default function ReminderDashboard() {
  const [list, setList] = useState([]);
  const [mode, setMode] = useState("7days");

  const load = async () => {
    try {
      let data;
      if (mode === "all") {
        data = await getUpcomingReminders({ all: true });
      } else {
        const days = Number(mode.replace("days", "")) || 7;
        data = await getUpcomingReminders({ days });
      }
      setList(data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load upcoming reminders");
    }
  };

  const sendReminder = async (id) => {
    try {
      const res = await API.post("/appointments/reminders/send", {
        appointmentId: id,
      });
      toast.success(res?.message || "Reminder Sent");
    } catch (err) {
      toast.error("Failed to send reminder");
    }
  };

  useEffect(() => {
    load();
  }, [mode]);

  return (
    <AnimatedPage title="Email Reminder Dashboard">

      {/* FILTER BUTTONS */}
      <div className="flex flex-wrap gap-3 mb-10">
        {[
          { key: "1days", label: "Tomorrow" },
          { key: "7days", label: "Next 7 days" },
          { key: "30days", label: "30 days" },
          { key: "all", label: "All future" },
        ].map((b) => (
          <button
            key={b.key}
            onClick={() => setMode(b.key)}
            className={`px-4 py-2 rounded-xl border transition-all
              ${
                mode === b.key
                  ? "bg-cyan-600 text-white border-cyan-400"
                  : "bg-white/10 text-gray-200 border-white/20 hover:bg-white/20"
              }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {list.length === 0 && (
        <p className="text-gray-300">No upcoming appointments found.</p>
      )}

      <div className="space-y-6">
        {list.map((a) => (
          <div
            key={a._id}
            className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20
                       flex justify-between items-center hover:border-cyan-400/40 transition"
          >
            <div>
              <div className="text-white font-bold">
                {a.user?.name || "User"}
              </div>
              <div className="text-gray-300">{a.vaccine?.name}</div>
              <div className="text-gray-400">
                {new Date(a.date).toLocaleDateString()} at {a.time}
              </div>
            </div>

            <button
              onClick={() => sendReminder(a._id)}
              className="px-5 py-2 bg-blue-600/80 text-white rounded-xl hover:scale-105"
            >
              Send Reminder
            </button>
          </div>
        ))}
      </div>

    </AnimatedPage>
  );
}
