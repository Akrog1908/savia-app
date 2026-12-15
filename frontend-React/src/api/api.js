
const API = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

console.log("API BASE CONFIGURADA:", API);

export async function request(path, options = {}) {
    const token = localStorage.getItem("savia_token");
    const isFormData = options.body instanceof FormData;

    const headers = {
        ...(options.body && !isFormData
            ? { "Content-Type": "application/json" }
            : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
    };

    const response = await fetch(`${API}${path}`, {
        ...options,
        headers
    });

    // Leer la respuesta como texto para evitar errores
    // cuando el servidor devuelve un cuerpo vacío.
    const text = await response.text();

    let data = {};

    if (text.trim()) {
        try {
            data = JSON.parse(text);
        } catch {
            throw new Error(
                `El servidor devolvió una respuesta inválida (HTTP ${response.status})`
            );
        }
    }

    if (!response.ok) {
        throw new Error(
            data.error || data.message || `Error ${response.status}`
        );
    }

    return data;
}

// =========================================
// PLANTAS DE LA WIKI
// =========================================

export const plantsApi = {
    list: () =>
        request("/plants"),

    bySlug: slug =>
        request(`/plants/slug/${encodeURIComponent(slug)}`),

    search: q =>
        request(`/plants/search?q=${encodeURIComponent(q)}`),

    create: data =>
        request("/plants", {
            method: "POST",
            body: JSON.stringify(data)
        }),

    update: (id, data) =>
        request(`/plants/${encodeURIComponent(id)}`, {
            method: "PUT",
            body: JSON.stringify(data)
        }),

    remove: id =>
        request(`/plants/${encodeURIComponent(id)}`, {
            method: "DELETE"
        })
};

// =========================================
// COLECCIÓN PERSONAL DE PLANTAS
// =========================================

export const myPlantsApi = {
    list: userId =>
        request(`/users/${userId}/plants`),

    add: plantId =>
        request("/users/me/plants", {
            method: "POST",
            body: JSON.stringify({ plantId })
        }),

    remove: plantId =>
        request(`/users/me/plants/${encodeURIComponent(plantId)}`, {
            method: "DELETE"
        })
};

// =========================================
// USUARIOS
// =========================================

export const usersApi = {
    list: () =>
        request("/users"),

    get: id =>
        request(`/users/${id}`),

    // Acepta JSON o FormData (fotografía de perfil).
    update: (id, data) =>
        request(`/users/${id}`, {
            method: "PUT",
            body: data instanceof FormData
                ? data
                : JSON.stringify(data)
        }),

    plants: id =>
        request(`/users/${id}/plants`),

    // Quitar una planta de la colección de otro usuario (administrador).
    removePlant: (userId, plantId) =>
        request(`/users/${userId}/plants/${encodeURIComponent(plantId)}`, {
            method: "DELETE"
        }),

    remove: id =>
        request(`/users/${id}`, {
            method: "DELETE"
        }),

    // Cambiar rol de usuario (administrador).
    changeRole: (id, role) =>
        request(`/users/${id}/role`, {
            method: "PATCH",
            body: JSON.stringify({ role })
        })
};

// =========================================
// CLIENTES ANTIGUOS
// Se conservan temporalmente.
// =========================================

export const clientsApi = {
    list: () =>
        request("/clients"),

    create: data =>
        request("/clients", {
            method: "POST",
            body: JSON.stringify(data)
        }),

    update: (id, data) =>
        request(`/clients/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
        }),

    remove: id =>
        request(`/clients/${id}`, {
            method: "DELETE"
        }),

    get: id =>
        request(`/clients/${id}`),

    plants: id =>
        request(`/clients/${id}/plants`),

    unassigned: () =>
        request("/clients/plants/unassigned"),

    assign: (clientId, plantId) =>
        request(`/clients/${clientId}/plants/${plantId}`, {
            method: "PUT"
        }),

    unassign: (clientId, plantId) =>
        request(`/clients/${clientId}/plants/${plantId}`, {
            method: "DELETE"
        })
};
