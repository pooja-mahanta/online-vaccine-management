const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const Ointment = require("../models/Ointment");

// ✅ GET all ointments (logged-in users)
router.get("/", async (req, res) => {
  try {
    const items = await Ointment.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Failed to load ointments" });
  }
});

// ✅ CREATE ointment (admin only)
router.post("/", auth, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const created = await Ointment.create(req.body);
  res.json(created);
});

// ✅ UPDATE ointment (admin only)
router.put("/:id", auth, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const updated = await Ointment.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json(updated);
});

// ✅ DELETE ointment (admin only)
router.delete("/:id", auth, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }

  await Ointment.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

module.exports = router;
