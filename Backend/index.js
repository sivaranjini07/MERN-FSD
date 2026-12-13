
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");

dotenv.config();

const connectDB = require("./config/db");

const authRoute = require("./routes/authRoute");
const userRoute = require("./routes/userRoute");

const {
    errorMiddleware,
    notFoundMiddleware
} = require("./middleware/errorMiddleware");

const app = express();

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in .env");
}


app.use(cors());
app.use(express.json());
app.use(cookieParser());


app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running successfully"
    });
});


app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error(
            "Failed to start server:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
