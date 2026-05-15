import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API, { getUpcomingReminders, sendEmailReminder } from "../api";
import AnimatedPage from "../components/AnimatedPage";

export default function ReminderDashboard() {
  const [list, setList] = useState([]);
  const [mode, setMode] = useState("all");
  const [loading, setLoading] = useState(false);
  const [sendingId, setSendingId] = useState(null);

  const load = async () => {
  try {
    setLoading(true);
    // 🕵️ DIRECT CALL TEST
    const res = await API.get("/appointments/reminders/upcoming");
    console.log("📡 DIRECT API RESPONSE:", res.data);
    setList(res.data || []);
  } catch (err) {
    console.error("FRONTEND ATTEMPT FAILED:", err);
  } finally {
    setLoading(false);
  }
};

  const sendReminder = async (id) => {
    try {
      setSendingId(id);
      const res = await sendEmailReminder(id);
      toast.success(res?.message || "Reminder Sent successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send reminder");
    } finally {
      setSendingId(null);
    }
  };

  useEffect(() => {
    load();
  }, [mode]);

  return (
    <AnimatedPage title="Email Reminder Dashboard">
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
              ${mode === b.key
                  ? "bg-cyan-600 text-white border-cyan-400"
                  : "bg-white/10 text-gray-200 border-white/20 hover:bg-white/20"
              }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500 mb-4"></div>
          <p className="text-cyan-400">Loading appointments...</p>
        </div>
      ) : list.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-300">No appointments found.</p>
          <p className="text-xs text-gray-500 mt-2">Mode: {mode}</p>
        </div>
      ) : (
        /* ✅ Grouped the "Showing Records" and "List" into one fragment */
        <>
          <div className="text-cyan-400 mb-4 font-medium px-2">
            Showing {list.length} upcoming appointments
          </div>
          
          <div className="space-y-6">
            {list.map((a) => (
              <div
                key={a._id}
                className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20
                           flex justify-between items-center hover:border-cyan-400/40 transition shadow-xl"
              >
                <div>
                  <div className="text-white font-bold text-xl mb-1">
                    {a.user?.name || "Patient Name Missing"}
                  </div>
                  <div className="text-cyan-400 font-medium mb-2">💉 {a.vaccine?.name}</div>
                  <div className="text-gray-400 text-sm flex items-center gap-4">
                    {/* ✅ Using toDateString to avoid timezone shifting issues */}
                    <span>📅 {new Date(a.date).toDateString()}</span>
                    <span>🕒 {a.time}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-2 font-mono">
                    {a.user?.email || "No email available"}
                  </div>
                </div>

                <button
                  onClick={() => sendReminder(a._id)}
                  disabled={sendingId === a._id}
                  className={`px-6 py-2 rounded-xl transition-all active:scale-95 font-semibold text-white
                      ${sendingId === a._id 
                          ? "bg-gray-600 cursor-not-allowed" 
                          : "bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 shadow-lg shadow-blue-900/20"
                      }`}
                >
                  {sendingId === a._id ? "Sending..." : "Send Reminder"}
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </AnimatedPage>
  );
}