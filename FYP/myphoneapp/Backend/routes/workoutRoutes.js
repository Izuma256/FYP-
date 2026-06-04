const express = require("express");
const { getWorkouts, completeWorkout, getWorkoutHistory } = require("../controllers/workoutController");
const { authMiddleware, strictAuthMiddleware } = require("../middlewares/auth");

const router = express.Router();
const { checkAndSendMissedWorkoutEmails } = require("../services/emailScheduler");

router.get("/user/workouts", authMiddleware, getWorkouts);
router.post("/workout/complete", strictAuthMiddleware, completeWorkout);
router.get("/workout/history", strictAuthMiddleware, getWorkoutHistory);

// Test route to manually trigger missed workout email check
router.get("/workout/test-missed-emails", async (req, res, next) => {
    try {
        const bypass = req.query.bypass === "true";
        const result = await checkAndSendMissedWorkoutEmails(bypass);
        res.send({ status: "ok", message: "Missed workout check triggered manually", result });
    } catch (err) {
        next(err);
    }
});

module.exports = router;

