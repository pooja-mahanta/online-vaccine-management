import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import AnimatedPage from "../components/AnimatedPage";

export default function AdminAppointments() {
  // ✅ 1. Always initialize as an empty array
  const [list, setList] = useState([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:8000/api/appointments/all", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      // ✅ 2. CRITICAL: Check if data is an array before setting state
      // If server returns {message: "Unauthorized"}, data is NOT an array.
      if (Array.isArray(data)) {
        setList(data);
      } else {
        console.error("Backend did not return an array:", data);
        setList([]); 
        if (res.status === 401) toast.error("Session expired. Please login again.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load appointments");
      setList([]); // ✅ 3. Ensure list stays an array on total failure
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ✅ 4. Safety check for filter (prevents "list.filter is not a function")
  const filtered = Array.isArray(list) ? list.filter((a) => {
    if (!a.date) return false;
    const d = new Date(a.date);
    if (from && d < new Date(from)) return false;
    if (to && d > new Date(to)) return false;
    return true;
  }) : [];

  const downloadPDF = () => {
    if (filtered.length === 0) return toast.info("Nothing to download");
    
    const doc = new jsPDF();
    doc.text("Appointment Report", 10, 10);
    let y = 20;
    filtered.forEach((a, i) => {
      // Add safety check for nested objects
      const userName = a.user?.name || "Unknown User";
      const vaccineName = a.vaccine?.name || "N/A";
      const dateStr = a.date ? new Date(a.date).toLocaleDateString() : "N/A";
      
      doc.text(
        `${i + 1}. ${userName} | ${vaccineName} | ${dateStr} ${a.time || ""}`,
        10,
        y
      );
      y += 10;
      // Handle PDF page overflow
      if (y > 280) { doc.addPage(); y = 20; }
    });
    doc.save("appointment-report.pdf");
  };

  return (
    <AnimatedPage title="All Appointments">
      {/* FILTER BAR */}
      <div className="flex flex-wrap gap-4 mb-8">
        <div className="flex flex-col">
          <label className="text-gray-400 text-xs mb-1 ml-1">From</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="px-4 py-3 rounded-xl bg-white/20 text-white border border-white/10"
          />
        </div>
        <div className="flex flex-col">
          <label className="text-gray-400 text-xs mb-1 ml-1">To</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="px-4 py-3 rounded-xl bg-white/20 text-white border border-white/10"
          />
        </div>
        <button
          onClick={downloadPDF}
          disabled={filtered.length === 0}
          className="self-end px-6 py-3 bg-green-600/80 text-white rounded-xl hover:scale-105 transition disabled:opacity-50 disabled:hover:scale-100"
        >
          Download PDF
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <p className="text-cyan-400 animate-pulse">Loading appointments...</p>
        ) : filtered.length === 0 ? (
          <p className="text-gray-300">No appointments found.</p>
        ) : (
          filtered.map((a) => (
            <div
              key={a._id}
              className="bg-white/10 backdrop-blur-xl p-5 rounded-2xl border border-white/20 hover:border-cyan-500/50 transition"
            >
              <div className="text-white font-bold">{a.user?.name || "User Not Found"}</div>
              <div className="text-gray-300">{a.vaccine?.name || "Vaccine Details Missing"}</div>
              <div className="text-gray-400">
                {a.date ? new Date(a.date).toLocaleDateString() : "No Date"} at {a.time}
              </div>
            </div>
          ))
        )}
      </div>
    </AnimatedPage>
  );
}