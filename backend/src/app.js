
const express = require("express");

const app = express();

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
