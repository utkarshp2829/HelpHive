const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function requireAuth(req, res, next) {
    let userId;

    try {
        const payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
        userId = payload.userId;
    } catch {
        return res.status(401).json({ success: false, message: "Please log in" });
    }

    const user = await User.findById(userId);
    if (!user) {
        return res.status(401).json({ success: false, message: "Please log in" });
    }

    req.user = user;
    next();
}

module.exports = requireAuth;
