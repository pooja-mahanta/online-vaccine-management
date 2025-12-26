import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";

import Vaccines from "./pages/Vaccines";
import Ointments from "./pages/Ointments";
import Dashboard from "./pages/Dashboard";
import BookVaccine from "./pages/BookVaccine";
import MyAppointments from "./pages/MyAppointments";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import AdminAppointments from "./pages/AdminAppointments";
import ManageStock from "./pages/ManageStock";
import OtpLogin from "./pages/OtpLogin";
import ReminderDashboard from "./pages/ReminderDashboard";
import EmailReminders from "./pages/EmailReminders";
import PatientDashboard from "./pages/PatientDashboard";

export default function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // ✅ SYNC AUTH ON LOAD
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = JSON.parse(localStorage.getItem("user") || "null");

    setToken(savedToken);
    setUser(savedUser);
  }, []);

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setUser(null);
    navigate("/login");
  };

  const isAdmin = user?.role === "admin";

  return (
    <>
      {/* ================= NAVBAR ================= */}
      <header
        className="fixed top-0 w-full z-50
                   bg-gradient-to-r from-gray-900 via-black to-gray-900
                   backdrop-blur-xl border-b border-white/10
                   shadow-xl"
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="text-xl font-bold text-white">
            Vax & Ointment
          </Link>

          <nav className="flex items-center gap-6 text-sm font-medium text-gray-300">
            <Link to="/vaccines" className="hover:text-cyan-400 transition">
              Vaccines
            </Link>

            <Link to="/ointments" className="hover:text-cyan-400 transition">
              Ointments
            </Link>

            {/* USER LINKS */}
            {token && !isAdmin && (
              <>
                <Link to="/book" className="hover:text-cyan-400">
                  Book
                </Link>
                <Link to="/appointments" className="hover:text-cyan-400">
                  My Appointments
                </Link>
              </>
            )}

            {/* ADMIN LINKS */}
            {token && isAdmin && (
              <>
                <Link to="/dashboard" className="hover:text-purple-400">
                  Dashboard
                </Link>
                <Link to="/all-appointments" className="hover:text-purple-400">
                  Appointments
                </Link>
                <Link to="/manage-stock" className="hover:text-purple-400">
                  Stock
                </Link>
                <Link to="/reminders" className="hover:text-purple-400">
                  Reminders
                </Link>
              </>
            )}

            {!token ? (
              <>
                <Link to="/login" className="hover:text-cyan-400">
                  Login
                </Link>
                <Link to="/register" className="hover:text-cyan-400">
                  Register
                </Link>
              </>
            ) : (
              <button
                onClick={logout}
                className="text-red-400 hover:text-red-500 transition"
              >
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* ================= PAGE CONTENT ================= */}
      {/* Navbar height offset */}
      <main className="pt-20">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/vaccines" element={<Vaccines />} />
          <Route path="/ointments" element={<Ointments />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/book" element={<BookVaccine />} />
          <Route path="/appointments" element={<MyAppointments />} />
          <Route
            path="/login"
            element={<Login setToken={setToken} setUser={setUser} />}
          />
          <Route path="/register" element={<Register />} />
          <Route path="/all-appointments" element={<AdminAppointments />} />
          <Route path="/manage-stock" element={<ManageStock />} />
          <Route path="/otp-login" element={<OtpLogin />} />
          <Route path="/reminders" element={<ReminderDashboard />} />
          <Route path="/email-reminders" element={<EmailReminders />} />
          <Route path="/patient-dashboard" element={<PatientDashboard />} />
        </Routes>
      </main>
    </>
  );
}
