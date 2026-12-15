const contenedor = document.querySelector("#clientes");
const mensaje = document.querySelector("#mensajeClientes");
const modal = document.querySelector("#modalCliente");
const formulario = document.querySelector("#formCliente");
const btnNuevo = document.querySelector("#btnNuevoCliente");
const btnCerrar = document.querySelector("#cerrarModal");
const btnCancelar = document.querySelector("#cancelarModal");
const tituloModal = document.querySelector("#tituloModalCliente");
const subtituloModal = document.querySelector("#subtituloModalCliente");
const clienteId = document.querySelector("#clienteId");
const clienteNombre = document.querySelector("#clienteNombre");
const clienteDescripcion = document.querySelector("#clienteDescripcion");
const clienteImagen = document.querySelector("#clienteImagen");

function mostrarMensaje(texto = "", tipo = "") {
    mensaje.textContent = texto;
    mensaje.className = `mensaje-api ${tipo}`;
}

async function cargarClientes() {
    contenedor.innerHTML = "<p>Cargando clientes...</p>";

    try {
        const respuesta = await fetch("/api/clients");
        if (!respuesta.ok) throw new Error("No se pudieron obtener los clientes");

        const clientes = await respuesta.json();
        mostrarClientes(clientes);
    } catch (error) {
        console.error(error);
        contenedor.innerHTML = "<p>No se pudieron cargar los clientes.</p>";
        mostrarMensaje(error.message, "error");
    }
}

function mostrarClientes(clientes) {
    contenedor.innerHTML = "";

    if (!Array.isArray(clientes) || clientes.length === 0) {
        contenedor.innerHTML = `
            <div class="estado-vacio">
                <h3>No hay clientes todavía</h3>
                <p>Creá el primero con el botón "Nuevo cliente".</p>
            </div>
        `;
        return;
    }

    clientes.forEach(cliente => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "cliente-card";

        const imagen = document.createElement("img");
        imagen.src = cliente.img || "/images/plants/menta.webp";
        imagen.alt = cliente.name || "Cliente";
        imagen.onerror = () => { imagen.src = "/images/plants/menta.webp"; };

        const contenido = document.createElement("div");
        contenido.className = "cliente-card-contenido";

        const nombre = document.createElement("h3");
        nombre.textContent = cliente.name || "Cliente sin nombre";

        const descripcion = document.createElement("p");
        descripcion.textContent = cliente.description || "Sin descripción.";

        const acciones = document.createElement("div");
        acciones.className = "acciones-card";

        const ver = document.createElement("a");
        ver.className = "boton-secundario boton-link";
        ver.href = `/plantas-cliente.html?id=${encodeURIComponent(cliente._id)}`;
        ver.textContent = "Ver plantas";

        const editar = document.createElement("button");
        editar.className = "boton-secundario";
        editar.textContent = "Editar";
        editar.addEventListener("click", () => abrirEditar(cliente));

        const eliminar = document.createElement("button");
        eliminar.className = "boton-peligro";
        eliminar.textContent = "Eliminar";
        eliminar.addEventListener("click", () => eliminarCliente(cliente._id));

        acciones.append(ver, editar, eliminar);
        contenido.append(nombre, descripcion, acciones);
        tarjeta.append(imagen, contenido);
        contenedor.appendChild(tarjeta);
    });
}

function abrirNuevo() {
    formulario.reset();
    clienteId.value = "";
    tituloModal.textContent = "NUEVO CLIENTE";
    subtituloModal.textContent = "Crear cliente";
    abrirModal();
}

function abrirEditar(cliente) {
    clienteId.value = cliente._id;
    clienteNombre.value = cliente.name || "";
    clienteDescripcion.value = cliente.description || "";
    clienteImagen.value = cliente.img || "";
    tituloModal.textContent = "EDITAR CLIENTE";
    subtituloModal.textContent = "Modificar cliente";
    abrirModal();
}

function abrirModal() {
    modal.classList.remove("oculto");
    modal.setAttribute("aria-hidden", "false");
    clienteNombre.focus();
}

function cerrarModal() {
    modal.classList.add("oculto");
    modal.setAttribute("aria-hidden", "true");
}

async function guardarCliente(evento) {
    evento.preventDefault();

    const id = clienteId.value;
    const datos = {
        name: clienteNombre.value.trim(),
        description: clienteDescripcion.value.trim(),
        img: clienteImagen.value.trim()
    };

    const metodo = id ? "PUT" : "POST";
    const url = id ? `/api/clients/${encodeURIComponent(id)}` : "/api/clients";

    try {
        const respuesta = await fetch(url, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();
        if (!respuesta.ok) throw new Error(resultado.error || "No se pudo guardar el cliente");

        cerrarModal();
        mostrarMensaje(id ? "Cliente modificado correctamente." : "Cliente creado correctamente.", "exito");
        await cargarClientes();
    } catch (error) {
        console.error(error);
        mostrarMensaje(error.message, "error");
    }
}

async function eliminarCliente(id) {
    const confirmar = confirm("¿Querés eliminar este cliente? Las plantas no se eliminarán.");
    if (!confirmar) return;

    try {
        const respuesta = await fetch(`/api/clients/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

        const resultado = await respuesta.json();
        if (!respuesta.ok) throw new Error(resultado.error || "No se pudo eliminar el cliente");

        mostrarMensaje("Cliente eliminado correctamente.", "exito");
        await cargarClientes();
    } catch (error) {
        console.error(error);
        mostrarMensaje(error.message, "error");
    }
}

btnNuevo.addEventListener("click", abrirNuevo);
btnCerrar.addEventListener("click", cerrarModal);
btnCancelar.addEventListener("click", cerrarModal);
formulario.addEventListener("submit", guardarCliente);

modal.addEventListener("click", evento => {
    if (evento.target === modal) cerrarModal();
});

cargarClientes();
