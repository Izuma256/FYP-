const mongoose = require("mongoose");

const WorkoutSchema = new mongoose.Schema({
    _id: String,
    programId: Number,
    gender: String,
    goal: String,
    difficulty: String,
    days: Array,
}, {
    collection: "workouts"
});

module.exports = mongoose.model("WorkoutInfo", WorkoutSchema);
