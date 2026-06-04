const Workout = require("../models/Workout");
const WorkoutHistory = require("../models/WorkoutHistory");
const User = require("../models/User");
const { getCloudinaryImage, getExerciseCategory } = require("../imageMapping");
const { userPreferences } = require("./userController");

const flattenWorkoutsToExercises = (workouts) => {
    let exercisesList = [];
    workouts.forEach((w) => {
        if (w.days && Array.isArray(w.days)) {
            w.days.forEach((day) => {
                const exercisesToAdd = day.exercises ? day.exercises : [day];

                exercisesToAdd.forEach((ex) => {
                    const exName = ex.exerciseName || ex.name || "";
                    ex.image = getCloudinaryImage(exName);
                    ex.category = getExerciseCategory(exName);
                });

                exercisesList = exercisesList.concat(exercisesToAdd);
            });
        }
    });
    return exercisesList;
};

const getWorkouts = async (req, res, next) => {
    try {
        const isPreview =
            req.query.preview === "true" ||
            process.env.WORKOUT_PREVIEW_MODE === "true";

        let { goal, difficulty, gender } = req.query;
        const email = req.user ? req.user.email : null;

        if (email && email !== "guest") {
            const user = await User.findOne({ email });
            if (user) {
                goal = user.goal || goal;
                difficulty = user.activityLevel || difficulty;
                gender = user.gender || gender;
            }
        }

        if (!goal && !difficulty && !gender && userPreferences.latest) {
            goal = userPreferences.latest.goal;
            difficulty = userPreferences.latest.activityLevel;
            gender = userPreferences.latest.gender;
        }

        if (!goal) goal = "lose";
        if (!difficulty) difficulty = "beginner";
        if (!gender) gender = "male";

        let queryParams = {};
        if (goal) queryParams.goal = new RegExp(goal.split(" ")[0], "i");
        if (difficulty) queryParams.difficulty = new RegExp(difficulty, "i");
        if (gender) queryParams.gender = new RegExp(gender, "i");

        let workouts = await Workout.find(isPreview ? {} : queryParams).lean();
        let queryUsed = isPreview ? "all programs (preview)" : JSON.stringify(queryParams);

        if (!isPreview && workouts.length === 0) {
            delete queryParams.gender;
            workouts = await Workout.find(queryParams).lean();
            queryUsed = JSON.stringify(queryParams) + " (gender relaxed)";
        }

        if (workouts.length === 0) {
            workouts = await Workout.find({}).lean();
            queryUsed = "fallback: all programs";
        }

        let exercisesList = flattenWorkoutsToExercises(workouts);

        res.send({
            status: "ok",
            workouts: exercisesList.length > 0 ? exercisesList : workouts,
            user: { goal, activityLevel: difficulty, gender, email: email || "guest" },
            fetchInfo: {
                preview: isPreview,
                programsMatched: workouts.length,
                exercisesReturned: exercisesList.length,
                queryUsed,
                source: "MongoDB workouts collection",
            },
        });
    } catch (error) {
        next(error);
    }
};

const completeWorkout = async (req, res, next) => {
    try {
        const email = req.user.email;
        const { date, status } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(404).send({ status: "error", error: "User not found" });

        const existingRecord = await WorkoutHistory.findOne({ userId: email, date });
        if (existingRecord) {
            existingRecord.status = status;
            await existingRecord.save();
            return res.send({ status: "ok", data: existingRecord });
        }

        const newHistory = await WorkoutHistory.create({
            userId: email,
            date,
            status
        });
        res.send({ status: "ok", data: newHistory });
    } catch (error) {
        next(error);
    }
};

const getWorkoutHistory = async (req, res, next) => {
    try {
        const email = req.user.email;
        const history = await WorkoutHistory.find({ userId: email });
        const completedMap = {};
        history.forEach(h => {
            completedMap[h.date] = h.status;
        });
        res.send({ status: "ok", data: completedMap });
    } catch (error) {
        next(error);
    }
};

module.exports = { getWorkouts, completeWorkout, getWorkoutHistory };
