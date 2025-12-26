import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import AnimatedPage from "../components/AnimatedPage";

export default function AdminAppointments() {
  const [list, setList] = useState([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const load = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:8000/api/appointments/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setList(data || []);
    } catch {
      toast.error("Failed to load appointments");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = list.filter((a) => {
    const d = new Date(a.date);
    if (from && d < new Date(from)) return false;
    if (to && d > new Date(to)) return false;
    return true;
  });

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Appointment Report", 10, 10);
    let y = 20;
    filtered.forEach((a, i) => {
      doc.text(
        `${i + 1}. ${a.user?.name} | ${a.vaccine?.name} | ${new Date(
          a.date
        ).toLocaleDateString()} ${a.time}`,
        10,
        y
      );
      y += 10;
    });
    doc.save("appointment-report.pdf");
  };

  return (
    <AnimatedPage title="All Appointments">

      {/* FILTER BAR */}
      <div className="flex flex-wrap gap-4 mb-8">
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="px-4 py-3 rounded-xl bg-white/20 text-white"
        />
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="px-4 py-3 rounded-xl bg-white/20 text-white"
        />
        <button
          onClick={downloadPDF}
          className="px-6 py-3 bg-green-600/80 text-white rounded-xl hover:scale-105"
        >
          Download PDF
        </button>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 && (
          <p className="text-gray-300">No appointments found.</p>
        )}

        {filtered.map((a) => (
          <div
            key={a._id}
            className="bg-white/10 backdrop-blur-xl p-5 rounded-2xl border border-white/20"
          >
            <div className="text-white font-bold">{a.user?.name}</div>
            <div className="text-gray-300">{a.vaccine?.name}</div>
            <div className="text-gray-400">
              {new Date(a.date).toLocaleDateString()} at {a.time}
            </div>
          </div>
        ))}
      </div>
    </AnimatedPage>
  );
}
