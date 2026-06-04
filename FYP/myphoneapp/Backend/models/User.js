const UserDetailSchema = new require("mongoose").Schema({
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
    resetPasswordToken: String,
    resetPasswordExpires: Date,
}, {
    collection: "UserInfo"
});

module.exports = require("mongoose").model("UserInfo", UserDetailSchema);
