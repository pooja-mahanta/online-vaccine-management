import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate, Navigate } from "react-router-dom";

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
import ReminderDashboard from "./pages/ReminderDashboard";
// import EmailReminders from "./pages/EmailReminders";
import PatientDashboard from "./pages/PatientDashboard";
import TermsAndConditions from "./pages/TermsAndConditions";
import OintmentRequestsAdmin from "./pages/OintmentRequestsAdmin";

export default function App() {
  // ✅ FIX: Initialize directly from localStorage so state isn't null on first render
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  
  const navigate = useNavigate();

  // Keep this to sync if needed, but the initialization above fixes the refresh bug
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = JSON.parse(localStorage.getItem("user") || "null");
    if (savedToken) setToken(savedToken);
    if (savedUser) setUser(savedUser);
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
                <Link to="/patient-dashboard" className="hover:text-cyan-400">
                  My Dashboard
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
                <Link to="/admin/ointment-requests" className="hover:text-yellow-400">
                Ointment Requests
              </Link>
                <Link to="/manage-stock" className="hover:text-purple-400">
                  Stock
                </Link>
                <Link to="/reminders" className="hover:text-purple-400">
                  Reminders
                </Link>
                {/* <Link to="/email-reminders" className="hover:text-purple-400">
                  Email Tools
                </Link> */}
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
              <div className="flex items-center gap-4">
                <span className="text-sm text-cyan-300">
                  Hi, {user?.name?.split(" ")[0] || "User"}
                </span>
                <button
                  onClick={logout}
                  className="text-red-400 hover:text-red-500 transition px-3 py-1 rounded border border-red-400/30 hover:bg-red-400/10"
                >
                  Logout
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* ================= PAGE CONTENT ================= */}
      <main className="pt-20 min-h-screen bg-gradient-to-br from-gray-900 to-black">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/vaccines" element={<Vaccines />} />
          <Route path="/ointments" element={<Ointments />} />
          <Route path="/login" element={<Login setToken={setToken} setUser={setUser} />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes - User Only */}
          <Route 
            path="/book" 
            element={token && !isAdmin ? <BookVaccine /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/appointments" 
            element={token && !isAdmin ? <MyAppointments /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/patient-dashboard" 
            element={token && !isAdmin ? <PatientDashboard /> : <Navigate to="/login" />} 
          />
          
          {/* Protected Routes - Admin Only */}
          <Route 
            path="/dashboard" 
            element={token && isAdmin ? <Dashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/all-appointments" 
            element={token && isAdmin ? <AdminAppointments /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/manage-stock" 
            element={token && isAdmin ? <ManageStock /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/reminders" 
            element={token && isAdmin ? <ReminderDashboard /> : <Navigate to="/login" />} 
          />
          {/* <Route 
            path="/email-reminders" 
            element={token && isAdmin ? <EmailReminders /> : <Navigate to="/login" />} 
          /> */}
          <Route path="/terms" element={<TermsAndConditions />} />
          <Route 
            path="/admin/ointment-requests" 
            element={user?.role === "admin" ? <OintmentRequestsAdmin /> : <Navigate to="/" />} 
          />
        </Routes>
      </main>
    </>
  );
}