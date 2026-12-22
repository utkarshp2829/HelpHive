const express = require("express");
const cors = require("cors");

const app = express();

// Middleware: allows our React app to read API responses
app.use(cors({ origin: "http://localhost:5173" }));

// Middleware: allows Express to read JSON request bodies
app.use(express.json());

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

module.exports = app;