const contenedor = document.querySelector("#detallePlanta");

const parametros = new URLSearchParams(window.location.search);
const slug = parametros.get("slug");

// Cargar planta
async function cargarPlanta() {
    if (!slug) {
        contenedor.innerHTML =
            "<p>No se especificó ninguna planta.</p>";
        return;
    }

    try {
        const respuesta = await fetch(
            `/api/plants/slug/${encodeURIComponent(slug)}`
        );

        if (!respuesta.ok) {
            throw new Error("No se encontró la planta");
        }

        const planta = await respuesta.json();
        mostrarDetalle(planta);

    } catch (error) {
        console.error(error);

        contenedor.innerHTML =
            "<p>No se pudo cargar la información de la planta.</p>";
    }
}

// Crear dato
function crearDato(titulo, valor) {
    if (
        valor === undefined ||
        valor === null ||
        valor === ""
    ) {
        return null;
    }

    const elemento = document.createElement("div");
    elemento.classList.add("dato");

    const tituloElemento = document.createElement("strong");
    tituloElemento.textContent = titulo;

    const valorElemento = document.createElement("span");
    valorElemento.textContent = valor;

    elemento.appendChild(tituloElemento);
    elemento.appendChild(valorElemento);

    return elemento;
}

// Mostrar detalle
function mostrarDetalle(planta) {
    contenedor.innerHTML = "";

    const encabezado = document.createElement("div");
    encabezado.classList.add("detalle-header");

    const titulo = document.createElement("h1");
    titulo.textContent =
        planta.common_name || "Planta sin nombre";

    const cientifico = document.createElement("p");
    cientifico.classList.add("cientifico");
    cientifico.textContent =
        planta.scientific_name ||
        "Nombre científico no disponible";

    encabezado.appendChild(titulo);
    encabezado.appendChild(cientifico);
    contenedor.appendChild(encabezado);

    // Información general
    const informacion = document.createElement("section");
    informacion.classList.add("detalle-seccion");

    const tituloInfo = document.createElement("h2");
    tituloInfo.textContent = "Información general";

    const datos = document.createElement("div");
    datos.classList.add("datos-grid");

    const datosGenerales = [
        ["Categoría", planta.category],
        ["Subcategoría", planta.subcategory],
        ["Temporada", planta.season],
        ["Sol", planta.sun],
        ["Agua", planta.water],
        ["Tolerancia al frío", planta.frost_tolerance]
    ];

    datosGenerales.forEach(([titulo, valor]) => {
        const dato = crearDato(titulo, valor);

        if (dato) {
            datos.appendChild(dato);
        }
    });

    informacion.appendChild(tituloInfo);
    informacion.appendChild(datos);
    contenedor.appendChild(informacion);

    // Cultivo
    const cultivo = document.createElement("section");
    cultivo.classList.add("detalle-seccion");

    const tituloCultivo = document.createElement("h2");
    tituloCultivo.textContent = "Cultivo y crecimiento";

    const datosCultivo = document.createElement("div");
    datosCultivo.classList.add("datos-grid");

    if (planta.days_to_germination) {
        const dato = crearDato(
            "Días para germinar",
            `${planta.days_to_germination.min} - ${planta.days_to_germination.max} días`
        );

        if (dato) datosCultivo.appendChild(dato);
    }

    if (planta.germination_soil_temp_f) {
        const dato = crearDato(
            "Temperatura del suelo",
            `${planta.germination_soil_temp_f.min} - ${planta.germination_soil_temp_f.max} °F`
        );

        if (dato) datosCultivo.appendChild(dato);
    }

    if (planta.days_to_maturity) {
        const dato = crearDato(
            "Días hasta maduración",
            `${planta.days_to_maturity.min} - ${planta.days_to_maturity.max} días`
        );

        if (dato) datosCultivo.appendChild(dato);
    }

    const datosSiembra = [
        ["Maduración desde", planta.maturity_from],
        ["Método de siembra", planta.sow_method]
    ];

    datosSiembra.forEach(([titulo, valor]) => {
        const dato = crearDato(titulo, valor);

        if (dato) {
            datosCultivo.appendChild(dato);
        }
    });

    cultivo.appendChild(tituloCultivo);
    cultivo.appendChild(datosCultivo);
    contenedor.appendChild(cultivo);

    // Dimensiones
    const dimensiones = document.createElement("section");
    dimensiones.classList.add("detalle-seccion");

    const tituloDimensiones = document.createElement("h2");
    tituloDimensiones.textContent = "Dimensiones";

    const datosDimensiones = document.createElement("div");
    datosDimensiones.classList.add("datos-grid");

    if (planta.height_in) {
        const dato = crearDato(
            "Altura",
            `${planta.height_in.min} - ${planta.height_in.max} pulgadas`
        );

        if (dato) datosDimensiones.appendChild(dato);
    }

    if (planta.spread_in) {
        const dato = crearDato(
            "Extensión",
            `${planta.spread_in.min} - ${planta.spread_in.max} pulgadas`
        );

        if (dato) datosDimensiones.appendChild(dato);
    }

    if (planta.spacing_in) {
        const dato = crearDato(
            "Separación",
            `${planta.spacing_in.min} - ${planta.spacing_in.max} pulgadas`
        );

        if (dato) datosDimensiones.appendChild(dato);
    }

    dimensiones.appendChild(tituloDimensiones);
    dimensiones.appendChild(datosDimensiones);
    contenedor.appendChild(dimensiones);

    // Zonas
    if (planta.usda_zones) {
        const zonas = document.createElement("section");
        zonas.classList.add("detalle-seccion");

        const tituloZonas = document.createElement("h2");
        tituloZonas.textContent = "Zonas de cultivo";

        const textoZonas = document.createElement("p");
        textoZonas.textContent =
            `USDA: zonas ${planta.usda_zones.min} - ${planta.usda_zones.max}`;

        zonas.appendChild(tituloZonas);
        zonas.appendChild(textoZonas);
        contenedor.appendChild(zonas);
    }

    // Plantación
    if (planta.planting) {
        const plantacion = document.createElement("section");
        plantacion.classList.add("detalle-seccion");

        const tituloPlantacion = document.createElement("h2");
        tituloPlantacion.textContent = "Plantación";

        plantacion.appendChild(tituloPlantacion);

        if (planta.planting.anchor) {
            const momento = document.createElement("p");
            momento.textContent =
                `Momento recomendado: ${planta.planting.anchor}`;

            plantacion.appendChild(momento);
        }

        if (planta.planting.weeks_from_anchor) {
            const semanas = document.createElement("p");
            semanas.textContent =
                `Ventana de plantación: ${planta.planting.weeks_from_anchor.min} a ${planta.planting.weeks_from_anchor.max} semanas`;

            plantacion.appendChild(semanas);
        }

        if (planta.planting.note) {
            const nota = document.createElement("p");
            nota.textContent = planta.planting.note;

            plantacion.appendChild(nota);
        }

        contenedor.appendChild(plantacion);
    }

    // Cuidados
    if (planta.directions) {
        const cuidados = document.createElement("section");
        cuidados.classList.add("detalle-seccion");

        const tituloCuidados = document.createElement("h2");
        tituloCuidados.textContent = "Cuidados";

        const textoCuidados = document.createElement("p");
        textoCuidados.textContent = planta.directions;

        cuidados.appendChild(tituloCuidados);
        cuidados.appendChild(textoCuidados);
        contenedor.appendChild(cuidados);
    }

    // Fuentes
    if (planta.sources && planta.sources.length > 0) {
        const fuentes = document.createElement("section");
        fuentes.classList.add("detalle-seccion");

        const tituloFuentes = document.createElement("h2");
        tituloFuentes.textContent = "Fuentes";

        const lista = document.createElement("ul");

        planta.sources.forEach(fuente => {
            const item = document.createElement("li");
            item.textContent = fuente;
            lista.appendChild(item);
        });

        fuentes.appendChild(tituloFuentes);
        fuentes.appendChild(lista);
        contenedor.appendChild(fuentes);
    }
}

cargarPlanta();