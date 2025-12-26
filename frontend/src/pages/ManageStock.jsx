// src/pages/ManageStock.jsx
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getAdminStock, updateStock, createVaccine } from "../api";
import AnimatedPage from "../components/AnimatedPage";

export default function ManageStock() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newQty, setNewQty] = useState(0);
  const [newExpiry, setNewExpiry] = useState("");

  const load = async () => {
    try {
      const data = await getAdminStock();
      setList(data || []);
    } catch {
      toast.error("Failed to load stock");
    }
  };

  useEffect(() => { load(); }, []);

  const save = async (id) => {
    const qty = Number(editValue);
    if (isNaN(qty) || qty < 0) return toast.error("Invalid quantity");
    try {
      await updateStock(id, { quantity: qty });
      toast.success("Stock updated");
      setEditingId(null);
      setEditValue("");
      load();
    } catch {
      toast.error("Failed to update stock");
    }
  };

  const incDec = (v, delta) => {
    const next = Math.max(0, Number(v.quantity ?? 0) + delta);
    setList(prev => prev.map(p => p._id === v._id ? { ...p, quantity: next } : p));
    updateStock(v._id, { quantity: next }).catch(() => {
      toast.error("Update failed");
      load();
    });
  };

  const submitNew = async () => {
    if (!newName.trim()) return toast.error("Name required");
    try {
      await createVaccine({
        name: newName.trim(),
        quantity: Number(newQty) || 0,
        expiry: newExpiry || undefined
      });
      toast.success("Vaccine added");
      setShowAdd(false);
      setNewName(""); setNewQty(0); setNewExpiry("");
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add vaccine");
    }
  };

  const filtered = list.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AnimatedPage title="Stock Management">

      {/* TOP BAR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <input
          placeholder="Search vaccine..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-5 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 border border-white/30 focus:border-cyan-400"
        />

        <button
          onClick={() => setShowAdd(true)}
          className="px-6 py-3 bg-green-600/80 text-white rounded-xl hover:scale-105"
        >
          + Add Vaccine
        </button>
      </div>

      {/* LIST */}
      <div className="space-y-5">
        {filtered.map(v => (
          <div
            key={v._id}
            className="bg-white/20 backdrop-blur-xl rounded-2xl p-6
                       border border-white/30 flex justify-between items-center"
          >
            <div>
              <div className="text-xl font-bold text-white">{v.name}</div>
              <div className="text-gray-300 mt-1">
                Stock: <span className="text-cyan-400 font-semibold">{v.quantity}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button onClick={() => incDec(v, -10)} className="px-3 py-2 bg-red-600/70 text-white rounded-xl">−10</button>
              <button onClick={() => incDec(v, -1)} className="px-3 py-2 bg-red-500/70 text-white rounded-xl">−1</button>
              <button onClick={() => incDec(v, +1)} className="px-3 py-2 bg-green-500/70 text-white rounded-xl">+1</button>
              <button onClick={() => incDec(v, +10)} className="px-3 py-2 bg-green-600/70 text-white rounded-xl">+10</button>

              {editingId === v._id ? (
                <>
                  <input
                    type="number"
                    min="0"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-28 px-3 py-2 rounded-xl bg-white/20 text-white border border-white/30"
                  />
                  <button onClick={() => save(v._id)} className="px-4 py-2 bg-cyan-600 rounded-xl text-white">Save</button>
                  <button onClick={() => setEditingId(null)} className="px-3 py-2 border border-white/30 rounded-xl text-white">Cancel</button>
                </>
              ) : (
                <button onClick={() => { setEditingId(v._id); setEditValue(String(v.quantity)); }}
                        className="px-4 py-2 bg-blue-600/80 text-white rounded-xl">
                  Edit
                </button>
              )}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <p className="text-gray-300 text-center py-8">No vaccines found.</p>
        )}
      </div>

      {/* ADD MODAL */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white/20 backdrop-blur-xl p-6 rounded-2xl border border-white/30 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">Add Vaccine</h2>

            <input value={newName} onChange={e => setNewName(e.target.value)}
              placeholder="Vaccine name"
              className="w-full mb-3 px-4 py-3 rounded-xl bg-white/20 text-white border border-white/30" />

            <input type="number" min="0" value={newQty} onChange={e => setNewQty(e.target.value)}
              placeholder="Quantity"
              className="w-full mb-3 px-4 py-3 rounded-xl bg-white/20 text-white border border-white/30" />

            <input type="date" value={newExpiry} onChange={e => setNewExpiry(e.target.value)}
              className="w-full mb-5 px-4 py-3 rounded-xl bg-white/20 text-white border border-white/30" />

            <div className="flex justify-end gap-3">
              <button onClick={() => setShowAdd(false)} className="px-4 py-2 border border-white/30 rounded-xl text-white">
                Cancel
              </button>
              <button onClick={submitNew} className="px-4 py-2 bg-green-600 rounded-xl text-white">
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </AnimatedPage>
  );
}
