const express = require("express");
const {
    getTimes,
    createBooking,
    getMyBookings,
    changeBooking,
    getRoom,
    changeRoom
} = require("../controllers/bookingController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.get("/times/:mentorId", getTimes);
router.post("/", requireAuth, createBooking);
router.get("/", requireAuth, getMyBookings);
router.patch("/:id", requireAuth, changeBooking);
router.get("/:id/room", requireAuth, getRoom);
router.patch("/:id/room", requireAuth, changeRoom);

module.exports = router;
