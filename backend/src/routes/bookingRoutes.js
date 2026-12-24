const express = require("express");
const {
    getTimes,
    createBooking,
    getMyBookings,
    changeBooking
} = require("../controllers/bookingController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.get("/times/:mentorId", getTimes);
router.post("/", requireAuth, createBooking);
router.get("/", requireAuth, getMyBookings);
router.patch("/:id", requireAuth, changeBooking);

module.exports = router;
