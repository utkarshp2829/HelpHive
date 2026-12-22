require("dotenv").config();

const app = require("./app");

const PORT = process.env.PORT || 5001;

app.listen(PORT, (error) => {
    if (error) {
        throw error;
    }
    console.log(`HelpHive server running on port ${PORT}`);
});