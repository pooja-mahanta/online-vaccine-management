const router = require("express").Router();
const OintmentRequest = require("../models/OintmentRequest");
const Ointment = require("../models/Ointment");
const auth = require("../middleware/authMiddleware");

// USER: Request an ointment
router.post("/", auth, async (req, res) => {
  try {
    const { ointmentId } = req.body;
    const item = await Ointment.findById(ointmentId);
    
    if (!item || item.stock <= 0) {
      return res.status(400).json({ message: "Out of stock" });
    }

    const newRequest = await OintmentRequest.create({
      user: req.user.id,
      ointment: ointmentId
    });

    res.json({ message: "Request sent successfully!", newRequest });
  } catch (err) {
    res.status(500).json({ message: "Request failed" });
  }
});

// ADMIN: Get all requests
router.get("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
    
    const requests = await OintmentRequest.find()
      .populate("user", "name email")
      .populate("ointment", "name")
      .sort({ requestDate: -1 });
      
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

//ADMIN: Update Status (Complete/Cancel)
router.put("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });

    const { status } = req.body;
    const request = await OintmentRequest.findById(req.params.id);

    if (!request) return res.status(404).json({ message: "Request not found" });

    //If marked as completed, reduce the ointment stock by 1
    if (status === "completed" && request.status !== "completed") {
      const ointment = await Ointment.findById(request.ointment);
      if (ointment && ointment.stock > 0) {
        ointment.stock -= 1;
        await ointment.save();
      }
    }

    request.status = status;
    await request.save();

    res.json({ message: "Status updated and stock adjusted", request });
  } catch (err) {
    res.status(500).json({ message: "Update failed" });
  }
});

module.exports = router;