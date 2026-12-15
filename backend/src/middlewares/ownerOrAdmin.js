
// Comprueba que el usuario sea propietario o administrador.
export function ownerOrAdmin(req, res, next) {
    // Verificar que exista un usuario autenticado.
    if (!req.user) {
        return res.status(401).json({
            error: "Debés iniciar sesión"
        });
    }

    const isOwner = req.user.id === req.params.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
        return res.status(403).json({
            error: "No tenés permisos para acceder a este usuario"
        });
    }

    return next();
}
