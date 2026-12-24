const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Mentor = require("../models/Mentor");
const { getOpenTimes } = require("../utils/slots");

// Keep the names and prices in step with src/utils/sessionTypes.js
const SESSION_TYPES = [
    { name: "Quick chat", minutes: 30, times: 1, rate: 0.5 },
    { name: "Deep dive", minutes: 60, times: 1, rate: 1 },
    { name: "Bootcamp", minutes: 60, times: 3, rate: 2.5 }
];

const MAX_WAITING = 5;

const refuse = (res, status, message) => res.status(status).json({ success: false, message });

const findMentor = async (id) =>
    typeof id === "string" && mongoose.isValidObjectId(id) ? Mentor.findById(id) : null;

// The senior's times for the next two weeks, without the ones already taken
async function getFreeTimes(mentor) {
    if (!mentor.available || !mentor.user) return [];

    const times = getOpenTimes(mentor.hours);
    const taken = await Booking.distinct("starts", {
        mentor: mentor._id,
        status: { $in: ["waiting", "accepted"] }
    });
    const takenTimes = new Set(taken.map((time) => time.getTime()));

    return times.filter((time) => !takenTimes.has(time.getTime()));
}

// GET /api/bookings/times/:mentorId
async function getTimes(req, res) {
    const mentor = await findMentor(req.params.mentorId);
    if (!mentor) return refuse(res, 404, "We couldn’t find this senior");

    res.status(200).json({ success: true, data: await getFreeTimes(mentor) });
}

// POST /api/bookings
async function createBooking(req, res) {
    const { mentorId, sessionType, starts } = req.body || {};

    const type = Number.isInteger(sessionType) ? SESSION_TYPES[sessionType] : undefined;
    if (!type) return refuse(res, 400, "Pick a session from the list");

    const mentor = await findMentor(mentorId);
    if (!mentor) return refuse(res, 404, "We couldn’t find this senior");
    if (mentor.user && mentor.user.equals(req.user._id)) {
        return refuse(res, 403, "You can’t book a session with yourself");
    }

    // Each time must be different, and there must be the right number of them
    const picked = Array.isArray(starts) ? [...new Set(starts)] : [];
    if (picked.length !== type.times || picked.length !== starts.length) {
        return refuse(res, 400, type.times === 1 ? "Pick one time" : `Pick ${type.times} different times`);
    }

    const free = (await getFreeTimes(mentor)).map((time) => time.toISOString());
    if (!picked.every((time) => free.includes(time))) {
        return refuse(res, 409, "That time isn’t free any more. Please pick another.");
    }

    const waiting = await Booking.countDocuments({
        student: req.user._id,
        status: "waiting",
        starts: { $gt: new Date() }
    });
    if (waiting >= MAX_WAITING) {
        return refuse(res, 409, `You already have ${MAX_WAITING} requests waiting for an answer`);
    }

    try {
        // Make sure the double booking rules are in place before saving
        await Booking.init();

        const booking = await Booking.create({
            student: req.user._id,
            mentor: mentor._id,
            sessionName: type.name,
            minutes: type.minutes,
            starts: picked.sort(),
            price: Math.round(mentor.price * type.rate)
        });

        res.status(201).json({ success: true, data: booking });
    } catch (error) {
        if (error.code !== 11000) throw error;

        const isOwnClash = Boolean(error.keyPattern?.student);
        refuse(
            res,
            409,
            isOwnClash
                ? "You already have a session at that time"
                : "That time isn’t free any more. Please pick another."
        );
    }
}

module.exports = { getTimes, createBooking };
