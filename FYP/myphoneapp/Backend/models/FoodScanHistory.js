const mongoose = require("mongoose");

const FoodScanHistorySchema = new mongoose.Schema({
    userId: { type: String, required: true },
    foodName: { type: String },
    estimatedCalories: { type: Number },
    macros: {
        protein: { type: String },
        carbs: { type: String },
        fats: { type: String },
    },
    confidence: { type: String },
    recommendation: { type: String },
    imageUrl: { type: String },
}, {
    timestamps: true,
});

module.exports = mongoose.model("FoodScanHistory", FoodScanHistorySchema);
