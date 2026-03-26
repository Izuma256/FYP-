const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cors = require("cors");
const { OAuth2Client } = require("google-auth-library");
const oAuth2Client = new OAuth2Client("1013184129677-u89k76n85u1er38sea2vekkka0pita9m.apps.googleusercontent.com");

app.use(express.json());
app.use(cors());

const mongoUrl = "mongodb+srv://Izuma:admin@healthymind.y0u6smr.mongodb.net/healthymind?retryWrites=true&w=majority"
mongoose
    .connect(mongoUrl).then(() => {
        console.log("Database Connected");
    })
    .catch((e) => {
        console.log("Database Connection Error:", e);
    });

// Removed the empty /signup endpoint that was intercepting the actual one
require('./UserDetails')
const User = mongoose.model("UserInfo");

require('./WorkoutDetails')
const Workout = mongoose.model("WorkoutInfo");

app.get("/", (req, res) => {
    res.send({ status: "started" })
})

// Simple map to tie user mock tokens (if not decoded) or global state to recent onboarding
// In a full production app, this should be written to MongoDB User collection based on JWT
const userPreferences = {};

// Endpoint to fetch workouts for the app
app.get("/user/workouts", async (req, res) => {
    let { goal, difficulty, gender } = req.query;
    const email = req.headers.authorization;

    if (email) {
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
    if (goal) queryParams.goal = new RegExp(goal.split(' ')[0], 'i');
    if (difficulty) queryParams.difficulty = new RegExp(difficulty, 'i');
    if (gender) queryParams.gender = new RegExp(gender, 'i');

    try {
        const workouts = await Workout.find(queryParams);
        
        // Convert 'days' array to individual exercises format for frontend
        let exercisesList = [];
        workouts.forEach(w => {
            if (w.days && Array.isArray(w.days)) {
                w.days.forEach(day => {
                    if (day.exercises) {
                        exercisesList = exercisesList.concat(day.exercises);
                    } else {
                        exercisesList.push(day);
                    }
                });
            }
        });

        res.send({ 
            status: "ok", 
            workouts: exercisesList.length > 0 ? exercisesList : workouts, 
            user: { goal, activityLevel: difficulty, gender } 
        });
    } catch (error) {
        res.send({ status: "error", error: error.message });
    }
});

// Endpoint to handle onboarding submission from Step3.tsx
app.post("/user/onboarding", async (req, res) => {
    const { age, gender, height, weight, goal, activityLevel } = req.body;
    const email = req.headers.authorization;
    
    userPreferences.latest = { age, gender, height, weight, goal, activityLevel };

    try {
        if (email) {
            await User.findOneAndUpdate(
                { email },
                { $set: { Age: age, gender, height, Weight: weight, goal, activityLevel } }
            );
        }
        console.log("Received onboarding data:", req.body);
        res.send({ status: "ok", message: "Onboarding data saved successfully" });
    } catch (error) {
        res.send({ status: "error", data: error.message });
    }
});

app.post("/login-user", async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.send({ status: "error", error: "User Not found" });
        }
        if (password === user.password) {
            return res.send({ status: "ok", data: user.email });
        }
        res.send({ status: "error", error: "Invalid Password" });
    } catch (error) {
        res.send({ status: "error", error: "Something went wrong" });
    }
});

app.post("/google-login", async (req, res) => {
    const { idToken } = req.body;
    try {
        const ticket = await oAuth2Client.verifyIdToken({
            idToken: idToken,
            audience: "1013184129677-u89k76n85u1er38sea2vekkka0pita9m.apps.googleusercontent.com"
        });
        const payload = ticket.getPayload();
        const email = payload.email;
        const name = payload.name;

        // Check if user exists
        let user = await User.findOne({ email });
        if (!user) {
            // Create a new user if not exists
            user = await User.create({
                name: name,
                email: email,
                password: "", // No password for google accounts
            });
        }
        res.send({ status: "ok", data: user.email });
    } catch (error) {
        console.error("Google Auth Verification Error:", error);
        res.send({ status: "error", data: "Invalid Google Token" });
    }
});

app.post("/signup", async (req, res) => {
    const { name, mobile, email, password } = req.body;
    const OldUser = await User.findOne({ email: email });
    if (OldUser) {
        return res.send({ status: "error", data: "User already exists!!" });
    }
    try {
        await User.create({
            name: name,
            email: email,
            mobile: mobile,
            password,

        });
        res.send({ status: "ok", data: "User Created" });
    } catch (error) {
        res.send({ status: "error", data: error.message });

    }
})
app.listen(5001, () => {
    console.log("Node js server started.");
})
