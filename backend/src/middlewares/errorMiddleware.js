
export function errorMiddleware(error, req, res, next) {
    console.error("Error del servidor:", error);

    if (res.headersSent) {
        return next(error);
    }

    const status = error.status || error.statusCode || 500;

    res.status(status).json({
        error: status >= 500
            ? "Error interno del servidor"
            : error.message
    });
}
