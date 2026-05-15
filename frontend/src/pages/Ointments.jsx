import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  getOintments,
  createOintment,
  deleteOintment,
  updateOintment,
  requestOintment, // ✅ make sure this exists in api.js
} from "../api";
import AnimatedPage from "../components/AnimatedPage";

export default function Ointments() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [ointments, setOintments] = useState([]);
  const [search, setSearch] = useState("");

  // Add modal
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [stock, setStock] = useState(0);

  // View / Edit modal
  const [selected, setSelected] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  async function handleRequest(ointmentId) {
    try {
      await requestOintment(ointmentId);
      toast.success("Request sent! Collect it at the clinic.");
      // Option: reload to show updated stock if your backend handles it
      load(); 
    } catch (err) {
      toast.error(err?.response?.data?.message || "Request failed");
    }
  }

  async function load() {
    try {
      const data = await getOintments();
      setOintments(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load ointments");
    }
  }

  useEffect(() => {
    load();
  }, []);

  // ✅ ADD
  async function add() {
    if (!name.trim()) return toast.error("Name required");
    try {
      await createOintment({
        name: name.trim(),
        stock: Number(stock) || 0,
      });
      toast.success("Ointment added");
      setShowAdd(false);
      setName("");
      setStock(0);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Add failed");
    }
  }

  // ✅ UPDATE (ADMIN)
  async function saveEdit() {
    try {
      await updateOintment(selected._id, {
        name: selected.name,
        stock: Number(selected.stock),
      });
      toast.success("Ointment updated");
      setSelected(null);
      setIsEditing(false);
      load();
    } catch {
      toast.error("Update failed");
    }
  }

  // ✅ DELETE
  async function remove(id) {
    if (!confirm("Delete ointment?")) return;
    try {
      await deleteOintment(id);
      toast.success("Deleted");
      load();
    } catch {
      toast.error("Delete failed");
    }
  }

  const filtered = ointments.filter((o) =>
    o.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AnimatedPage title="Ointments">
      {/* SEARCH + ADD */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <input
          placeholder="Search ointment..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-5 py-3 rounded-xl bg-white/20 text-white
                     placeholder-gray-300 border border-white/30"
        />

        {user.role === "admin" && (
          <button
            onClick={() => setShowAdd(true)}
            className="px-6 py-3 bg-green-600/80 text-white rounded-xl"
          >
            + Add Ointment
          </button>
        )}
      </div>

      {/* GRID */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((item) => {
          const lowStock = item.stock <= 5;

          return (
            <div
              key={item._id}
              className="bg-white/20 backdrop-blur-xl rounded-2xl p-6
                         border border-white/30"
            >
              <h3 className="text-xl font-bold text-white mb-2">
                {item.name}
              </h3>

              <p className="text-gray-300 mb-3">
                Stock:{" "}
                <span
                  className={`font-semibold ${
                    lowStock ? "text-red-400" : "text-cyan-400"
                  }`}
                >
                  {item.stock}
                </span>
              </p>

              <div className="flex gap-3">
                {user.role !== "admin" && (
                  <button
                    onClick={() => handleRequest(item._id)}
                    disabled={item.stock <= 0}
                    className={`px-4 py-2 rounded-xl text-white flex-1 font-bold transition
                      ${item.stock > 0 
                        ? "bg-green-600 hover:bg-green-500 shadow-lg shadow-green-900/20" 
                        : "bg-gray-600 cursor-not-allowed"}`}
                  >
                    {item.stock > 0 ? "🛍️ Request Item" : "Out of Stock"}
                  </button>
                )}
                <button
                  onClick={() => {
                    setSelected(item);
                    setIsEditing(false);
                  }}
                  className="px-4 py-2 bg-blue-600/70 text-white rounded-xl"
                >
                  View Info
                </button>

                {user.role === "admin" && (
                  <>
                    <button
                      onClick={() => {
                        setSelected(item);
                        setIsEditing(true);
                      }}
                      className="px-4 py-2 bg-yellow-500 text-black rounded-xl"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => remove(item._id)}
                      className="px-4 py-2 bg-red-600/70 text-white rounded-xl"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* VIEW / EDIT MODAL */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/30 w-full max-w-md">
            <h2 className="text-2xl font-bold text-white mb-4">
              {isEditing ? "Edit Ointment" : selected.name}
            </h2>

            {isEditing ? (
              <>
                <input
                  value={selected.name}
                  onChange={(e) =>
                    setSelected({ ...selected, name: e.target.value })
                  }
                  className="w-full mb-3 px-4 py-3 rounded-xl bg-white/20 text-white"
                />

                <input
                  type="number"
                  value={selected.stock}
                  onChange={(e) =>
                    setSelected({ ...selected, stock: e.target.value })
                  }
                  className="w-full mb-5 px-4 py-3 rounded-xl bg-white/20 text-white"
                />
              </>
            ) : (
              <>
                <p className="text-gray-300 mb-2">
                  Usage: Apply externally as prescribed.
                </p>
                <p className="text-gray-300 mb-4">
                  Precautions: Avoid eyes & open wounds.
                </p>
                <p className="text-cyan-400">
                  Availability: {selected.stock > 0 ? "In stock" : "Out of stock"}
                </p>
              </>
            )}

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-2 bg-gray-600 text-white rounded-xl"
              >
                Close
              </button>

              {isEditing && (
                <button
                  onClick={saveEdit}
                  className="px-4 py-2 bg-green-600 text-white rounded-xl"
                >
                  Save
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD MODAL */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white/20 backdrop-blur-xl p-6 rounded-2xl border border-white/30 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">
              Add Ointment
            </h2>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ointment name"
              className="w-full mb-3 px-4 py-3 rounded-xl bg-white/20 text-white"
            />

            <input
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="Stock"
              className="w-full mb-5 px-4 py-3 rounded-xl bg-white/20 text-white"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 border border-white/30 text-white rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={add}
                className="px-4 py-2 bg-green-600 text-white rounded-xl"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </AnimatedPage>
  );
}
