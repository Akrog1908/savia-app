const parametros = new URLSearchParams(window.location.search);
const clientId = parametros.get("id");

const tituloCliente = document.querySelector("#tituloCliente");
const descripcionCliente = document.querySelector("#descripcionCliente");
const contenedor = document.querySelector("#plantasCliente");
const mensaje = document.querySelector("#mensajeRelacion");
const select = document.querySelector("#plantaDisponible");
const botonAsignar = document.querySelector("#btnAsignar");

function mostrarMensaje(texto = "", tipo = "") {
    mensaje.textContent = texto;
    mensaje.className = `mensaje-api ${tipo}`;
}

function imagenPlanta(planta) {
    return planta.image || planta.img || "/images/plants/menta.webp";
}

async function leerRespuesta(respuesta) {
    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(datos.error || `Error HTTP ${respuesta.status}`);
    }

    return datos;
}

async function cargarCliente() {
    const respuesta = await fetch(`/api/clients/${encodeURIComponent(clientId)}`);
    const cliente = await leerRespuesta(respuesta);

    tituloCliente.textContent = cliente.name || "Cliente sin nombre";
    descripcionCliente.textContent = cliente.description || "Sin descripción.";
}

async function cargarPlantas() {
    contenedor.innerHTML = "<p>Cargando plantas...</p>";

    const respuesta = await fetch(
        `/api/clients/${encodeURIComponent(clientId)}/plants`
    );

    const plantas = await leerRespuesta(respuesta);

    contenedor.innerHTML = "";

    if (!Array.isArray(plantas) || plantas.length === 0) {
        contenedor.innerHTML = `
            <div class="estado-vacio">
                <h3>Este cliente todavía no tiene plantas.</h3>
                <p>Podés asociar una desde el selector de arriba.</p>
            </div>
        `;
        return;
    }

    plantas.forEach(planta => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "planta";

        const imagen = document.createElement("img");
        imagen.className = "imagen-planta";
        imagen.src = imagenPlanta(planta);
        imagen.alt = planta.common_name || "Planta";
        imagen.onerror = () => {
            imagen.onerror = null;
            imagen.src = "/images/plants/menta.webp";
        };

        const nombre = document.createElement("h3");
        nombre.textContent = planta.common_name || "Sin nombre";

        const cientifico = document.createElement("p");
        cientifico.textContent = planta.scientific_name || "";

        const acciones = document.createElement("div");
        acciones.className = "acciones-card";

        if (planta.slug) {
            const detalle = document.createElement("a");
            detalle.href = `/detalle.html?slug=${encodeURIComponent(planta.slug)}`;
            detalle.className = "boton-secundario boton-link";
            detalle.textContent = "Ver detalle";
            acciones.appendChild(detalle);
        }

        const quitar = document.createElement("button");
        quitar.type = "button";
        quitar.className = "boton-peligro";
        quitar.textContent = "Quitar relación";
        quitar.addEventListener("click", () => quitarPlanta(planta._id));
        acciones.appendChild(quitar);

        tarjeta.append(imagen, nombre, cientifico, acciones);
        contenedor.appendChild(tarjeta);
    });
}

async function cargarDisponibles() {
    select.innerHTML = "<option value=\"\">Cargando plantas...</option>";
    botonAsignar.disabled = true;

    const respuesta = await fetch("/api/clients/plants/unassigned");
    const plantas = await leerRespuesta(respuesta);

    select.innerHTML = "<option value=\"\">Seleccioná una planta sin cliente</option>";

    plantas.forEach(planta => {
        const option = document.createElement("option");
        option.value = String(planta._id);
        option.textContent = planta.common_name || planta.scientific_name || "Planta sin nombre";
        select.appendChild(option);
    });

    botonAsignar.disabled = plantas.length === 0;

    if (plantas.length === 0) {
        select.innerHTML = "<option value=\"\">No hay plantas disponibles</option>";
    }
}

async function asociarPlanta() {
    const plantId = select.value;

    if (!clientId) {
        mostrarMensaje("No se especificó el cliente.", "error");
        return;
    }

    if (!plantId) {
        mostrarMensaje("Seleccioná una planta.", "error");
        return;
    }

    botonAsignar.disabled = true;

    try {
        const respuesta = await fetch(
            `/api/clients/${encodeURIComponent(clientId)}/plants/${encodeURIComponent(plantId)}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        await leerRespuesta(respuesta);

        mostrarMensaje("Planta asociada correctamente.", "exito");

        await cargarPlantas();
        await cargarDisponibles();

    } catch (error) {
        console.error("Error asociando planta:", error);
        mostrarMensaje(error.message, "error");
        botonAsignar.disabled = false;
    }
}

async function quitarPlanta(plantId) {
    if (!confirm("¿Querés quitar esta planta de este cliente?")) return;

    try {
        const respuesta = await fetch(
            `/api/clients/${encodeURIComponent(clientId)}/plants/${encodeURIComponent(plantId)}`,
            { method: "DELETE" }
        );

        await leerRespuesta(respuesta);

        mostrarMensaje("Relación eliminada correctamente.", "exito");
        await cargarPlantas();
        await cargarDisponibles();

    } catch (error) {
        console.error("Error quitando planta:", error);
        mostrarMensaje(error.message, "error");
    }
}

async function iniciar() {
    if (!clientId) {
        contenedor.innerHTML = "<p>No se especificó ningún cliente.</p>";
        botonAsignar.disabled = true;
        return;
    }

    try {
        await cargarCliente();
        await cargarPlantas();
        await cargarDisponibles();
    } catch (error) {
        console.error("Error inicializando plantas del cliente:", error);
        mostrarMensaje(error.message, "error");
        contenedor.innerHTML = "<p>No se pudo cargar la información.</p>";
    }
}

botonAsignar.addEventListener("click", asociarPlanta);
iniciar();
