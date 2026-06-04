const mongoose = require("mongoose");

const NutritionDetailSchema = new mongoose.Schema({
    diet_id: String,
    goal: String,
    difficulty: String,
    activity_level: String,
    diet_type: String,
    daily_calories_range: String,
    macros: Object,
    meal_plan: Object
}, {
    collection: "nutritions"
});

module.exports = mongoose.model("NutritionInfo", NutritionDetailSchema);
