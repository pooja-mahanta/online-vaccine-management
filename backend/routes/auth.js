const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendMail } = require("../utils/mailer");

// Helper to generate 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

router.post("/register", async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  try {
    let user = await User.findOne({ email });

    const otp = generateOTP();
    const otpExpires = Date.now() + 600000; // 10 minutes

    if (user) {
      if (user.isVerified) {
        return res.status(409).json({ message: "Email already registered. Please login." });
      }
     
      user.name = name;
      user.password = password; // Hashing handled by UserSchema.pre("save")
      user.role = role;
      user.phone = phone;
      user.otp = otp;
      user.otpExpires = otpExpires;
      await user.save();
    } else {
      user = new User({
        name, email, password, role, phone,
        otp, otpExpires, isVerified: false
      });
      await user.save();
    }

    // Send Mail
    await sendMail({
      to: email,
      subject: "Verification Code - VaxOintment",
      html: `<h3>Welcome ${name}</h3><p>Your verification code is: <b>${otp}</b></p>`
    });

    res.status(200).json({ message: "OTP sent to your email" });
  } catch (err) {
    console.error("Registration Error:", err);
    res.status(500).json({ message: "Registration failed. " + err.message });
  }
});

// 2. VERIFY REGISTRATION
router.post("/verify-email", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ 
      email, 
      otp, 
      otpExpires: { $gt: Date.now() } 
    });

    if (!user) return res.status(400).json({ message: "Invalid or expired OTP" });

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const userResponse = { ...user._doc };
    delete userResponse.password;

    res.json({ token, user: userResponse, message: "Verified successfully!" });
  } catch (err) {
    console.error("Verification Error:", err);
    res.status(500).json({ message: "Verification failed" });
  }
});

// 3. LOGIN (Password)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const userResponse = { ...user._doc };
    delete userResponse.password;
    res.json({ message: "Login successful", token, user: userResponse });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// 4. LOGIN OTP REQUEST (Matches Login.jsx: /api/auth/login-otp)
router.post("/login-otp", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = Date.now() + 600000;
    await user.save();

    await sendMail({
      to: email,
      subject: "Login OTP",
      html: `<h1>Your Login OTP is: ${otp}</h1>`
    });

    res.json({ message: "OTP sent successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// 5. VERIFY LOGIN OTP (Matches Login.jsx: /api/auth/verify-otp)
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ 
      email, otp, 
      otpExpires: { $gt: Date.now() } 
    });

    if (!user) return res.status(400).json({ message: "Invalid or expired OTP" });

    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const userResponse = { ...user._doc };
    delete userResponse.password;
    res.json({ message: "Login successful", token, user: userResponse });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;