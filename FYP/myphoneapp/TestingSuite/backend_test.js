/**
 * Healthy Mind AI - Integration Test Suite
 * Location: myphoneapp/TestingSuite/backend_test.js
 * 
 * Purpose:
 * Sequentially tests every single Express Backend route (Auth, Onboarding, Workouts, 
 * Chatbot, Food Scanning) using the mock frontend client. Then, connects directly 
 * to MongoDB Atlas to erase the test footprints and keep the database clean.
 */

const path = require("path");

// Dynamically resolve mongoose and other dependencies from the Backend directory
module.paths.push(path.resolve(__dirname, "../Backend/node_modules"));

const mongoose = require("mongoose");


// 1. Load Backend Environment Variables (.env)
const envPath = path.resolve(__dirname, "../Backend/.env");
require("dotenv").config({ path: envPath });

const { HealthyMindAPI, mockAsyncStorage } = require("./mock_frontend_client");

// Mongoose models for direct database cleanup
const User = require("../Backend/models/User");
const WorkoutHistory = require("../Backend/models/WorkoutHistory");
const FoodHistory = require("../Backend/models/FoodHistory");
const FoodScanHistory = require("../Backend/models/FoodScanHistory");

const TEST_EMAIL = "report_test_user@example.com";
const TEST_NAME = "FYP Test User";
const TEST_PASSWORD = "testpass12345";
const TEST_MOBILE = "9876543210";

// Stores test results for the report generator
const testResults = [];

function logTestStep(id, description, success, details = "") {
    const verdict = success ? "✅ PASSED" : "❌ FAILED";
    console.log(`[TEST-${id}] ${description.padEnd(55)} | ${verdict}`);
    if (details) {
        console.log(`         👉 Info: ${JSON.stringify(details).slice(0, 120)}...`);
    }
    testResults.push({
        id,
        description,
        status: success ? "PASSED" : "FAILED",
        details: typeof details === "object" ? JSON.stringify(details, null, 2) : String(details)
    });
}

