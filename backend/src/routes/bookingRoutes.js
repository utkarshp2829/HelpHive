const express = require("express");
const { getTimes, createBooking } = require("../controllers/bookingController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.get("/times/:mentorId", getTimes);
router.post("/", requireAuth, createBooking);

module.exports = router;
