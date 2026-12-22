const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function findProblem({ name, email, password, role }) {
    if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
        return "Enter a name of up to 80 characters";
    }
    if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
        return "Enter a valid email address";
    }
    if (typeof password !== "string" || password.length < 8) {
        return "Password must be at least 8 characters";
    }
    if (Buffer.byteLength(password) > 72) {
        return "Password is too long";
    }
    if (role !== "mentee" && role !== "mentor") {
        return "Role must be mentee or mentor";
    }
    return null;
}

const cookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production"
};

function toPublicUser(user) {
    return { id: user._id, name: user.name, email: user.email, role: user.role };
}

// POST /api/auth/register
async function register(req, res) {
    const { name, email, password, role } = req.body || {};

    const problem = findProblem({ name, email, password, role });
    if (problem) {
        return res.status(400).json({ success: false, message: problem });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    try {
        const user = await User.create({ name, email, passwordHash, role });

        res.status(201).json({ success: true, data: toPublicUser(user) });
    } catch (error) {
        // 11000 is MongoDB's code for a duplicate value in a unique field
        if (error.code === 11000) {
            return res.status(409).json({ success: false, message: "Email is already registered" });
        }
        throw error;
    }
}

// POST /api/auth/login
async function login(req, res) {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ success: false, message: "Enter your email and password" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash));

    if (!passwordMatches) {
        return res.status(401).json({ success: false, message: "Incorrect email or password" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.cookie("token", token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(200).json({ success: true, data: toPublicUser(user) });
}

// POST /api/auth/logout
function logout(req, res) {
    res.clearCookie("token", cookieOptions);
    res.status(200).json({ success: true, message: "Logged out" });
}

// GET /api/auth/me
function getMe(req, res) {
    res.status(200).json({ success: true, data: toPublicUser(req.user) });
}

module.exports = { register, login, logout, getMe };