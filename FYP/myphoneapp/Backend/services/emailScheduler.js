const cron = require("node-cron");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const WorkoutHistory = require("../models/WorkoutHistory");

// Create the email transporter using environment credentials
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASSWORD,
    },
});

// Personalized motivating email templates
const templates = [
    {
        subject: "Why are you skipping me? 🥺",
        text: (name) => `Hi ${name || "there"},\n\nWhy are you skipping me? Your muscles are waiting for you! Don't break your streak. Let's get back to it today!\n\nBest,\nYour AI Fitness Coach`
    },
    {
        subject: "Rome wasn't built in a day 🏛️",
        text: (name) => `Hi ${name || "there"},\n\nRemember, Rome wasn't built in a day, and neither is your dream physique! Consistency is key. Make sure you don't miss today's session!\n\nBest,\nYour AI Fitness Coach`
    },
    {
        subject: "Work hard so you can live longer! 💪",
        text: (name) => `Hi ${name || "there"},\n\nWork hard so you can live longer! Exercise is the best investment in your future self. Let's crush today's workout!\n\nBest,\nYour AI Fitness Coach`
    }
];

// Main check function
const checkAndSendMissedWorkoutEmails = async (bypassRestDay = false) => {
    console.log("[EmailScheduler] Starting check for missed workouts...");
    
    // Check if email credentials are set
    if (!process.env.EMAIL || !process.env.EMAIL_PASSWORD) {
        console.warn("[EmailScheduler] Warning: EMAIL or EMAIL_PASSWORD not configured in .env. Skipping email sending.");
        return { success: false, reason: "Credentials not configured in .env" };
    }

    try {
        // Calculate yesterday's date in YYYY-MM-DD format
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        const yesterdayDayIndex = yesterday.getDay(); // 0 is Sunday, 5 is Friday, 6 is Saturday
        const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
        
        // Skip check if yesterday was a rest day (Friday/Saturday) unless bypassed
        const isRestDay = yesterdayDayIndex === 5 || yesterdayDayIndex === 6;
        if (isRestDay && !bypassRestDay) {
            console.log(`[EmailScheduler] Yesterday (${yesterdayStr}) was a rest day. Skipping notification email.`);
            return { success: true, message: "Skipped because yesterday was a rest day" };
        }

        // Get all users with valid email addresses
        const users = await User.find({ email: { $exists: true, $ne: "" } });
        console.log(`[EmailScheduler] Found ${users.length} users to check.`);

        let sentCount = 0;
        let skipCount = 0;

        for (const user of users) {
            // Check if the user has a completed workout history for yesterday
            const history = await WorkoutHistory.findOne({
                userId: user.email,
                date: yesterdayStr,
                status: "completed"
            });

            if (!history) {
                // No completed workout found for yesterday -> User missed it!
                console.log(`[EmailScheduler] User ${user.email} missed their workout on ${yesterdayStr}. Sending email.`);
                
                // Select a random template
                const template = templates[Math.floor(Math.random() * templates.length)];
                
                const mailOptions = {
                    from: process.env.EMAIL,
                    to: user.email,
                    subject: template.subject,
                    text: template.text(user.name)
                };

                await transporter.sendMail(mailOptions);
                sentCount++;
            } else {
                console.log(`[EmailScheduler] User ${user.email} completed their workout on ${yesterdayStr}. No email needed.`);
                skipCount++;
            }
        }

        console.log(`[EmailScheduler] Finished. Sent: ${sentCount}, Completed/Skipped: ${skipCount}`);
        return { success: true, sentCount, skipCount };
    } catch (error) {
        console.error("[EmailScheduler] Error checking/sending missed workout emails:", error);
        return { success: false, error: error.message };
    }
};

// Schedule the task for exactly 11:00 AM every day
// Syntax: '0 11 * * *' (Minute 0, Hour 11, Any day of month, Any month, Any day of week)
const timezone = process.env.TIMEZONE || "Asia/Kathmandu";
cron.schedule("40 11 * * *", () => {
    console.log("[EmailScheduler] Triggering scheduled daily check at 11:40 AM...");
    checkAndSendMissedWorkoutEmails();
}, {
    scheduled: true,
    timezone: timezone
});

console.log(`[EmailScheduler] Daily missed workout email scheduler initialized for 11:40 AM (Timezone: ${timezone}).`);

module.exports = {
    checkAndSendMissedWorkoutEmails
};
