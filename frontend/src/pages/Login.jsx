import React, { useState } from "react";
import API from "../api";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";

export default function Login({ setToken, setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginType, setLoginType] = useState("user");
  const nav = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/login", { email, password });

      const user = res.data.user;
      const token = res.data.token;

      if (loginType === "admin" && user.role !== "admin") {
        toast.error("You are not an Admin!");
        return;
      }

      if (loginType === "user" && user.role === "admin") {
        toast.error("Admin must login via Admin mode!");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      setToken(token);
      setUser(user);

      toast.success("Login Successful!");
      user.role === "admin" ? nav("/dashboard") : nav("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden
                    bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900
                    flex items-center justify-center">

      {/* BACKGROUND ORBS */}
      <div className="absolute w-[500px] h-[500px] -top-40 -left-40 bg-blue-500/20 rounded-full blur-3xl"></div>
      <div className="absolute w-[500px] h-[500px] -bottom-40 -right-40 bg-purple-500/20 rounded-full blur-3xl"></div>

      {/* LOGIN CARD */}
      <div className="relative z-10 w-full max-w-md
                      bg-white/10 backdrop-blur-xl
                      border border-white/20 rounded-3xl
                      p-8 shadow-2xl">

        <h2 className="text-3xl font-bold text-white text-center mb-6">
          Login
        </h2>

        {/* ROLE SWITCH */}
        <div className="flex justify-center gap-4 mb-6">
          <button
            type="button"
            onClick={() => setLoginType("user")}
            className={`px-4 py-2 rounded-xl text-sm
              ${loginType === "user"
                ? "bg-cyan-500 text-white"
                : "bg-white/20 text-gray-300"}`}
          >
            User
          </button>

          <button
            type="button"
            onClick={() => setLoginType("admin")}
            className={`px-4 py-2 rounded-xl text-sm
              ${loginType === "admin"
                ? "bg-purple-500 text-white"
                : "bg-white/20 text-gray-300"}`}
          >
            Admin
          </button>
        </div>

        <form onSubmit={handle} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 rounded-xl
                       bg-white/20 text-white
                       placeholder-gray-300
                       border border-white/30"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 rounded-xl
                       bg-white/20 text-white
                       placeholder-gray-300
                       border border-white/30"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            className="w-full py-3 rounded-xl
                       bg-cyan-600 hover:bg-cyan-500
                       text-white font-semibold transition">
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-300">
          Don’t have an account?{" "}
          <Link to="/register" className="text-cyan-400 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
