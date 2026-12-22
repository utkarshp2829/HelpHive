// Express recognises an error handler by its four parameters
function errorHandler(err, req, res, next) {
    console.error(err);

    res.status(500).json({
        success: false,
        message: "Something went wrong on the server"
    });
}

module.exports = errorHandler;
