import React, { useState } from "react";
import API from "../api";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";

export default function Login({ setToken, setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginType, setLoginType] = useState("user");
  const [loginMethod, setLoginMethod] = useState("password");
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const nav = useNavigate();

  // Password login handler
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    console.log("Password login attempt for:", email);
    setIsLoading(true);
    try {
      const res = await API.post("/auth/login", { email, password });
      console.log("Login response:", res.data);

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
      console.log("Navigating to:", user.role === "admin" ? "/dashboard" : "/");
      user.role === "admin" ? nav("/dashboard") : nav("/");
    } catch (err) {
      console.error("Login error:", err);
      console.error("Error response:", err.response?.data);
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  // Send OTP handler
  const handleSendOtp = async () => {
    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    console.log("Sending OTP to:", email);
    setIsLoading(true);
    try {
      const res = await API.post("/auth/login-otp", { email });
      console.log("OTP send response:", res.data);
      
      // For demo/development, show OTP in toast
      if (res.data.otpDemo) {
        toast.info(`Demo OTP: ${res.data.otpDemo}`, {
          autoClose: 10000,
        });
      }
      
      toast.success("OTP sent to your email!");
      setIsOtpSent(true);
    } catch (err) {
      console.error("OTP send error:", err);
      console.error("Error response:", err.response?.data);
      toast.error(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setIsLoading(false);
    }
  };

  // Verify OTP handler
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    console.log("Verifying OTP:", otp, "for email:", email);
    setIsLoading(true);
    try {
      const res = await API.post("/auth/verify-otp", { email, otp });
      console.log("OTP verification response:", res.data);

      const user = res.data.user;
      const token = res.data.token;

      // Role validation (same as password login)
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

      toast.success("OTP Login Successful!");
      console.log("Navigating after OTP:", user.role === "admin" ? "/dashboard" : "/");
      user.role === "admin" ? nav("/dashboard") : nav("/");
    } catch (err) {
      console.error("OTP verification error:", err);
      console.error("Error response:", err.response?.data);
      toast.error(err.response?.data?.message || "Invalid OTP");
    } finally {
      setIsLoading(false);
    }
  };

  // Reset OTP state
  const resetOtpFlow = () => {
    setIsOtpSent(false);
    setOtp("");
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
            onClick={() => {
              setLoginType("user");
              resetOtpFlow();
            }}
            className={`px-4 py-2 rounded-xl text-sm
              ${loginType === "user"
                ? "bg-cyan-500 text-white"
                : "bg-white/20 text-gray-300"}`}
          >
            User
          </button>

          <button
            type="button"
            onClick={() => {
              setLoginType("admin");
              resetOtpFlow();
            }}
            className={`px-4 py-2 rounded-xl text-sm
              ${loginType === "admin"
                ? "bg-purple-500 text-white"
                : "bg-white/20 text-gray-300"}`}
          >
            Admin
          </button>
        </div>

        {/* LOGIN METHOD SWITCH */}
        <div className="flex justify-center gap-4 mb-6">
          <button
            type="button"
            onClick={() => {
              setLoginMethod("password");
              resetOtpFlow();
            }}
            className={`px-4 py-2 rounded-xl text-sm
              ${loginMethod === "password"
                ? "bg-cyan-500 text-white"
                : "bg-white/10 text-gray-300"}`}
          >
            Password
          </button>

          <button
            type="button"
            onClick={() => {
              setLoginMethod("otp");
              resetOtpFlow();
            }}
            className={`px-4 py-2 rounded-xl text-sm
              ${loginMethod === "otp"
                ? "bg-cyan-500 text-white"
                : "bg-white/10 text-gray-300"}`}
          >
            OTP Login
          </button>
        </div>

        <form onSubmit={
          loginMethod === "password" 
            ? handlePasswordLogin 
            : (isOtpSent ? handleVerifyOtp : (e) => e.preventDefault())
        } className="space-y-4">
          
          {/* Email Input */}
          <div className="relative">
            <input
              type="email"
              placeholder="Email"
              className="w-full px-4 py-3 rounded-xl
                         bg-white/20 text-white
                         placeholder-gray-300
                         border border-white/30
                         focus:outline-none focus:ring-2 focus:ring-cyan-500"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (isOtpSent && e.target.value !== email) {
                  resetOtpFlow();
                }
              }}
              required
              disabled={isLoading}
            />
          </div>

          {/* Password Input (only for password login) */}
          {loginMethod === "password" && (
            <input
              type="password"
              placeholder="Password"
              className="w-full px-4 py-3 rounded-xl
                         bg-white/20 text-white
                         placeholder-gray-300
                         border border-white/30
                         focus:outline-none focus:ring-2 focus:ring-cyan-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          )}

          {/* OTP Input (only for OTP login after OTP is sent) */}
          {loginMethod === "otp" && isOtpSent && (
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  className="w-full px-4 py-3 rounded-xl
                             bg-white/20 text-white
                             placeholder-gray-300
                             border border-white/30
                             focus:outline-none focus:ring-2 focus:ring-cyan-500
                             text-center text-xl tracking-widest"
                  value={otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    if (value.length <= 6) {
                      setOtp(value);
                    }
                  }}
                  maxLength={6}
                  required
                  disabled={isLoading}
                />
                <div className="text-xs text-gray-400 mt-2 text-center">
                  OTP sent to your email. Valid for 10 minutes.
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            {loginMethod === "otp" && !isOtpSent ? (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={isLoading}
                className="w-full py-3 rounded-xl
                           bg-cyan-600 hover:bg-cyan-500
                           text-white font-semibold transition
                           disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending OTP...
                  </span>
                ) : "Send OTP"}
              </button>
            ) : (
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl
                           bg-cyan-600 hover:bg-cyan-500
                           text-white font-semibold transition
                           disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span c lassName="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {loginMethod === "password" ? "Logging in..." : "Verifying..."}
                  </span>
                ) : loginMethod === "password" ? "Login" : "Verify OTP"}
              </button>
            )}

            {loginMethod === "otp" && isOtpSent && (
              <button
                type="button"
                onClick={resetOtpFlow}
                className="w-full py-2 text-sm text-cyan-300 hover:text-cyan-200"
              >
                Didn't receive OTP? Resend
              </button>
            )}
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-gray-300">
          Don't have an account?{" "}
          <Link to="/register" className="text-cyan-400 hover:underline">
            Register
          </Link>
        </p>

        {loginMethod === "otp" && (
          <p className="mt-3 text-center text-xs text-gray-400">
            OTP will be sent to your registered email address
          </p>
        )}
        
        {/* Debug Info */}
        {/* {process.env.NODE_ENV === "development" && (
          <div className="mt-4 p-2 bg-black/30 rounded text-xs text-gray-400">
            <p>Debug: Login Method: {loginMethod}</p>
            <p>Debug: OTP Sent: {isOtpSent ? "Yes" : "No"}</p>
            <p>Debug: Email: {email}</p>
          </div> */}
        {/* )} */}
      </div>
    </div>
  );
}