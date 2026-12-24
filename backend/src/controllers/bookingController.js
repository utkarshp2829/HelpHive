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

// Requests nobody answered in time stop holding their times
const closeUnanswered = () =>
    Booking.updateMany(
        { status: "waiting", "starts.0": { $lte: new Date() } },
        { status: "expired" }
    );

// The senior's times for the next two weeks, without the ones already taken
async function getFreeTimes(mentor) {
    if (!mentor.available || !mentor.user) return [];

    await closeUnanswered();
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

// GET /api/bookings: sessions you asked for, and sessions students asked you for
async function getMyBookings(req, res) {
    await closeUnanswered();

    const me = req.user._id;
    const myPage = await Mentor.findOne({ user: me });
    const either = [{ student: me }];
    if (myPage) either.push({ mentor: myPage._id });

    const bookings = await Booking.find({ $or: either })
        .sort({ "starts.0": 1 })
        .populate("student", "name")
        .populate("mentor", "name");

    // Only what the page needs: the other person's name, never their email
    const data = bookings.map((booking) => {
        const isStudent = Boolean(booking.student?._id.equals(me));
        return {
            id: booking._id,
            youAre: isStudent ? "student" : "senior",
            otherName: (isStudent ? booking.mentor : booking.student)?.name || "Deleted account",
            sessionName: booking.sessionName,
            minutes: booking.minutes,
            starts: booking.starts,
            price: booking.price,
            status: booking.status,
            youCancelled: Boolean(booking.cancelledBy?.equals(me))
        };
    });

    res.status(200).json({ success: true, data });
}

// Which status each person can change a booking to, and what it must be now
const ALLOWED = {
    senior: { accepted: ["waiting"], declined: ["waiting"], cancelled: ["accepted"] },
    student: { cancelled: ["waiting", "accepted"] }
};

// PATCH /api/bookings/:id
async function changeBooking(req, res) {
    const { status } = req.body || {};
    const me = req.user._id;

    const booking = mongoose.isValidObjectId(req.params.id)
        ? await Booking.findById(req.params.id).populate("mentor", "user")
        : null;

    let role = null;
    if (booking?.student.equals(me)) role = "student";
    else if (booking?.mentor?.user?.equals(me)) role = "senior";
    // Someone else's booking gets the same answer as one that doesn't exist
    if (!role) return refuse(res, 404, "We couldn’t find this booking");

    if (typeof status !== "string" || !Object.hasOwn(ALLOWED[role], status)) {
        return refuse(res, 403, "You can’t make this change");
    }
    if (booking.starts[0] <= new Date()) {
        return refuse(res, 409, "It’s too late to change this session");
    }

    // The check and the change happen in one step, so if one person accepts
    // while the other cancels, only the first of them counts
    const changed = await Booking.findOneAndUpdate(
        { _id: booking._id, status: { $in: ALLOWED[role][status] } },
        status === "cancelled" ? { status, cancelledBy: me } : { status }
    );
    if (!changed) return refuse(res, 409, "This booking has already changed. Here is how it is now.");

    res.status(200).json({ success: true, data: { status } });
}

module.exports = { getTimes, createBooking, getMyBookings, changeBooking };
