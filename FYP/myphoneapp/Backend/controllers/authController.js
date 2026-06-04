const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (email, id) => {
    return jwt.sign({ email, id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

const isBcryptHash = (password) =>
    typeof password === "string" && /^\$2[aby]\$/.test(password);

const normalizeEmail = (email) =>
    typeof email === "string" ? email.trim().toLowerCase() : "";

const findUserByEmail = async (email) => {
    const normalized = normalizeEmail(email);
    if (!normalized) return null;

    let user = await User.findOne({ email: normalized });
    if (user) return user;

    return User.findOne({
        email: { $regex: new RegExp(`^${normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });
};

const signup = async (req, res, next) => {
    try {
        const { name, mobile, password } = req.body;
        const email = normalizeEmail(req.body.email);
        const oldUser = await findUserByEmail(email);

        if (oldUser) {
            return res.status(400).send({ status: "error", error: "User already exists!!" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            name,
            email,
            mobile,
            password: hashedPassword,
        });

        const token = generateToken(newUser.email, newUser._id);
        res.send({ status: "ok", data: token }); // Replace sending email with token
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { password } = req.body;
        const email = normalizeEmail(req.body.email);
        const user = await findUserByEmail(email);

        if (!user) {
            return res.status(400).send({
                status: "error",
                error: "No account found with this email. Please sign up first.",
            });
        }

        if (!user.password || user.password === "") {
            return res.status(400).send({
                status: "error",
                error: "This account uses Google sign-in. Tap Log In with Google instead.",
            });
        }

        let isMatch = false;
        if (isBcryptHash(user.password)) {
            isMatch = await bcrypt.compare(password, user.password);
        } else if (user.password) {
            isMatch = user.password === password;
            if (isMatch) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(password, salt);
                await user.save();
            }
        }

        if (isMatch) {
            const token = generateToken(user.email, user._id);
            return res.send({ status: "ok", data: token });
        }

        res.status(400).send({ status: "error", error: "Incorrect password. Please try again." });
    } catch (error) {
        next(error);
    }
};

const googleLogin = async (req, res, next) => {
    try {
        const { idToken } = req.body;
        const ticket = await googleClient.verifyIdToken({
            idToken: idToken,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        const payload = ticket.getPayload();
        const email = normalizeEmail(payload.email);
        const name = payload.name;

        let user = await findUserByEmail(email);
        if (!user) {
            user = await User.create({
                name: name,
                email: email,
                password: "", // No password for google accounts
            });
        }
        
        const token = generateToken(user.email, user._id);
        res.send({ status: "ok", data: token });
    } catch (error) {
        next(error);
    }
};

module.exports = { signup, login, googleLogin };
