const Mentor = require("../models/Mentor");

// GET /api/mentors
async function getMentors(req, res) {
    const mentors = await Mentor.find().select("-user").sort({ rating: -1 });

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
    res.status(200).json({ success: true, data: profile });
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

    res.status(200).json({ success: true, data: profile });
}

module.exports = { getMentors, getMyProfile, saveMyProfile, requireSenior };