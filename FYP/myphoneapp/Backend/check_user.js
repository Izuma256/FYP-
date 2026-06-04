const mongoose = require("mongoose");

const MONGO_URI = "mongodb+srv://Izuma:admin@healthymind.y0u6smr.mongodb.net/healthymind?retryWrites=true&w=majority";

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    goal: String,
    activityLevel: String,
    onboardingCompleted: Boolean,
  },
  { collection: "UserInfo" }
);

const NutritionSchema = new mongoose.Schema({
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

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to DB");
  
  const User = mongoose.model("UserInfo", UserSchema);
  const Nutrition = mongoose.model("NutritionInfo", NutritionSchema);
  
  const user = await User.findOne({ email: /kchardik5/i });
  console.log("User details found:", user);
  
  const allNutrition = await Nutrition.find({});
  console.log("All Nutrition plans count:", allNutrition.length);
  if (allNutrition.length > 0) {
     console.log("All meal plans:");
     allNutrition.forEach(p => {
       console.log(`Plan ID: ${p.diet_id}, Goal: ${p.goal}, Difficulty: ${p.difficulty}`);
       console.log("Meal Plan keys/values:", JSON.stringify(p.meal_plan, null, 2));
     });
  }
  
  await mongoose.disconnect();
}

main().catch(console.error);
