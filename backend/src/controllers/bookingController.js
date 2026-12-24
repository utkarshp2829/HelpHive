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

// When the last (or only) session of a booking finishes
const getEnd = (booking) => new Date(booking.starts.at(-1).getTime() + booking.minutes * 60000);

// Only a real Google Meet link gets through. We build the address again from its
// code, so nothing else someone typed can ever reach the other person.
function cleanMeetLink(text) {
    const match =
        typeof text === "string" &&
        text.trim().match(/^(?:https?:\/\/)?meet\.google\.com\/([a-z]{3}-[a-z]{4}-[a-z]{3})(?:\?\S*)?$/i);
    return match ? `https://meet.google.com/${match[1].toLowerCase()}` : null;
}

// GET /api/bookings: sessions you asked for, and sessions students asked you for
async function getMyBookings(req, res) {
    await closeUnanswered();

    const me = req.user._id;
    const myPage = await Mentor.findOne({ user: me });
    const either = [{ student: me }];
    if (myPage) either.push({ mentor: myPage._id });

    const bookings = await Booking.find({ $or: either })
        .select("-goal -notes -steps")
        .sort({ "starts.0": 1 })
        .populate("student", "name")
        .populate("mentor", "name");

    // How often the students asking for time have turned up before
    const asking = bookings
        .filter((item) => item.status === "waiting" && item.student && !item.student._id.equals(me))
        .map((item) => item.student._id);
    const theirPast = await Booking.find({
        student: { $in: asking },
        status: "accepted",
        "starts.0": { $lte: new Date() }
    }).select("student starts minutes checks");

    // Only what the page needs: the other person's name, never their email
    const data = bookings.map((booking) => {
        const isStudent = Boolean(booking.student?._id.equals(me));
        const isRequest = booking.status === "waiting" && !isStudent;
        const says = isStudent ? "studentSays" : "seniorSays";
        return {
            id: booking._id,
            youAre: isStudent ? "student" : "senior",
            otherName: (isStudent ? booking.mentor : booking.student)?.name || "Deleted account",
            sessionName: booking.sessionName,
            minutes: booking.minutes,
            starts: booking.starts,
            price: booking.price,
            status: booking.status,
            // Nobody can use the link again once the session is over
            meetLink:
                booking.status === "accepted" && getEnd(booking) > new Date() ? booking.meetLink : undefined,
            youCancelled: Boolean(booking.cancelledBy?.equals(me)),
            turnUps: isRequest
                ? Booking.countTurnUps(
                      theirPast.filter((item) => item.student.equals(booking.student?._id)),
                      "student"
                  )
                : undefined,
            outcomes: booking.status === "accepted" ? booking.getOutcomes() : [],
            needsAnswer:
                booking.status === "accepted" &&
                booking.starts.some(
                    (_, index) => booking.canAnswer(index) && !booking.getCheck(index)[says]
                )
        };
    });

    res.status(200).json({ success: true, data });
}

// Which status each person can change a booking to, and what it must be now.
// Accepting again is how a senior changes the Meet link.
const ALLOWED = {
    senior: { accepted: ["waiting", "accepted"], declined: ["waiting"], cancelled: ["accepted"] },
    student: { cancelled: ["waiting", "accepted"] }
};

// Finds the booking in the address, and what the signed-in person is in it.
// Someone else's booking gives no role, just like one that doesn't exist.
async function findMine(req) {
    const booking = mongoose.isValidObjectId(req.params.id)
        ? await Booking.findById(req.params.id)
              .populate("student", "name")
              .populate("mentor", "user name expertise")
        : null;

    let role = null;
    if (booking?.student?._id.equals(req.user._id)) role = "student";
    else if (booking?.mentor?.user?.equals(req.user._id)) role = "senior";
    return { booking, role };
}

// PATCH /api/bookings/:id
async function changeBooking(req, res) {
    const { status, meetLink } = req.body || {};
    const me = req.user._id;

    const { booking, role } = await findMine(req);
    if (!role) return refuse(res, 404, "We couldn’t find this booking");

    if (typeof status !== "string" || !Object.hasOwn(ALLOWED[role], status)) {
        return refuse(res, 403, "You can’t make this change");
    }

    // A link may need fixing during the session. Everything else must happen before it.
    const isNewLink = status === "accepted" && booking.status === "accepted";
    if ((isNewLink ? getEnd(booking) : booking.starts[0]) <= new Date()) {
        return refuse(res, 409, "It’s too late to change this session");
    }

    const changes = { status };
    if (status === "cancelled") changes.cancelledBy = me;
    if (status === "accepted") {
        changes.meetLink = cleanMeetLink(meetLink);
        if (!changes.meetLink) {
            return refuse(res, 400, "Paste a Google Meet link, like meet.google.com/abc-defg-hij");
        }
    }

    // The check and the change happen in one step, so if one person accepts
    // while the other cancels, only the first of them counts
    const changed = await Booking.findOneAndUpdate(
        { _id: booking._id, status: { $in: ALLOWED[role][status] } },
        changes
    );
    if (!changed) return refuse(res, 409, "This booking has already changed. Here is how it is now.");

    res.status(200).json({ success: true, data: { status } });
}

