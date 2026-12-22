const mongoose = require("mongoose");

const mentorSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        university: { type: String, required: true, trim: true },
        avatar: { type: String, default: "" },
        bio: { type: String, default: "", maxlength: 1000 },
        experience: { type: String, default: "" },
        expertise: { type: [String], default: [] },
        achievements: { type: [String], default: [] },
        price: { type: Number, required: true, min: 0 },
        available: { type: Boolean, default: true },
        badge: { type: String, default: "" },
        rating: { type: Number, default: 0, min: 0, max: 5 },
        sessions: { type: Number, default: 0, min: 0 },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Mentor", mentorSchema);