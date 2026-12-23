const mongoose = require("mongoose");

// The website matches these exact words, so nothing else is allowed.
// Keep in step with TOPICS in src/pages/my-profile/MyProfilePage.jsx
const TOPICS = [
    "DSA", "Competitive Programming", "Placements", "Web Dev", "React", "UI/UX",
    "Machine Learning", "Research", "Higher Studies", "GATE", "Academics",
    "Core Engineering", "Hackathons", "Product", "Startups", "Cricket", "Sports", "Fitness"
];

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
        badge: { type: String, default: "" },
        rating: { type: Number, default: 0, min: 0, max: 5 },
        sessions: { type: Number, default: 0, min: 0 },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Mentor", mentorSchema);