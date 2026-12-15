
export function adminMiddleware(req, res, next) {
    // Comprobar que exista un usuario autenticado con rol administrador.
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            error: "No tenés permisos para realizar esta operación"
        });
    }

    return next();
}
