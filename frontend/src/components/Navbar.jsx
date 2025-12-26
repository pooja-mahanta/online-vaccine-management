import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <nav className="fixed top-0 w-full z-50">
      {/* GRADIENT OVERLAY (MATCHES PAGE) */}
      <div className="
        bg-gradient-to-b
        from-[#020617]/80
        via-[#020617]/60
        to-transparent
        backdrop-blur-md
        border-b border-white/10
      ">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          
          {/* LOGO */}
          <Link
            to="/"
            className="font-bold text-xl text-white tracking-wide"
          >
            Vax & Ointment
          </Link>

          {/* LINKS */}
          <div className="flex items-center gap-6 text-sm font-medium text-white/80">
            <Link className="hover:text-white transition" to="/vaccines">
              Vaccines
            </Link>
            <Link className="hover:text-white transition" to="/ointments">
              Ointments
            </Link>

            {user?.role === "admin" && (
              <>
                <Link className="hover:text-white" to="/dashboard">
                  Dashboard
                </Link>
                <Link className="hover:text-white" to="/all-appointments">
                  Appointments
                </Link>
                <Link className="hover:text-white" to="/manage-stock">
                  Stock
                </Link>
                <Link className="hover:text-white" to="/reminders">
                  Reminders
                </Link>
              </>
            )}

            {user ? (
              <button
                onClick={logout}
                className="text-red-400 hover:text-red-300 transition"
              >
                Logout
              </button>
            ) : (
              <Link className="hover:text-white" to="/login">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
