const User = require("../models/User");


const userPreferences = {};

const getUserData = async (req, res, next) => {
    try {
        const email = req.user.email;
        const user = await User.findOne({ email }).select("-password"); // Don't return password

        if (user) {
            res.send({ status: "ok", data: user });
        } else {
            res.status(404).send({ status: "error", error: "User not found" });
        }
    } catch (error) {
        next(error);
    }
};

const submitOnboarding = async (req, res, next) => {
    try {
        const { age, gender, height, weight, goal, activityLevel } = req.body;
        const email = req.user ? req.user.email : null;

        userPreferences.latest = { age, gender, height, weight, goal, activityLevel };

        if (email && email !== "guest") {
            await User.findOneAndUpdate(
                { email },
                { $set: { Age: age, gender, height, Weight: weight, goal, activityLevel } }
            );
        }
        
        res.send({ status: "ok", message: "Onboarding data saved successfully" });
    } catch (error) {
        next(error);
    }
};

module.exports = { getUserData, submitOnboarding, userPreferences };
