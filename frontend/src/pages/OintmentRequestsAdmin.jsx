import { useEffect, useState } from "react";
import { getOintmentRequests, updateRequestStatus } from "../api";
import { toast } from "react-toastify";
import AnimatedPage from "../components/AnimatedPage";

export default function OintmentRequestsAdmin() {
  const [requests, setRequests] = useState([]);

  async function loadRequests() {
  try {
    const data = await getOintmentRequests();
    
    // ✅ FIX: Check if data is actually an array before setting it
    if (Array.isArray(data)) {
      setRequests(data);
    } else if (data && typeof data === 'object' && data.data) {
      // Sometimes axios returns the array inside data.data
      setRequests(Array.isArray(data.data) ? data.data : []);
    } else {
      setRequests([]); // Fallback to empty array
    }
  } catch (err) {
    console.error("Fetch error:", err);
    setRequests([]); // Fallback to empty array on error
    toast.error("Failed to load requests");
  }
}

  useEffect(() => {
    loadRequests();
  }, []);

  async function handleStatus(id, newStatus) {
    try {
      await updateRequestStatus(id, newStatus);
      toast.success(`Request marked as ${newStatus}`);
      loadRequests(); // Refresh list
    } catch (err) {
      toast.error("Update failed");
    }
  }

  return (
    <AnimatedPage title="Patient Ointment Requests">
      <div className="overflow-x-auto bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6 shadow-2xl">
        <table className="w-full text-left text-white border-collapse">
          <thead>
            <tr className="border-b border-white/20 text-cyan-400 uppercase text-sm tracking-wider">
              <th className="py-4 px-4">Patient</th>
              <th className="py-4 px-4">Ointment</th>
              <th className="py-4 px-4">Date</th>
              <th className="py-4 px-4">Status</th>
              <th className="py-4 px-4 text-right">Actions</th>
            </tr>
          </thead>
          {/* Replace the content inside your <tbody> with this: */}
<tbody>
  {Array.isArray(requests) && requests.length > 0 ? (
    requests.map((req) => (
      <tr key={req._id} className="border-b border-white/5 hover:bg-white/5 transition">
        <td className="py-4 px-4 font-medium">{req.user?.name || "Unknown User"}</td>
        <td className="py-4 px-4 text-gray-300">{req.ointment?.name || "Deleted Ointment"}</td>
        <td className="py-4 px-4 text-gray-400 text-sm">
          {new Date(req.requestDate).toLocaleDateString()}
        </td>
        <td className="py-4 px-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
            req.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 
            req.status === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
          }`}>
            {req.status}
          </span>
        </td>
        <td className="py-4 px-4 text-right flex justify-end gap-2">
          {req.status === 'pending' && (
            <>
              <button 
                onClick={() => handleStatus(req._id, "completed")}
                className="px-3 py-1 bg-green-600 hover:bg-green-500 rounded-lg text-xs transition"
              >
                Complete
              </button>
              <button 
                onClick={() => handleStatus(req._id, "cancelled")}
                className="px-3 py-1 bg-red-600/50 hover:bg-red-600 rounded-lg text-xs transition"
              >
                Cancel
              </button>
            </>
          )}
        </td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="5" className="py-20 text-center text-gray-400">
        <div className="flex flex-col items-center gap-2">
          <span className="text-3xl">📭</span>
          <p>No ointment requests found.</p>
        </div>
      </td>
    </tr>
  )}
</tbody>
        </table>
        {requests.length === 0 && (
          <p className="text-center text-gray-400 mt-8">No ointment requests found.</p>
        )}
      </div>
    </AnimatedPage>
  );
}