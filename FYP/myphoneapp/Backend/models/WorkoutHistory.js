const mongoose = require("mongoose");

const WorkoutHistorySchema = new mongoose.Schema({
    userId: { type: String, required: true },
    date: { type: String, required: true }, // Format YYYY-MM-DD
    status: { type: String, default: "completed" }, // "completed" or "missed"
    createdAt: { type: Date, default: Date.now }
}, {
    collection: "workouthistories"
});

module.exports = mongoose.model("WorkoutHistory", WorkoutHistorySchema);
