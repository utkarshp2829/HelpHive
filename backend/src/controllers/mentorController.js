const Mentor = require("../models/Mentor");

// GET /api/mentors
async function getMentors(req, res) {
    const mentors = await Mentor.find().sort({ rating: -1 });

    res.status(200).json({
        success: true,
        count: mentors.length,
        data: mentors
    });
}

module.exports = { getMentors };