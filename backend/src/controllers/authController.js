const bcrypt = require("bcryptjs");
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

        res.status(201).json({
            success: true,
            data: { id: user._id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        // 11000 is MongoDB's code for a duplicate value in a unique field
        if (error.code === 11000) {
            return res.status(409).json({ success: false, message: "Email is already registered" });
        }
        throw error;
    }
}

module.exports = { register };