const toRoom = (booking, role) => {
    const names = { student: booking.student?.name, senior: booking.mentor?.name };
    return {
        id: booking._id,
        youAre: role,
        otherName: (role === "student" ? names.senior : names.student) || "Deleted account",
        expertise: booking.mentor?.expertise || [],
        goal: booking.goal,
        notes: booking.notes.map((note) => {
            const byStudent = Boolean(booking.student?._id.equals(note.by));
            return {
                id: note._id,
                byYou: byStudent === (role === "student"),
                name: byStudent ? names.student : names.senior,
                text: note.text,
                at: note.at
            };
        }),
        steps: booking.steps.map((step) => ({ id: step._id, text: step.text, done: step.done })),
        meetings: booking.starts.map((start, index) => {
            const check = booking.getCheck(index);
            return {
                start,
                canAnswer: booking.canAnswer(index),
                youSaid: role === "student" ? check.studentSays : check.seniorSays,
                outcome: booking.getOutcome(index)
            };
        }),
        // Only the student sees this here, so a low rating stays comfortable to give
        canReview: role === "student" && canReview(booking),
        yourReview: role === "student" ? { rating: booking.rating, text: booking.review || "" } : undefined
    };
};

// A student can review once they say they met, unless it was settled another way
const canReview = (booking) =>
    booking.getOutcomes().some(
        (outcome, index) =>
            outcome === "met" || (outcome === null && booking.getCheck(index).studentSays === "met")
    );

// GET /api/bookings/:id/room
async function getRoom(req, res) {
    const { booking, role } = await findMine(req);
    if (!role || booking.status !== "accepted") {
        return refuse(res, 404, "We couldn’t find this session");
    }
    res.status(200).json({ success: true, data: toRoom(booking, role) });
}

const MAX_NOTES = 200;
const MAX_STEPS = 10;

// Each thing someone can do in the room: who may do it, the longest text it
// takes, and the change it makes. Adding one item at a time means two people
// writing at once never wipe out each other's words.
const ROOM_ACTIONS = {
    goal: { who: "student", longest: 1000, canBeEmpty: true, change: ({ text }) => ({ $set: { goal: text } }) },
    note: { longest: 1000, change: ({ text, me }) => ({ $push: { notes: { by: me, text } } }) },
    addStep: { who: "senior", longest: 200, change: ({ text }) => ({ $push: { steps: { text } } }) },
    removeStep: { who: "senior", change: ({ stepId }) => ({ $pull: { steps: { _id: stepId } } }) },
    tickStep: { who: "student", change: ({ done }) => ({ $set: { "steps.$.done": done === true } }) }
};

// PATCH /api/bookings/:id/room
async function changeRoom(req, res) {
    const { action, text, stepId, done } = req.body || {};
    const { booking, role } = await findMine(req);
    if (!role || booking.status !== "accepted") {
        return refuse(res, 404, "We couldn’t find this session");
    }

    const rule =
        typeof action === "string" && Object.hasOwn(ROOM_ACTIONS, action) ? ROOM_ACTIONS[action] : null;
    if (!rule || (rule.who && rule.who !== role)) return refuse(res, 403, "You can’t make this change");

    const words = typeof text === "string" ? text.trim() : "";
    if (rule.longest) {
        if (!words && !rule.canBeEmpty) return refuse(res, 400, "Write something first");
        if (words.length > rule.longest) {
            return refuse(res, 400, `Keep it to ${rule.longest} characters or fewer`);
        }
    }

    const find = { _id: booking._id, status: "accepted" };
    if (action === "note") find[`notes.${MAX_NOTES - 1}`] = { $exists: false };
    if (action === "addStep") find[`steps.${MAX_STEPS - 1}`] = { $exists: false };
    if (action === "removeStep" || action === "tickStep") {
        if (typeof stepId !== "string" || !mongoose.isValidObjectId(stepId)) {
            return refuse(res, 404, "We couldn’t find that item");
        }
        find["steps._id"] = stepId;
    }

    const changed = await Booking.findOneAndUpdate(
        find,
        rule.change({ text: words, me: req.user._id, stepId, done }),
        { returnDocument: "after" }
    )
        .populate("student", "name")
        .populate("mentor", "user name expertise");

    if (!changed) {
        const full = { note: `A room holds up to ${MAX_NOTES} notes`, addStep: `You can add up to ${MAX_STEPS} things` };
        return refuse(res, 409, full[action] || "This has changed. Please refresh the page.");
    }
    res.status(200).json({ success: true, data: toRoom(changed, role) });
}

