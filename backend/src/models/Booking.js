const mongoose = require("mongoose");

const MINUTE = 60 * 1000;
const ASK_AFTER = 15 * MINUTE; // how long to wait for someone before saying they didn't come
const ANSWER_WITHIN = 48 * 60 * MINUTE; // how long both people have to answer after a session
const CAN_JOIN_EARLY = 15 * MINUTE;

// What each person told us about one session, and when they pressed Join
const ANSWERS = ["met", "theyMissed", "iMissed"];
const checkSchema = new mongoose.Schema(
    {
        studentSays: { type: String, enum: ANSWERS },
        seniorSays: { type: String, enum: ANSWERS },
        studentJoined: Date,
        seniorJoined: Date
    },
    { _id: false }
);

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
        steps: [{ text: String, done: { type: Boolean, default: false } }], // things for the student to do

        // One check for each start time: "0" is the first session, "1" the second
        checks: { type: Map, of: checkSchema, default: {} },
        rating: { type: Number, min: 1, max: 5 },
        review: { type: String },
        reviewedAt: { type: Date }
    },
    { timestamps: true }
);

// These two rules stop double booking. MongoDB itself refuses a second booking
// at the same time, even if two students click at the same moment.
// Any other status doesn't count, so those times open up again.
const holdsTheTime = { status: { $in: ["waiting", "accepted"] } };
bookingSchema.index({ mentor: 1, starts: 1 }, { unique: true, partialFilterExpression: holdsTheTime });
bookingSchema.index({ student: 1, starts: 1 }, { unique: true, partialFilterExpression: holdsTheTime });

bookingSchema.methods.getCheck = function (index) {
    return this.checks?.get(String(index)) || {};
};

// The session someone could be joining right now, or -1
bookingSchema.methods.findCurrent = function (now = Date.now()) {
    return this.starts.findIndex(
        (start) =>
            now >= start.getTime() - CAN_JOIN_EARLY && now <= start.getTime() + this.minutes * MINUTE
    );
};

bookingSchema.methods.canAnswer = function (index, now = Date.now()) {
    return now >= this.starts[index].getTime() + ASK_AFTER && this.getOutcome(index, now) === null;
};

// What each answer means: [was I there?, was the other person there?]
// null means the answer doesn't say.
const MEANS = { met: [true, true], theyMissed: [true, false], iMissed: [false, null] };

// Puts two people's words together. If only one of them says, we believe them.
const agree = (first, second) => {
    if (first === null) return second ?? true;
    if (second === null) return first;
    return first === second ? first : "conflict";
};

// Who turned up to one session: "met", "seniorMissed", "studentMissed", "bothMissed",
// "unclear" (someone at HelpHive has to decide), or null while we're still waiting.
// Refunds and payouts will depend on this, so change it with care.
bookingSchema.methods.getOutcome = function (index, now = Date.now()) {
    const { studentSays, seniorSays, studentJoined, seniorJoined } = this.getCheck(index);
    const deadline = this.starts[index].getTime() + this.minutes * MINUTE + ANSWER_WITHIN;

    if (!(studentSays && seniorSays) && now < deadline) return null;

    // Nobody complained in two days. If anyone pressed Join, they most likely met.
    if (!studentSays && !seniorSays) return studentJoined || seniorJoined ? "met" : "unclear";

    // One person says the other didn't come, but that person did press Join
    if (!seniorSays && studentSays === "theyMissed" && seniorJoined) return "unclear";
    if (!studentSays && seniorSays === "theyMissed" && studentJoined) return "unclear";

    const [studentSelf, studentOnSenior] = MEANS[studentSays] || [null, null];
    const [seniorSelf, seniorOnStudent] = MEANS[seniorSays] || [null, null];
    const studentCame = agree(studentSelf, seniorOnStudent);
    const seniorCame = agree(seniorSelf, studentOnSenior);

    if (studentCame === "conflict" || seniorCame === "conflict") return "unclear";
    if (studentCame && seniorCame) return "met";
    if (!studentCame && !seniorCame) return "bothMissed";
    return studentCame ? "seniorMissed" : "studentMissed";
};

bookingSchema.methods.getOutcomes = function (now = Date.now()) {
    return this.starts.map((_, index) => this.getOutcome(index, now));
};

// How often a "student" or "senior" turned up. Unclear sessions don't count against anyone.
bookingSchema.statics.countTurnUps = function (bookings, who) {
    const missed = [`${who}Missed`, "bothMissed"];
    const outcomes = bookings
        .flatMap((booking) => booking.getOutcomes())
        .filter((outcome) => outcome && outcome !== "unclear");
    return {
        came: outcomes.filter((outcome) => !missed.includes(outcome)).length,
        total: outcomes.length
    };
};

module.exports = mongoose.model("Booking", bookingSchema);
