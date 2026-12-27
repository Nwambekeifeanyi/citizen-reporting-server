import jwt from "jsonwebtoken";
import { regDate, time } from "../middlewares/date.js";
import User from "../models/user.js";
import nodemailer from "nodemailer";
import crypto from "crypto";
import bcrypt from "bcrypt";



export default {




userRegistration: async (req, res) => {
  try {
    const name = (req.body?.name || "").trim();
    const email = (req.body?.email || "").trim().toLowerCase();
    const password = req.body?.password || "";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email, and password are required."
      });
    }

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    if (password.length < 4) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 4 characters long."
      });
    }

    const isRegistered = await User.findOne({ email });
    if (isRegistered) {
      return res.status(409).json({
        success: false,
        message: "This email address is already registered."
      });
    }

    // Split full name safely in case your User schema uses first_name / last_name
    const nameParts = name.split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ") || firstName;

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const registeredUser = await User.create({
      name,
      first_name: firstName,
      last_name: lastName,
      email,
      password: password,
      regDate: new Date()
    });

    const secret = process.env.TOKEN_SECRET || process.env.JWT_SECRET;
    const token = jwt.sign({ id: registeredUser._id }, secret, { expiresIn: "7d" });

    res.cookie("jwt", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 5000 * 60 * 60
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully!",
      token,
      user: {
        _id: registeredUser._id,
        name: registeredUser.name || name,
        email: registeredUser.email
      }
    });
  } catch (error) {
    console.error("User registration error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during registration.",
      error: error.message
    });
  }
},


userLogin: async (req, res) => {
  try {
    const email = (req.body?.email || "").trim().toLowerCase();
    const password = req.body?.password || "";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    const user = await User.login(email, password);
    const secret = process.env.TOKEN_SECRET || process.env.JWT_SECRET;
    const token = jwt.sign({ id: user._id }, secret, { expiresIn: "7d" });

    res.cookie("jwt", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 5000 * 60 * 60
    });

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name || "Citizen"}!`,
      token,
      user: {
        _id: user._id,
        name: user.name || "",
        email: user.email
      }
    });
  } catch (error) {
    const msg = error?.message || "Invalid email or password.";
    const isAuthError = /invalid|password|email|not found|credentials/i.test(msg);

    return res.status(isAuthError ? 401 : 500).json({
      success: false,
      message: isAuthError ? "Invalid email or password." : "Login failed. Please try again.",
      error: msg
    });
  }
},


};