// Answers with the room as it is now
async function sendRoom(req, res) {
    const { booking, role } = await findMine(req);
    res.status(200).json({ success: true, data: toRoom(booking, role) });
}

// POST /api/bookings/:id/join: remembers when someone first pressed Join
async function joinSession(req, res) {
    const { booking, role } = await findMine(req);
    if (!role || booking.status !== "accepted") {
        return refuse(res, 404, "We couldn’t find this session");
    }

    const index = booking.findCurrent();
    if (index >= 0) {
        const field = `checks.${index}.${role}Joined`;
        await Booking.updateOne(
            { _id: booking._id, [field]: { $exists: false } },
            { $set: { [field]: new Date() } }
        );
    }
    res.status(200).json({ success: true, data: null });
}

// POST /api/bookings/:id/answer: did the two of you meet?
async function answerMeeting(req, res) {
    const { index, answer } = req.body || {};
    const { booking, role } = await findMine(req);
    if (!role || booking.status !== "accepted") {
        return refuse(res, 404, "We couldn’t find this session");
    }
    if (!Number.isInteger(index) || !booking.starts[index]) {
        return refuse(res, 400, "Pick a session from the list");
    }
    if (!["met", "theyMissed", "iMissed"].includes(answer)) {
        return refuse(res, 400, "Pick one of the three answers");
    }
    if (!booking.canAnswer(index)) {
        const isEarly = booking.getOutcome(index) === null;
        return refuse(
            res,
            409,
            isEarly ? "You can answer 15 minutes after the session starts" : "This is already settled"
        );
    }

    // Once both have answered, neither can change it
    const mine = `checks.${index}.${role}Says`;
    const theirs = `checks.${index}.${role === "student" ? "senior" : "student"}Says`;
    const changed = await Booking.findOneAndUpdate(
        { _id: booking._id, $or: [{ [mine]: { $exists: false } }, { [theirs]: { $exists: false } }] },
        { $set: { [mine]: answer } }
    );
    if (!changed) return refuse(res, 409, "This is already settled");

    await sendRoom(req, res);
}

// PUT /api/bookings/:id/review
async function saveReview(req, res) {
    const { rating, text } = req.body || {};
    const { booking, role } = await findMine(req);
    if (!role || booking.status !== "accepted") {
        return refuse(res, 404, "We couldn’t find this session");
    }
    if (role !== "student" || !canReview(booking)) {
        return refuse(res, 403, "You can review a session after you’ve met");
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return refuse(res, 400, "Pick a rating from 1 to 5");
    }
    const review = typeof text === "string" ? text.trim() : "";
    if (review.length > 500) return refuse(res, 400, "Keep it to 500 characters or fewer");

    await Booking.updateOne({ _id: booking._id }, { $set: { rating, review, reviewedAt: new Date() } });
    await sendRoom(req, res);
}

// GET /api/bookings/reviews/:mentorId: anyone can read these, so there are no names
async function getReviews(req, res) {
    const mentor = await findMentor(req.params.mentorId);
    if (!mentor) return refuse(res, 404, "We couldn’t find this senior");

    const bookings = await Booking.find({ mentor: mentor._id, status: "accepted", rating: { $exists: true } })
        .select("sessionName starts minutes checks rating review reviewedAt")
        .sort({ reviewedAt: -1 });

    const data = bookings
        .filter((booking) => booking.getOutcomes().includes("met"))
        .slice(0, 20)
        .map((booking) => ({
            rating: booking.rating,
            text: booking.review,
            sessionName: booking.sessionName,
            month: booking.reviewedAt.toISOString().slice(0, 7)
        }));
    res.status(200).json({ success: true, data });
}

module.exports = {
    getTimes,
    createBooking,
    getMyBookings,
    changeBooking,
    getRoom,
    changeRoom,
    joinSession,
    answerMeeting,
    saveReview,
    getReviews
};
