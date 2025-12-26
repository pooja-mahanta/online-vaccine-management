// src/pages/Vaccines.jsx
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getVaccines } from "../api";
import AnimatedPage from "../components/AnimatedPage";

export default function Vaccines() {
  const [vaccines, setVaccines] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getVaccines();
      setVaccines(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load vaccines", err);
      toast.error("Failed to load vaccines");
      setVaccines([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = vaccines.filter((v) =>
    v.name?.toLowerCase().includes(q.toLowerCase())
  );

  function prettyDate(d) {
    if (!d) return "—";
    try {
      const dt = new Date(d);
      if (isNaN(dt.getTime())) return d;
      return dt.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return d;
    }
  }

  return (
    <AnimatedPage title="Vaccine Availability">

      {/* SEARCH BAR */}
      <div className="mb-10">
        <input
          type="search"
          placeholder="Search vaccine..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full md:w-1/3 px-5 py-4 rounded-xl
                     bg-white/20 backdrop-blur-lg
                     text-white placeholder-gray-300
                     border border-white/20
                     focus:outline-none focus:border-cyan-400"
        />
      </div>

      {/* STATES */}
      {loading && vaccines.length === 0 ? (
        <div className="text-gray-300">Loading vaccines…</div>
      ) : filtered.length === 0 ? (
        <div className="text-gray-300">No vaccines match your search.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((v) => (
            <div
              key={v._id || v.id || v.name}
              className="group relative
                         bg-white/10 backdrop-blur-xl
                         rounded-2xl p-6
                         border border-white/20
                         hover:border-cyan-400/40
                         hover:-translate-y-2
                         transition-all duration-300
                         shadow-xl"
            >
              {/* Glow on hover */}
              <div className="absolute inset-0 rounded-2xl opacity-0
                              group-hover:opacity-20 transition
                              bg-gradient-to-br from-cyan-400/30 to-blue-500/30 blur-xl" />

              <div className="relative z-10">
                <h2 className="text-xl font-bold text-white mb-4">
                  {v.name}
                </h2>

                <div className="space-y-2 text-gray-300 text-sm">
                  <div>
                    Qty:{" "}
                    <span className="text-cyan-400 font-semibold">
                      {v.quantity ?? v.qty ?? v.stock ?? 0}
                    </span>
                  </div>
                  <div>
                    Expiry:{" "}
                    <span className="text-gray-200">
                      {prettyDate(v.expiry ?? v.expiresAt ?? v.expiryDate)}
                    </span>
                  </div>
                  {v.note && (
                    <div className="text-gray-400 mt-2">{v.note}</div>
                  )}
                </div>

                {/* STOCK BAR */}
                <div className="mt-6 h-2 w-full bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-blue-500"
                    style={{
                      width: `${Math.min(
                        (v.quantity ?? v.qty ?? v.stock ?? 0),
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AnimatedPage>
  );
}
