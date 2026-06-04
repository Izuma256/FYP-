const NutritionInfo = require("../models/Nutrition");
const User = require("../models/User");
const { userPreferences } = require("./userController");

const getNutrition = async (req, res, next) => {
    try {
        const email = req.user ? req.user.email : null;
        let goal, difficulty;

        if (email && email !== "guest") {
            const user = await User.findOne({ email });
            if (user) {
                goal = user.goal;
                difficulty = user.activityLevel;
            }
        }

        if (!goal && !difficulty && userPreferences.latest) {
            goal = userPreferences.latest.goal;
            difficulty = userPreferences.latest.activityLevel;
        }

        if (!goal) goal = "lose";
        if (!difficulty) difficulty = "beginner";

        let queryParams = {};
        if (goal) {
            let searchGoal = goal.split(' ')[0];
            if (searchGoal.toLowerCase() === 'stay') {
                searchGoal = 'maintain';
            }
            queryParams.goal = new RegExp(searchGoal, 'i');
        }
        if (difficulty) queryParams.difficulty = new RegExp(difficulty, 'i');

        let nutritionPlan = await NutritionInfo.findOne(queryParams);
        if (!nutritionPlan) {
            // Fallback to maintain or any plan to ensure layout loads
            nutritionPlan = await NutritionInfo.findOne({ goal: /maintain/i }) || await NutritionInfo.findOne({});
        }
        res.send({ status: "ok", data: nutritionPlan });
    } catch (error) {
        next(error);
    }
};

module.exports = { getNutrition };
