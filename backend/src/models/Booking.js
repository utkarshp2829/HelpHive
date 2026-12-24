const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        mentor: { type: mongoose.Schema.Types.ObjectId, ref: "Mentor", required: true },
        sessionName: { type: String, required: true },
        minutes: { type: Number, required: true },
        // One start time, or three for a Bootcamp
        starts: { type: [Date], required: true },
        // The price on the day it was booked, so a later price change doesn't affect it
        price: { type: Number, required: true },
        // "expired" means the senior didn't answer before the session was due to start
        status: {
            type: String,
            enum: ["waiting", "accepted", "declined", "cancelled", "expired"],
            default: "waiting"
        },
        // Where the two of them meet. Only sent to these two people.
        meetLink: { type: String },
        cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

        // The session room. Only the two people in the session can see it.
        goal: { type: String, default: "" }, // what the student wants help with
        notes: [
            {
                by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
                text: String,
                at: { type: Date, default: Date.now }
            }
        ],
        steps: [{ text: String, done: { type: Boolean, default: false } }] // things for the student to do
    },
    { timestamps: true }
);

// These two rules stop double booking. MongoDB itself refuses a second booking
// at the same time, even if two students click at the same moment.
// Any other status doesn't count, so those times open up again.
const holdsTheTime = { status: { $in: ["waiting", "accepted"] } };
bookingSchema.index({ mentor: 1, starts: 1 }, { unique: true, partialFilterExpression: holdsTheTime });
bookingSchema.index({ student: 1, starts: 1 }, { unique: true, partialFilterExpression: holdsTheTime });

module.exports = mongoose.model("Booking", bookingSchema);
