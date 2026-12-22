require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Mentor = require("../models/Mentor");
const mentors = require("./mentors");

async function seedMentors() {
    try {
        await connectDB();

        const existing = await Mentor.countDocuments();
        if (existing > 0) {
            console.log(`Skipped: ${existing} mentors already exist.`);
            return;
        }

        const created = await Mentor.create(mentors);
        console.log(`Added ${created.length} sample mentors.`);
    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedMentors();