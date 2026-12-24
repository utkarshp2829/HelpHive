const Booking = require("../models/Booking");
const Mentor = require("../models/Mentor");

// Works out each senior's rating, sessions and turn-ups from their real bookings.
// The sample mentors have no bookings, so they keep the numbers they were made with.
async function withRecord(mentors) {
    const past = await Booking.find({
        mentor: { $in: mentors.map((mentor) => mentor._id) },
        status: "accepted",
        "starts.0": { $lte: new Date() }
    }).select("mentor starts minutes checks rating");

    return mentors.map((mentor) => {
        const theirs = past.filter((booking) => booking.mentor.equals(mentor._id));
        const met = theirs.flatMap((booking) => booking.getOutcomes()).filter((outcome) => outcome === "met");
        const ratings = theirs
            .filter((booking) => booking.rating && booking.getOutcomes().includes("met"))
            .map((booking) => booking.rating);
        if (theirs.length === 0) return mentor.toObject();

        const average = ratings.reduce((sum, rating) => sum + rating, 0) / (ratings.length || 1);
        return {
            ...mentor.toObject(),
            sessions: met.length,
            rating: Math.round(average * 10) / 10,
            turnUps: Booking.countTurnUps(theirs, "senior")
        };
    });
}

// GET /api/mentors
async function getMentors(req, res) {
    const mentors = await withRecord(await Mentor.find().select("-user"));
    mentors.sort((a, b) => b.rating - a.rating);

    res.status(200).json({
        success: true,
        count: mentors.length,
        data: mentors
    });
}

// A senior can change these and nothing else. Rating, sessions and badge are
// left out on purpose, so sending them does nothing.
const EDITABLE = ["university", "bio", "experience", "expertise", "achievements", "price", "available", "hours"];

const getInitials = (name) =>
    name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase();

function requireSenior(req, res, next) {
    if (req.user.role !== "mentor") {
        return res.status(403).json({ success: false, message: "Only seniors can have a profile page" });
    }
    next();
}

// GET /api/mentors/me
async function getMyProfile(req, res) {
    const profile = await Mentor.findOne({ user: req.user._id });
    const [data = null] = profile ? await withRecord([profile]) : [];
    res.status(200).json({ success: true, data });
}

// PUT /api/mentors/me
async function saveMyProfile(req, res) {
    const details = req.body || {};

    // Whose page this is comes from the login cookie, never from the request
    const profile =
        (await Mentor.findOne({ user: req.user._id })) || new Mentor({ user: req.user._id });

    for (const field of EDITABLE) {
        if (details[field] !== undefined) profile[field] = details[field];
    }
    profile.name = req.user.name;
    profile.avatar = getInitials(req.user.name);

    try {
        await profile.save();
    } catch (error) {
        if (error.name === "ValidationError") {
            const [problem] = Object.values(error.errors);
            const message = problem.name === "CastError" ? `Check the ${problem.path} field` : problem.message;
            return res.status(400).json({ success: false, message });
        }
        throw error;
    }

    const [data] = await withRecord([profile]);
    res.status(200).json({ success: true, data });
}

module.exports = { getMentors, getMyProfile, saveMyProfile, requireSenior };