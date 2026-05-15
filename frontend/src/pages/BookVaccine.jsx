// src/pages/BookVaccine.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  getVaccines,
  getAppointmentsByDate,
  createAppointment
} from "../api";

function formatDateISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function humanDate(date) {
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function generateMonthlyGrid(year, month) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const weeks = [];
  let week = [];
  const leadEmpty = (first.getDay() + 6) % 7;

  for (let i = 0; i < leadEmpty; i++) week.push(null);
  for (let d = 1; d <= last.getDate(); d++) {
    week.push(new Date(year, month, d));
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  while (week.length < 7) week.push(null);
  weeks.push(week);
  return weeks;
}

function generateSlots(start = 9, end = 17) {
  const slots = [];
  for (let hour = start; hour < end; hour++) {
    slots.push(`${String(hour).padStart(2, "0")}:00`);
    slots.push(`${String(hour).padStart(2, "0")}:30`);
  }
  return slots;
}

const defaultSlots = generateSlots();

export default function BookVaccine() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  
  const [viewDate, setViewDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [weeks, setWeeks] = useState(() =>
    generateMonthlyGrid(today.getFullYear(), today.getMonth())
  );
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [vaccines, setVaccines] = useState([]);
  const [selectedVaccineId, setSelectedVaccineId] = useState("");
  const [busySlots, setBusySlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingSlots, setFetchingSlots] = useState(false);
  const [fetchingVaccines, setFetchingVaccines] = useState(false);

  useEffect(() => {
    setWeeks(
      generateMonthlyGrid(viewDate.getFullYear(), viewDate.getMonth())
    );
  }, [viewDate]);

  // LOAD VACCINES
  useEffect(() => {
    (async () => {
      setFetchingVaccines(true);
      try {
        const data = await getVaccines();
        setVaccines(data || []);
        if (data?.length && !selectedVaccineId)
          setSelectedVaccineId(data[0]._id || data[0].id);
      } catch {
        toast.error("Failed to load vaccines");
      } finally {
        setFetchingVaccines(false);
      }
    })();
  }, [selectedVaccineId]);

  // LOAD BUSY SLOTS
  useEffect(() => {
    if (!selectedDate) {
      setBusySlots([]);
      return;
    }

    const iso = formatDateISO(selectedDate);
    setFetchingSlots(true);

    getAppointmentsByDate(iso)
      .then((appts) => {
        const taken = (appts || []).map(a => a.time).filter(Boolean);
        setBusySlots(taken);
      })
      .catch(() => toast.error("Failed to load bookings"))
      .finally(() => setFetchingSlots(false));
  }, [selectedDate]);

  function prevMonth() {
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  function nextMonth() {
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  function handleDateClick(date) {
    if (!date) return;
    
    // Create a date without time component for comparison
    const clickDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    if (clickDate < todayDate) {
      toast.warn("Cannot select past dates");
      return;
    }
    
    setSelectedDate(new Date(date));
    setSelectedTime("");
  }

  async function handleBook(e) {
    e.preventDefault();
    if (!selectedDate || !selectedTime || !selectedVaccineId) {
      toast.warn("Please select date, time and vaccine");
      return;
    }

    const selectedVaccine = vaccines.find(v => (v._id || v.id) === selectedVaccineId);
if (selectedVaccine && selectedVaccine.quantity <= 0) {
    toast.error("This vaccine is currently out of stock.");
    return;
}

    // Check if the selected slot is still available
    if (busySlots.includes(selectedTime)) {
      toast.error("This time slot was just booked by someone else. Please select another slot.");
      return;
    }

    setLoading(true);
    try {
      const bookingDate = new Date(selectedDate);
      await createAppointment({
        vaccine: selectedVaccineId,
        date: formatDateISO(selectedDate),
        time: selectedTime
      });
      toast.success("Appointment created successfully!");
      navigate("/appointments");
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Booking failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen py-14 px-6 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      <div className="max-w-6xl mx-auto">

        <motion.h1
          className="text-4xl font-extrabold mb-8 text-white"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Book Vaccine Appointment
        </motion.h1>

        <div className="grid md:grid-cols-3 gap-10">

          {/* CALENDAR */}
          <div className="md:col-span-2 bg-white/15 backdrop-blur-xl
                          rounded-3xl p-6 border border-white/30">

            <div className="flex justify-between items-center mb-6 text-white">
              <div className="text-xl font-bold">
                {viewDate.toLocaleString(undefined, { month: "long", year: "numeric" })}
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={prevMonth} 
                  className="px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 transition"
                >
                  &larr; Prev
                </button>
                <button 
                  onClick={nextMonth} 
                  className="px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 transition"
                >
                  Next &rarr;
                </button>
              </div>
            </div>

            <table className="w-full table-fixed">
              <thead>
                <tr className="text-sm text-gray-300 font-semibold">
                  <th className="pb-3">Mon</th>
                  <th className="pb-3">Tue</th>
                  <th className="pb-3">Wed</th>
                  <th className="pb-3">Thu</th>
                  <th className="pb-3">Fri</th>
                  <th className="pb-3">Sat</th>
                  <th className="pb-3">Sun</th>
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, i) => (
                  <tr key={i}>
                    {week.map((d, j) => {
                      if (!d) {
                        return <td key={j} className="p-2"></td>;
                      }
                      
                      const dateStr = formatDateISO(d);
                      const todayStr = formatDateISO(today);
                      const isToday = dateStr === todayStr;
                      const isPast = d < today;
                      const isSelected = selectedDate && dateStr === formatDateISO(selectedDate);

                      return (
                        <td key={j} className="p-2">
                          <div
                            onClick={() => handleDateClick(d)}
                            className={`
                              p-3 rounded-xl cursor-pointer text-center font-medium
                              transition-all duration-200
                              ${isPast 
                                ? "opacity-40 cursor-not-allowed bg-gray-700/30" 
                                : isSelected
                                  ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/30"
                                  : "bg-white/10 text-white hover:bg-white/20"
                              }
                              ${isToday && !isSelected ? "ring-2 ring-cyan-400" : ""}
                            `}
                          >
                            {d.getDate()}
                            {isToday && (
                              <div className="text-xs mt-1 font-normal text-cyan-300">
                                Today
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-8 border-t border-white/20 pt-6">
              {!selectedDate ? (
                <div className="text-center py-8">
                  <p className="text-gray-300 text-lg">Select a date to choose time slot</p>
                  <p className="text-gray-400 text-sm mt-2">Click on any available future date</p>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center mb-6">
                    <div className="text-white">
                      <div className="text-xl font-bold">{humanDate(selectedDate)}</div>
                      {!fetchingSlots && (
                        <div className="text-sm text-gray-300 mt-1">
                          {defaultSlots.length - busySlots.length} of {defaultSlots.length} slots available
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => setSelectedDate(null)}
                      className="px-3 py-1 text-sm bg-white/10 hover:bg-white/20 rounded-lg text-white"
                    >
                      Clear selection
                    </button>
                  </div>

                  {/* Slot Legend */}
                  <div className="mb-4 p-3 bg-white/10 rounded-xl">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                        <span className="text-gray-300">Selected</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-white/20 rounded-full"></div>
                        <span className="text-gray-300">Available</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-red-500/50 rounded-full"></div>
                        <span className="text-gray-300">Booked</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-gray-700/30 rounded-full"></div>
                        <span className="text-gray-300">Past/Unavailable</span>
                      </div>
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div className="mb-2 text-white font-medium">Available Time Slots:</div>
                  <div className="flex flex-wrap gap-3">
                    {fetchingSlots ? (
                      <div className="w-full text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cyan-500"></div>
                        <p className="text-gray-300 mt-2">Loading available slots...</p>
                      </div>
                    ) : busySlots.length === defaultSlots.length ? (
                      <div className="w-full text-center py-8 bg-red-500/10 rounded-xl">
                        <p className="text-red-300 font-medium">No slots available for this date</p>
                        <p className="text-gray-400 text-sm mt-1">Please select another date</p>
                      </div>
                    ) : (
                      defaultSlots.map(slot => {
                        const isBooked = busySlots.includes(slot);
                        const isSelected = selectedTime === slot;

                        return (
                          <button
                            key={slot}
                            disabled={isBooked}
                            onClick={() => {
                              if (isBooked) {
                                toast.warn(`Time slot ${slot} is already booked`);
                              } else {
                                setSelectedTime(slot);
                              }
                            }}
                            className={`
                              relative px-4 py-3 rounded-xl text-sm font-medium 
                              transition-all duration-200 min-w-[85px]
                              ${isBooked 
                                ? "bg-red-500/30 text-red-300 cursor-not-allowed" 
                                : isSelected
                                  ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/30"
                                  : "bg-white/15 text-white hover:bg-white/25 hover:scale-105"
                              }
                            `}
                          >
                            {slot}
                            {isBooked && (
                              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                                Booked
                              </span>
                            )}
                            {isSelected && (
                              <span className="absolute -top-1 -right-1 bg-cyan-500 text-white text-xs px-2 py-0.5 rounded-full">
                                ✓
                              </span>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* BOOKING FORM */}
          <motion.div
            className="bg-white/15 backdrop-blur-xl rounded-3xl p-6
                       border border-white/30 flex flex-col gap-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-2">Appointment Details</h2>
            
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Select Vaccine
              </label>
              <select
                className="w-full bg-white/20 text-white p-3 rounded-lg 
                         border border-white/30 focus:outline-none focus:ring-2 
                         focus:ring-cyan-500 focus:border-transparent"
                value={selectedVaccineId}
                onChange={(e) => setSelectedVaccineId(e.target.value)}
                disabled={fetchingVaccines || vaccines.length === 0}
              >
                {fetchingVaccines ? (
                  <option>Loading vaccines...</option>
                ) : vaccines.length === 0 ? (
                  <option>No vaccines available</option>
                ) : (
                  vaccines.map(v => (
                    <option key={v._id || v.id} value={v._id || v.id}>
                      {v.name} - {v.quantity ?? 0} doses left
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Selected Date
              </label>
              <input 
                className="w-full bg-white/20 text-white p-3 rounded-lg 
                         border border-white/30 focus:outline-none"
                value={selectedDate ? humanDate(selectedDate) : "No date selected"} 
                readOnly 
              />
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Selected Time
              </label>
              <input 
                className="w-full bg-white/20 text-white p-3 rounded-lg 
                         border border-white/30 focus:outline-none"
                value={selectedTime || "No time selected"} 
                readOnly 
              />
            </div>

            <div className="mt-4 p-4 bg-white/10 rounded-xl">
              <h3 className="text-white font-medium mb-2">Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-300">
                  <span>Vaccine:</span>
                  <span className="font-medium">
                    {vaccines.find(v => (v._id || v.id) === selectedVaccineId)?.name || "Not selected"}
                  </span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Date:</span>
                  <span className="font-medium">{selectedDate ? humanDate(selectedDate) : "-"}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Time:</span>
                  <span className="font-medium">{selectedTime || "-"}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleBook}
              disabled={loading || !selectedDate || !selectedTime || !selectedVaccineId}
              className={`
                mt-2 px-6 py-4 rounded-xl font-bold text-lg
                transition-all duration-300
                ${loading || !selectedDate || !selectedTime || !selectedVaccineId
                  ? "bg-gray-600 cursor-not-allowed text-gray-400"
                  : "bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl"
                }
              `}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></span>
                  Processing...
                </span>
              ) : (
                "Confirm Booking"
              )}
            </button>

            <p className="text-gray-400 text-sm text-center mt-4">
              You will receive a confirmation email after booking
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}