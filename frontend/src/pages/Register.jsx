import React, { useState, useEffect } from "react";
import API from "../api";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff, CheckCircle, XCircle } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("user");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    feedback: "",
    color: "text-gray-400",
    requirements: {
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false,
    },
  });

  const nav = useNavigate();

  // Password strength checker
  const checkPasswordStrength = (password) => {
    const requirements = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    };

    let score = 0;
    Object.values(requirements).forEach((req) => req && score++);

    let feedback = "";
    let color = "text-red-500";

    if (score === 0) {
      feedback = "Very Weak";
      color = "text-red-500";
    } else if (score <= 2) {
      feedback = "Weak";
      color = "text-orange-500";
    } else if (score <= 3) {
      feedback = "Medium";
      color = "text-yellow-500";
    } else if (score <= 4) {
      feedback = "Strong";
      color = "text-green-500";
    } else {
      feedback = "Very Strong";
      color = "text-emerald-500";
    }

    setPasswordStrength({
      score,
      feedback,
      color,
      requirements,
    });
  };

  // Validate email format
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Validate phone number (basic international format)
  const validatePhone = (phone) => {
    if (!phone) return true; // Optional field
    const re = /^[\+]?[1-9][\d]{0,15}$/;
    return re.test(phone.replace(/\s/g, ""));
  };

  useEffect(() => {
    checkPasswordStrength(password);
  }, [password]);

  const handleRegister = async (e) => {
    e.preventDefault();

    // Validation checks
    if (!validateEmail(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (!validatePhone(phone)) {
      toast.error("Please enter a valid phone number");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (passwordStrength.score < 3) {
      toast.error("Password is too weak. Please use a stronger password.");
      return;
    }

    try {
      await API.post("/auth/register", {
        name,
        email,
        password,
        phone: phone || undefined,
        role,
      });

      toast.success("Account created successfully! Please login.");
      nav("/login");
    } catch (err) {
      if (err.response?.status === 409) {
        toast.error("Email already registered");
      } else {
        toast.error(err.response?.data?.message || "Registration failed");
      }
    }
  };

  // Strength bar component
  const StrengthBar = () => {
    const bars = 5;
    const filledBars = passwordStrength.score;

    return (
      <div className="flex space-x-1 mt-2">
        {[...Array(bars)].map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all ${
              i < filledBars
                ? passwordStrength.color.replace("text", "bg")
                : "bg-gray-600"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center p-4">
      {/* BACKGROUND ORBS */}
      <div className="absolute w-[500px] h-[500px] -top-40 -right-40 bg-blue-500/20 rounded-full blur-3xl"></div>
      <div className="absolute w-[500px] h-[500px] -bottom-40 -left-40 bg-purple-500/20 rounded-full blur-3xl"></div>

      {/* REGISTER CARD */}
      <div className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
        <h2 className="text-3xl font-bold text-white text-center mb-6">
          Create Account
        </h2>

        <form onSubmit={handleRegister} className="space-y-4">
          {/* Name Field */}
          <div>
            <input
              placeholder="Full Name *"
              className="w-full px-4 py-3 rounded-xl bg-white/20 text-white border border-white/30 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 focus:outline-none transition"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Email Field */}
          <div>
            <input
              type="email"
              placeholder="Email *"
              className="w-full px-4 py-3 rounded-xl bg-white/20 text-white border border-white/30 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 focus:outline-none transition"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {email && !validateEmail(email) && (
              <p className="text-red-400 text-sm mt-1">Invalid email format</p>
            )}
          </div>

          {/* Phone Field */}
          <div>
            <input
              placeholder="Phone Number (optional)"
              className="w-full px-4 py-3 rounded-xl bg-white/20 text-white border border-white/30 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 focus:outline-none transition"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            {phone && !validatePhone(phone) && (
              <p className="text-red-400 text-sm mt-1">
                Invalid phone number format
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password *"
                className="w-full px-4 py-3 rounded-xl bg-white/20 text-white border border-white/30 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 focus:outline-none transition pr-12"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/70 hover:text-white"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* Password Strength */}
            {password && (
              <div className="mt-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-white/80">Password Strength:</span>
                  <span className={`text-sm font-medium ${passwordStrength.color}`}>
                    {passwordStrength.feedback}
                  </span>
                </div>
                <StrengthBar />

                {/* Password Requirements */}
                <div className="mt-3 space-y-1">
                  <p className="text-sm text-white/80 mb-2">Requirements:</p>
                  {Object.entries(passwordStrength.requirements).map(([key, met]) => (
                    <div key={key} className="flex items-center space-x-2">
                      {met ? (
                        <CheckCircle size={16} className="text-green-400" />
                      ) : (
                        <XCircle size={16} className="text-red-400" />
                      )}
                      <span className={`text-sm ${met ? "text-green-400" : "text-white/60"}`}>
                        {key === "length" && "At least 8 characters"}
                        {key === "uppercase" && "One uppercase letter"}
                        {key === "lowercase" && "One lowercase letter"}
                        {key === "number" && "One number"}
                        {key === "special" && "One special character"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password Field */}
          <div>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password *"
                className="w-full px-4 py-3 rounded-xl bg-white/20 text-white border border-white/30 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 focus:outline-none transition pr-12"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/70 hover:text-white"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p className="text-red-400 text-sm mt-1">Passwords do not match</p>
            )}
          </div>

          {/* Role Selection */}
          <select
            className="w-full px-4 py-3 rounded-xl bg-white/20 text-white border border-white/30 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 focus:outline-none transition"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="user">Register as User</option>
            <option value="admin">Register as Admin</option>
          </select>

          {/* Terms & Conditions */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="terms"
              className="rounded bg-white/20 border-white/30 text-purple-500 focus:ring-purple-500"
              required
            />
            <label htmlFor="terms" className="text-sm text-white/80">
              I agree to the{" "}
              <Link to="/terms" className="text-purple-400 hover:underline">
                Terms & Conditions
              </Link>
            </label>
          </div>

          {/* Register Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold transition transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
            disabled={passwordStrength.score < 3}
          >
            Create Account
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-300">
            Already have an account?{" "}
            <Link to="/login" className="text-purple-400 hover:underline font-medium">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}