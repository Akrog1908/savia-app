const contenedorPlantas = document.querySelector("#plantas");
const inputBusqueda = document.querySelector("#busqueda");
const botonBuscar = document.querySelector("#btnBuscar");
const tituloPlantas = document.querySelector("#tituloPlantas");


// ==========================================
// CARGAR TODAS LAS PLANTAS
// ==========================================

async function cargarPlantas() {

    try {

        contenedorPlantas.innerHTML =
            "<p>Cargando plantas...</p>";

        const respuesta =
            await fetch("/api/plants");

        if (!respuesta.ok) {

            throw new Error(
                "No se pudieron obtener las plantas"
            );

        }

        const plantas =
            await respuesta.json();

        mostrarPlantas(plantas);

        tituloPlantas.textContent =
            "Todas las plantas";

    } catch (error) {

        console.error(
            "Error al cargar plantas:",
            error
        );

        contenedorPlantas.innerHTML =
            "<p>No se pudieron cargar las plantas.</p>";

    }

}


// ==========================================
// BUSCAR PLANTAS
// ==========================================

async function buscarPlantas() {

    const termino =
        inputBusqueda.value.trim();

    if (termino === "") {

        cargarPlantas();

        return;
    }

    try {

        contenedorPlantas.innerHTML =
            "<p>Buscando plantas...</p>";

        const respuesta = await fetch(
            `/api/plants/search?q=${encodeURIComponent(termino)}`
        );

        if (!respuesta.ok) {

            throw new Error(
                "No se pudo realizar la búsqueda"
            );

        }

        const datos =
            await respuesta.json();

        const plantas =
            Array.isArray(datos)
                ? datos
                : datos.resultados || [];

        mostrarPlantas(plantas);

        tituloPlantas.textContent =
            `Resultados para: "${termino}"`;

    } catch (error) {

        console.error(
            "Error al buscar plantas:",
            error
        );

        contenedorPlantas.innerHTML =
            "<p>Error al realizar la búsqueda.</p>";

    }

}


// ==========================================
// FILTRAR POR CATEGORÍA
// ==========================================

async function cargarPorCategoria(categoria) {

    try {

        contenedorPlantas.innerHTML =
            "<p>Cargando plantas...</p>";

        const respuesta = await fetch(
            `/api/plants?category=${encodeURIComponent(categoria)}`
        );

        if (!respuesta.ok) {

            throw new Error(
                "No se pudieron cargar las plantas"
            );

        }

        const plantas =
            await respuesta.json();

        mostrarPlantas(plantas);

        tituloPlantas.textContent =
            `Plantas: ${categoria}`;

    } catch (error) {

        console.error(
            "Error al cargar categoría:",
            error
        );

        contenedorPlantas.innerHTML =
            "<p>Error al cargar las plantas.</p>";

    }

}


// ==========================================
// MOSTRAR PLANTAS
// ==========================================

function mostrarPlantas(plantas) {

    contenedorPlantas.innerHTML = "";

    if (
        !Array.isArray(plantas) ||
        plantas.length === 0
    ) {

        contenedorPlantas.innerHTML =
            "<p>No encontramos plantas.</p>";

        return;
    }


    plantas.forEach(planta => {

        const tarjeta =
            document.createElement("article");

        tarjeta.classList.add("planta");


        // ==================================
        // CLIC EN LA TARJETA
        // ==================================

        tarjeta.addEventListener(
            "click",
            () => {

                if (planta.slug) {

                    window.location.href =
                        `/detalle.html?slug=${encodeURIComponent(planta.slug)}`;

                }

            }
        );


        // ==================================
        // IMAGEN
        // ==================================

        if (planta.image || planta.img) {

            const imagen =
                document.createElement("img");

            imagen.src =
                planta.image || planta.img;

            imagen.alt =
                planta.common_name ||
                "Planta";

            imagen.classList.add(
                "imagen-planta"
            );

            imagen.onerror = () => {
                imagen.onerror = null;
                imagen.src = "/images/plants/menta.webp";
            };

            tarjeta.appendChild(imagen);

        }


        // ==================================
        // NOMBRE COMÚN
        // ==================================

        const nombre =
            document.createElement("h3");

        nombre.textContent =
            planta.common_name ||
            "Sin nombre";

        tarjeta.appendChild(nombre);


        // ==================================
        // NOMBRE CIENTÍFICO
        // ==================================

        const cientifico =
            document.createElement("p");

        cientifico.textContent =
            planta.scientific_name ||
            "Nombre científico no disponible";

        tarjeta.appendChild(cientifico);


        // ==================================
        // CATEGORÍA
        // ==================================

        const categoria =
            document.createElement("p");

        categoria.classList.add(
            "categoria"
        );

        categoria.textContent =
            `Categoría: ${
                planta.category ||
                "Sin categoría"
            }`;

        tarjeta.appendChild(categoria);


        // ==================================
        // AGREGAR TARJETA
        // ==================================

        contenedorPlantas.appendChild(
            tarjeta
        );

    });

}


// ==========================================
// LEER CATEGORÍA DESDE LA URL
// ==========================================

function cargarCategoriaDesdeURL() {

    const parametros =
        new URLSearchParams(
            window.location.search
        );

    const categoria =
        parametros.get("category");

    if (categoria) {

        cargarPorCategoria(
            categoria
        );

    } else {

        cargarPlantas();

    }

}


// ==========================================
// EVENTO BUSCAR
// ==========================================

botonBuscar.addEventListener(
    "click",
    buscarPlantas
);


// ==========================================
// ENTER EN EL BUSCADOR
// ==========================================

inputBusqueda.addEventListener(
    "keydown",
    evento => {

        if (evento.key === "Enter") {

            buscarPlantas();

        }

    }
);


// ==========================================
// INICIO
// ==========================================

cargarCategoriaDesdeURL();