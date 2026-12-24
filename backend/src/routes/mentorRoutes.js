const express = require("express");
const { getMentors, getMyProfile, saveMyProfile, requireSenior } = require("../controllers/mentorController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.get("/", getMentors);
router.get("/me", requireAuth, requireSenior, getMyProfile);
router.put("/me", requireAuth, requireSenior, saveMyProfile);

module.exports = router;
