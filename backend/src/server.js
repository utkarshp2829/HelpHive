require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5001;

async function startServer() {
    try {
        await connectDB();
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }

    app.listen(PORT, (error) => {
        if (error) {
            throw error;
        }
        console.log(`HelpHive server running on port ${PORT}`);
    });
}

startServer();