async function runTests() {
    console.log("\n========================================================");
    console.log("   HEALTHY MIND AI INTEGRATION TEST SUITE RUNNER        ");
    console.log("========================================================\n");
    console.log(`Target Backend: http://localhost:5001`);
    console.log(`Test Profile:   ${TEST_EMAIL}\n`);

    // --- TEST 1: Ping Server ---
    try {
        const pingResponse = await fetch("http://localhost:5001/");
        const pingData = await pingResponse.json();
        if (pingData && pingData.status === "started") {
            logTestStep("01", "Server Ping & Status Route", true, pingData);
        } else {
            logTestStep("01", "Server Ping & Status Route", false, "Unexpected server response");
        }
    } catch (err) {
        logTestStep("01", "Server Ping & Status Route", false, `Failed to connect: ${err.message}`);
        console.log("\n🚨 CRITICAL ERROR: Backend server is not running on port 5001. Please start it first!");
        process.exit(1);
    }

    // --- TEST 2: Signup ---
    try {
        // Pre-emptive database cleanup before signup in case a previous crashed run left data
        await connectDB();
        await cleanDatabase(false);
        await mongoose.disconnect();

        const signupRes = await HealthyMindAPI.auth.signup(TEST_NAME, TEST_EMAIL, TEST_PASSWORD, TEST_MOBILE);
        if (signupRes.status === "ok" && signupRes.data) {
            logTestStep("02", "User Authentication - Signup", true, { tokenReceived: !!signupRes.data });
        } else {
            logTestStep("02", "User Authentication - Signup", false, signupRes.error || signupRes);
        }
    } catch (err) {
        logTestStep("02", "User Authentication - Signup", false, err.message);
    }

    // --- TEST 3: Login ---
    try {
        // Clear token from storage to ensure login actually fetches a fresh one
        await mockAsyncStorage.removeItem("userToken");
        const loginRes = await HealthyMindAPI.auth.login(TEST_EMAIL, TEST_PASSWORD);
        if (loginRes.status === "ok" && loginRes.data) {
            logTestStep("03", "User Authentication - Login (Fetch JWT)", true, { tokenSaved: !!loginRes.data });
        } else {
            logTestStep("03", "User Authentication - Login (Fetch JWT)", false, loginRes.error || loginRes);
        }
    } catch (err) {
        logTestStep("03", "User Authentication - Login (Fetch JWT)", false, err.message);
    }

    // --- TEST 4: Submit Onboarding ---
    try {
        const onboardingData = {
            age: 26,
            gender: "female",
            height: "172cm",
            weight: 65,
            goal: "build muscle",
            activityLevel: "intermediate"
        };
        const onboardingRes = await HealthyMindAPI.user.submitOnboarding(onboardingData);
        if (onboardingRes.status === "ok") {
            logTestStep("04", "Submit Onboarding Survey Preferences", true, onboardingRes.message);
        } else {
            logTestStep("04", "Submit Onboarding Survey Preferences", false, onboardingRes.error || onboardingRes);
        }
    } catch (err) {
        logTestStep("04", "Submit Onboarding Survey Preferences", false, err.message);
    }

    // --- TEST 5: Get Profile Data ---
    try {
        const profileRes = await HealthyMindAPI.user.getProfile();
        if (profileRes.status === "ok" && profileRes.data) {
            const data = profileRes.data;
            const matches = data.email === TEST_EMAIL && data.goal === "build muscle" && data.Age === 26;
            logTestStep("05", "Verify Stored User Profile Details", matches, {
                retrievedEmail: data.email,
                retrievedGoal: data.goal,
                retrievedAge: data.Age
            });
        } else {
            logTestStep("05", "Verify Stored User Profile Details", false, profileRes.error || profileRes);
        }
    } catch (err) {
        logTestStep("05", "Verify Stored User Profile Details", false, err.message);
    }

    // --- TEST 6: Fetch Workout Recommendations ---
    try {
        const workoutRes = await HealthyMindAPI.workouts.getRecommendedWorkouts();
        if (workoutRes.status === "ok" && Array.isArray(workoutRes.workouts)) {
            logTestStep("06", "Fetch Customized AI Workout Plan", true, {
                workoutsCount: workoutRes.workouts.length,
                matchedGoal: workoutRes.user.goal,
                matchedDifficulty: workoutRes.user.activityLevel
            });
        } else {
            logTestStep("06", "Fetch Customized AI Workout Plan", false, workoutRes.error || workoutRes);
        }
    } catch (err) {
        logTestStep("06", "Fetch Customized AI Workout Plan", false, err.message);
    }

    // --- TEST 7: Log Workout Completion ---
    try {
        const todayStr = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
        const completeRes = await HealthyMindAPI.workouts.logWorkoutCompletion(todayStr, "completed");
        if (completeRes.status === "ok" && completeRes.data) {
            logTestStep("07", "Log Daily Workout Completion", true, {
                loggedDate: completeRes.data.date,
                loggedStatus: completeRes.data.status
            });
        } else {
            logTestStep("07", "Log Daily Workout Completion", false, completeRes.error || completeRes);
        }
    } catch (err) {
        logTestStep("07", "Log Daily Workout Completion", false, err.message);
    }

    // --- TEST 8: Fetch Workout History ---
    try {
        const historyRes = await HealthyMindAPI.workouts.getWorkoutHistory();
        if (historyRes.status === "ok" && historyRes.data) {
            const todayStr = new Date().toISOString().split("T")[0];
            const isLogged = historyRes.data[todayStr] === "completed";
            logTestStep("08", "Verify Sync'd Workout History Logs", isLogged, historyRes.data);
        } else {
            logTestStep("08", "Verify Sync'd Workout History Logs", false, historyRes.error || historyRes);
        }
    } catch (err) {
        logTestStep("08", "Verify Sync'd Workout History Logs", false, err.message);
    }

    // --- TEST 9: Chatbot API Interaction ---
    try {
        const chatRes = await HealthyMindAPI.chatbot.sendMessage("Hi! Can you give me a 1-sentence motivation for working out today?");
        if (chatRes.status === "ok" && chatRes.data) {
            logTestStep("09", "AI Chatbot Communication (Gemini Integration)", true, {
                responsePreview: chatRes.data
            });
        } else {
            logTestStep("09", "AI Chatbot Communication (Gemini Integration)", false, chatRes.error || chatRes);
        }
    } catch (err) {
        logTestStep("09", "AI Chatbot Communication (Gemini Integration)", false, err.message);
    }

    // --- TEST 10: Food & Nutrition Analysis ---
    let parsedMacros = null;
    try {
        const mealStr = "2 scrambled eggs and 1 slice of whole wheat toast";
        const nutritionRes = await HealthyMindAPI.nutrition.analyzeTextMeal(mealStr);
        if (nutritionRes.status === "ok" && nutritionRes.data) {
            parsedMacros = nutritionRes.data;
            logTestStep("10", "AI Food Nutrition Analysis (Gemini Integration)", true, {
                inferredFood: parsedMacros.foodName,
                calories: parsedMacros.calories,
                protein: parsedMacros.protein,
                carbs: parsedMacros.carbs,
                fats: parsedMacros.fats
            });
        } else {
            logTestStep("10", "AI Food Nutrition Analysis (Gemini Integration)", false, nutritionRes.error || nutritionRes);
        }
    } catch (err) {
        logTestStep("10", "AI Food Nutrition Analysis (Gemini Integration)", false, err.message);
    }

    // --- TEST 11: Log Scanned Meal ---
    try {
        if (parsedMacros) {
            const logRes = await HealthyMindAPI.nutrition.logScannedMeal(parsedMacros);
            if (logRes.status === "ok" && logRes.data) {
                logTestStep("11", "Log Ingested Meal to Tracker", true, {
                    foodLogged: logRes.data.foodName,
                    caloriesLogged: logRes.data.calories
                });
            } else {
                logTestStep("11", "Log Ingested Meal to Tracker", false, logRes.error || logRes);
            }
        } else {
            logTestStep("11", "Log Ingested Meal to Tracker", false, "Skipped due to Test 10 failure");
        }
    } catch (err) {
        logTestStep("11", "Log Ingested Meal to Tracker", false, err.message);
    }

    // --- TEST 12: Fetch Today's Food Logs ---
    try {
        const foodHistoryRes = await HealthyMindAPI.nutrition.getTodayNutritionHistory();
        if (foodHistoryRes.status === "ok" && Array.isArray(foodHistoryRes.data)) {
            const isFound = foodHistoryRes.data.length > 0;
            logTestStep("12", "Fetch Daily Nutritional Progress Logs", isFound, {
                itemsLoggedToday: foodHistoryRes.data.length,
                latestItem: foodHistoryRes.data[0]?.foodName
            });
        } else {
            logTestStep("12", "Fetch Daily Nutritional Progress Logs", false, foodHistoryRes.error || foodHistoryRes);
        }
    } catch (err) {
        logTestStep("12", "Fetch Daily Nutritional Progress Logs", false, err.message);
    }

    // --- TEARDOWN & CLEANUP ---
    console.log("\n🧹 Connecting to MongoDB to perform database teardown and clean up test records...");
    try {
        await connectDB();
        await cleanDatabase(true);
        logTestStep("13", "Database Cleanup & Footprint Teardown", true, "All test records successfully deleted from Atlas MongoDB clusters.");
    } catch (err) {
        logTestStep("13", "Database Cleanup & Footprint Teardown", false, err.message);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 Disconnected from MongoDB Atlas cleanly.");
    }

    console.log("\n========================================================");
    console.log("                TEST RUN COMPLETED                      ");
    console.log("========================================================\n");

    return testResults;
}

