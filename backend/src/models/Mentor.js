const mongoose = require("mongoose");

// The website matches these exact words, so nothing else is allowed.
// Keep in step with TOPICS in src/pages/my-profile/MyProfilePage.jsx
const TOPICS = [
    "DSA", "Competitive Programming", "Placements", "Web Dev", "React", "UI/UX",
    "Machine Learning", "Research", "Higher Studies", "GATE", "Academics",
    "Core Engineering", "Hackathons", "Product", "Startups", "Cricket", "Sports", "Fitness"
];

// One free hour in a senior's week: { day: 1, hour: 19 } is Mondays at 7 PM, India time.
// Days run from 0 (Sunday) to 6. The last session of a day starts at 11 PM.
const wholeNumber = { validator: Number.isInteger, message: "Pick hours from the list" };
const freeHourSchema = new mongoose.Schema(
    {
        day: { type: Number, required: true, min: [0, "Pick hours from the list"], max: [6, "Pick hours from the list"], validate: wholeNumber },
        hour: { type: Number, required: true, min: [8, "Pick hours from the list"], max: [23, "Pick hours from the list"], validate: wholeNumber }
    },
    { _id: false }
);

const hasNoRepeats = (hours) =>
    new Set(hours.map((item) => `${item.day}-${item.hour}`)).size === hours.length;

const atMost = (limit) => (list) => list.length <= limit;

const mentorSchema = new mongoose.Schema(
    {
        // The account this page belongs to. The sample mentors don't have one.
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, sparse: true },
        name: { type: String, required: true, trim: true },
        university: {
            type: String,
            required: [true, "Enter your university"],
            trim: true,
            maxlength: [80, "University must be 80 characters or fewer"]
        },
        avatar: { type: String, default: "" },
        bio: {
            type: String,
            required: [true, "Write a few lines about yourself"],
            trim: true,
            maxlength: [1000, "About you must be 1000 characters or fewer"]
        },
        experience: {
            type: String,
            default: "",
            trim: true,
            maxlength: [300, "Experience must be 300 characters or fewer"]
        },
        expertise: {
            type: [{ type: String, enum: { values: TOPICS, message: "Pick topics from the list" } }],
            validate: [
                { validator: (list) => list.length > 0, message: "Pick at least one topic" },
                { validator: atMost(5), message: "Pick up to 5 topics" }
            ]
        },
        achievements: {
            type: [{ type: String, trim: true, maxlength: [120, "Each achievement must be 120 characters or fewer"] }],
            validate: { validator: atMost(5), message: "Add up to 5 achievements" }
        },
        price: {
            type: Number,
            required: [true, "Enter your price for an hour"],
            min: [50, "Price must be at least ₹50"],
            max: [2000, "Price must be ₹2000 or less"],
            validate: { validator: Number.isInteger, message: "Price must be a whole number" }
        },
        available: { type: Boolean, default: true },
        hours: {
            type: [freeHourSchema],
            validate: { validator: hasNoRepeats, message: "The same hour is listed twice" }
        },
        badge: { type: String, default: "" },
        rating: { type: Number, default: 0, min: 0, max: 5 },
        sessions: { type: Number, default: 0, min: 0 },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Mentor", mentorSchema);