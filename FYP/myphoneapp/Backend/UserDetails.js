const mongoose = require("mongoose");

const UserDetailSchema = new mongoose.Schema({
    name: String,
    Age: Number,
    Weight: Number,
    email: { type: String, unique: true },
    password: String,
    mobile: String,
    gender: String,
    height: String,
    goal: String,
    activityLevel: String,
}, {
    collection: "UserInfo"
});
mongoose.model("UserInfo", UserDetailSchema);