require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const errorHandler = require("./middlewares/errorHandler");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const workoutRoutes = require("./routes/workoutRoutes");
const nutritionRoutes = require("./routes/nutritionRoutes");
const foodRoutes = require("./routes/foodRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");

// Initialize the daily missed-workout email scheduler
require("./services/emailScheduler");

const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(express.json());
app.use(cors());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: "Too many requests from this IP, please try again later."
});
app.use(limiter);

// Routes
app.get("/", (req, res) => {
    res.send({ status: "started" });
});

app.use(authRoutes);
app.use(userRoutes);
app.use(workoutRoutes);
app.use(nutritionRoutes);
app.use(foodRoutes);
app.use(chatbotRoutes);
// Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Node js server started on port ${PORT}.`);
});
