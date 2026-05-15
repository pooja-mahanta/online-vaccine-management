const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async function (req, res, next) {
  let token = req.header("Authorization");

  if (!token || !token.startsWith("Bearer ")) {
    console.log("❌ No Bearer token found in header");
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    token = token.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 💡 DEBUG: Check what is inside your token
    // console.log("Decoded Token:", decoded);

    // Try finding by decoded.id OR decoded.userId depending on your login logic
    const userId = decoded.id || decoded.userId;
    req.user = await User.findById(userId).select("-password");

    if (!req.user) {
      console.log("❌ User not found in DB for ID:", userId);
      return res.status(401).json({ message: "User no longer exists" });
    }

    next();
  } catch (err) {
    console.error("❌ JWT Verification Error:", err.message);
    res.status(401).json({ message: "Token failed" });
  }
};