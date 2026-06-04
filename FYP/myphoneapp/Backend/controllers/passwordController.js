const User = require("../models/User");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASSWORD
    }
});

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.send({ status: "error", error: "Email is required" });

        const user = await User.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            return res.send({ status: "error", error: "User not found with this email" });
        }

        // Generate a 6 digit code
        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        user.resetPasswordToken = resetCode;
        user.resetPasswordExpires = Date.now() + 3600000; // 1 hour from now
        await user.save();

        if (!process.env.EMAIL || !process.env.EMAIL_PASSWORD) {
            console.log("Email credentials missing in .env. Reset Code is:", resetCode);
            // In dev mode, if no email is configured, we can still proceed so user can test by looking at console
        } else {
            const mailOptions = {
                from: process.env.EMAIL,
                to: user.email,
                subject: 'Password Reset Code',
                text: `You requested a password reset. Your 6-digit reset code is: ${resetCode}\n\nThis code will expire in 1 hour.`
            };
            transporter.sendMail(mailOptions).catch(err => {
                console.error("Failed to send reset email:", err);
            });
        }

        res.send({ status: "ok", data: "Reset code sent to email" });
    } catch (error) {
        console.error("Forgot Password Error:", error);
        res.send({ status: "error", error: "Something went wrong" });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { email, code, newPassword } = req.body;
        if (!email || !code || !newPassword) {
            return res.send({ status: "error", error: "Missing required fields" });
        }

        const user = await User.findOne({ 
            email: email.trim().toLowerCase(),
            resetPasswordToken: code,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.send({ status: "error", error: "Invalid or expired reset code" });
        }

        const encryptedPassword = await bcrypt.hash(newPassword, 10);
        user.password = encryptedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.send({ status: "ok", data: "Password has been reset" });
    } catch (error) {
        console.error("Reset Password Error:", error);
        res.send({ status: "error", error: "Something went wrong" });
    }
};

module.exports = { forgotPassword, resetPassword };
