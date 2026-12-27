import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import dbConnect from "./src/config/dbConnection.js";
import userRoute from "./src/routes/userRoute.js";
import authRoute from "./src/routes/authRoute.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || process.env.APP_PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Routes
app.get("/health", (req, res) => {
    res.status(200).json({ success: true, message: "CitizenWatch API is running" });
});
app.use("/api", userRoute);
app.use("/auth", authRoute);

// Fallback for unknown routes
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});

// Connect to DB, then start server
dbConnect()
    .then(() => {
        console.log("MongoDB connected");
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Database connection failed:", err.message);
        process.exit(1);
    });