// Helper to connect to MongoDB Atlas
async function connectDB() {
    if (mongoose.connection.readyState === 1) return;
    const dbUri = process.env.MONGO_URI;
    if (!dbUri) {
        throw new Error("MONGO_URI not specified in env configurations");
    }
    await mongoose.connect(dbUri);
}

// Helper to purge the test email data from all collections
async function cleanDatabase(logProgress) {
    if (logProgress) console.log(`   Deleting User document matching email "${TEST_EMAIL}"...`);
    await User.deleteMany({ email: TEST_EMAIL });

    if (logProgress) console.log(`   Deleting WorkoutHistory records matching userId "${TEST_EMAIL}"...`);
    await WorkoutHistory.deleteMany({ userId: TEST_EMAIL });

    if (logProgress) console.log(`   Deleting FoodHistory records matching userId "${TEST_EMAIL}"...`);
    await FoodHistory.deleteMany({ userId: TEST_EMAIL });

    if (logProgress) console.log(`   Deleting FoodScanHistory records matching userId "${TEST_EMAIL}"...`);
    await FoodScanHistory.deleteMany({ userId: TEST_EMAIL });

    if (logProgress) console.log("✨ MongoDB database cleanup successfully finished!");
}

// Export or Run immediately if executed directly
if (require.main === module) {
    runTests()
        .then(() => process.exit(0))
        .catch((err) => {
            console.error("Fatal Test Suite Error:", err);
            process.exit(1);
        });
} else {
    module.exports = { runTests };
}
