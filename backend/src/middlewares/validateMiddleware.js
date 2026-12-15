
export function validateMiddleware(validator) {
    return function (req, res, next) {
        try {
            const error = validator(req.body);

            if (error) {
                return res.status(400).json({
                    error: "Error de validación",
                    details: Array.isArray(error) ? error : [error]
                });
            }

            next();

        } catch (error) {
            next(error);
        }
    };
}
