const mongoose = require("mongoose");

const FoodHistorySchema = new mongoose.Schema({
    userId: { type: String, required: true },
    foodName: { type: String, required: true },
    calories: { type: Number },
    protein: { type: Number },
    carbs: { type: Number },
    fats: { type: Number },
    fiber: { type: Number },
    sugar: { type: Number },
}, {
    timestamps: true,
});

module.exports = mongoose.model("FoodHistory", FoodHistorySchema);
