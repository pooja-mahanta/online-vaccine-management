// import React, { useEffect, useState } from "react";
// import { toast } from "react-toastify";
// import API from "../api"; // ✅ Use your API utility for consistency

// export default function Reminders() {
//   const [list, setList] = useState([]);
//   const [loading, setLoading] = useState(false);

//   // 1. Fetch all upcoming appointments so new bookings show up
//   const loadReminders = async () => {
//     try {
//       const res = await API.get("/all-appointments"); // ✅ Adjust endpoint to fetch all if needed
//       // Filter for scheduled/confirmed appointments only
//       const upcoming = res.data.filter(a => a.status !== "cancelled");
//       setList(upcoming || []);
//     } catch (err) {
//       toast.error("Failed to load upcoming reminders");
//     }
//   };

//   // 2. Logic to trigger the "Send Reminder" email
//   const sendReminder = async (appointmentId) => {
//     setLoading(true);
//     try {
//       // ✅ Matches your backend mapping: /api/appointments/reminders/send
//       const res = await API.post("/appointments/reminders/send", { appointmentId });
//       toast.success(res.data.message);
//     } catch (err) {
//       toast.error(err.response?.data?.message || "Failed to send email");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadReminders();
//   }, []);

//   return (
//     <div className="p-8 max-w-4xl mx-auto text-white">
//       <h1 className="text-3xl font-bold mb-6">Appointment Reminders</h1>

//       {list.length === 0 ? (
//         <p className="text-gray-400">No upcoming appointments found.</p>
//       ) : (
//         <div className="grid gap-4">
//           {list.map((a) => (
//             <div key={a._id} className="p-5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex justify-between items-center shadow-lg">
//               <div>
//                 <div className="text-xl font-bold text-cyan-400">{a.user?.name}</div>
//                 <div className="text-gray-300">💉 {a.vaccine?.name}</div>
//                 <div className="text-sm text-gray-400">
//                   📅 {new Date(a.date).toLocaleDateString()} at 🕒 {a.time}
//                 </div>
//               </div>
              
//               <button
//                 onClick={() => sendReminder(a._id)}
//                 disabled={loading}
//                 className="px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 rounded-xl font-semibold transition transform hover:scale-105 disabled:opacity-50"
//               >
//                 {loading ? "Sending..." : "Send Reminder"}
//               </button>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }