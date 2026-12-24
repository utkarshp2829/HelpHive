const path = require("path");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mentorRoutes = require("./routes/mentorRoutes");
const authRoutes = require("./routes/authRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Middleware: allows our React app to read API responses
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

// Middleware: allows Express to read JSON request bodies
app.use(express.json());
// Middleware: reads cookies into req.cookies
app.use(cookieParser());

// On the live site, Express also sends the website that "npm run build" made
if (process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "../../dist")));
}

// Existing root route
app.get("/", (req, res) => {
    res.send("HelpHive's backend is running!");
});

// Health-check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "HelpHive API is running"
    });
});

// Mentor API
app.use("/api/mentors", mentorRoutes);
// Auth API
app.use("/api/auth", authRoutes);
// Booking API
app.use("/api/bookings", bookingRoutes);

// Error handler: must stay after all the routes
app.use(errorHandler);

module.exports = app;