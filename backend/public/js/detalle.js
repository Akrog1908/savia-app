const contenedor = document.querySelector("#detallePlanta");

const parametros = new URLSearchParams(window.location.search);
const slug = parametros.get("slug");


// ======================================
// CARGAR PLANTA
// ======================================

async function cargarPlanta() {

    if (!slug) {

        contenedor.innerHTML = `
            <div class="mensaje">
                <h2>No se especificó ninguna planta.</h2>
                <a href="/">Volver a plantas</a>
            </div>
        `;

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

        console.error("Error al cargar la planta:", error);

        contenedor.innerHTML = `
            <div class="mensaje">
                <h2>No se pudo cargar la información de la planta.</h2>
                <a href="/">Volver a plantas</a>
            </div>
        `;
    }
}


// ======================================
// CREAR DATO
// ======================================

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

    const tituloElemento =
        document.createElement("strong");

    tituloElemento.textContent = titulo;

    const valorElemento =
        document.createElement("span");

    valorElemento.textContent = valor;

    elemento.appendChild(tituloElemento);
    elemento.appendChild(valorElemento);

    return elemento;
}


// ======================================
// MOSTRAR DETALLE
// ======================================

function mostrarDetalle(planta) {

    contenedor.innerHTML = "";


    // ==================================
    // IMAGEN
    // ==================================

    if (planta.image || planta.img) {

        const imagenContenedor =
            document.createElement("div");

        imagenContenedor.classList.add(
            "detalle-imagen-contenedor"
        );


        const imagen =
            document.createElement("img");

        imagen.src = planta.image || planta.img;

        imagen.alt =
            planta.common_name ||
            "Planta";


        imagen.classList.add(
            "detalle-imagen"
        );


        // Si la imagen no carga
        imagen.onerror = () => {

            console.error(
                "No se pudo cargar la imagen:",
                planta.image
            );

            imagenContenedor.innerHTML = `
                <p>
                    No se pudo cargar la imagen de la planta.
                </p>
            `;
        };


        imagenContenedor.appendChild(imagen);

        contenedor.appendChild(
            imagenContenedor
        );
    }


    // ==================================
    // ENCABEZADO
    // ==================================

    const encabezado =
        document.createElement("section");

    encabezado.classList.add(
        "detalle-header"
    );


    const titulo =
        document.createElement("h1");

    titulo.textContent =
        planta.common_name ||
        "Planta sin nombre";


    const cientifico =
        document.createElement("p");

    cientifico.classList.add(
        "cientifico"
    );

    cientifico.textContent =
        planta.scientific_name ||
        "Nombre científico no disponible";


    encabezado.appendChild(titulo);

    encabezado.appendChild(
        cientifico
    );

    contenedor.appendChild(
        encabezado
    );


    // ==================================
    // INFORMACIÓN GENERAL
    // ==================================

    const informacion =
        document.createElement("section");

    informacion.classList.add(
        "detalle-section"
    );


    const tituloInfo =
        document.createElement("h2");

    tituloInfo.textContent =
        "Información general";


    informacion.appendChild(
        tituloInfo
    );


    const datos =
        document.createElement("div");

    datos.classList.add(
        "datos-grid"
    );


    let dato;


    dato = crearDato(
        "Categoría",
        planta.category
    );

    if (dato) {
        datos.appendChild(dato);
    }


    dato = crearDato(
        "Subcategoría",
        planta.subcategory
    );

    if (dato) {
        datos.appendChild(dato);
    }


    dato = crearDato(
        "Temporada",
        planta.season
    );

    if (dato) {
        datos.appendChild(dato);
    }


    dato = crearDato(
        "Tolerancia al frío",
        planta.frost_tolerance
    );

    if (dato) {
        datos.appendChild(dato);
    }


    informacion.appendChild(
        datos
    );

    contenedor.appendChild(
        informacion
    );


    // ==================================
    // CULTIVO Y CRECIMIENTO
    // ==================================

    const cultivo =
        document.createElement("section");

    cultivo.classList.add(
        "detalle-section"
    );


    const tituloCultivo =
        document.createElement("h2");

    tituloCultivo.textContent =
        "Cultivo y crecimiento";


    cultivo.appendChild(
        tituloCultivo
    );


    const datosCultivo =
        document.createElement("div");

    datosCultivo.classList.add(
        "datos-grid"
    );


    // Días para germinar

    if (planta.days_to_germination) {

        dato = crearDato(
            "Días para germinar",
            `${planta.days_to_germination.min} - ${planta.days_to_germination.max} días`
        );

        if (dato) {
            datosCultivo.appendChild(dato);
        }
    }


    // Temperatura del suelo

    if (planta.germination_soil_temp_f) {

        dato = crearDato(
            "Temperatura del suelo",
            `${planta.germination_soil_temp_f.min} - ${planta.germination_soil_temp_f.max} °F`
        );

        if (dato) {
            datosCultivo.appendChild(dato);
        }
    }


    // Días hasta maduración

    if (planta.days_to_maturity) {

        dato = crearDato(
            "Días hasta maduración",
            `${planta.days_to_maturity.min} - ${planta.days_to_maturity.max} días`
        );

        if (dato) {
            datosCultivo.appendChild(dato);
        }
    }


    // Maduración desde

    dato = crearDato(
        "Maduración desde",
        planta.maturity_from
    );

    if (dato) {
        datosCultivo.appendChild(dato);
    }


    // Método de siembra

    dato = crearDato(
        "Método de siembra",
        planta.sow_method
    );

    if (dato) {
        datosCultivo.appendChild(dato);
    }


    cultivo.appendChild(
        datosCultivo
    );

    contenedor.appendChild(
        cultivo
    );


    // ==================================
    // DIMENSIONES
    // ==================================

    const dimensiones =
        document.createElement("section");

    dimensiones.classList.add(
        "detalle-section"
    );


    const tituloDimensiones =
        document.createElement("h2");

    tituloDimensiones.textContent =
        "Dimensiones";


    dimensiones.appendChild(
        tituloDimensiones
    );


    const datosDimensiones =
        document.createElement("div");

    datosDimensiones.classList.add(
        "datos-grid"
    );


    // Altura

    if (planta.height_in) {

        dato = crearDato(
            "Altura",
            `${planta.height_in.min} - ${planta.height_in.max} pulgadas`
        );

        if (dato) {
            datosDimensiones.appendChild(dato);
        }
    }


    // Extensión

    if (planta.spread_in) {

        dato = crearDato(
            "Extensión",
            `${planta.spread_in.min} - ${planta.spread_in.max} pulgadas`
        );

        if (dato) {
            datosDimensiones.appendChild(dato);
        }
    }


    // Separación

    if (planta.spacing_in) {

        dato = crearDato(
            "Separación",
            `${planta.spacing_in.min} - ${planta.spacing_in.max} pulgadas`
        );

        if (dato) {
            datosDimensiones.appendChild(dato);
        }
    }


    dimensiones.appendChild(
        datosDimensiones
    );

    contenedor.appendChild(
        dimensiones
    );


    // ==================================
    // ZONAS DE CULTIVO
    // ==================================

    if (planta.usda_zones) {

        const zonas =
            document.createElement("section");

        zonas.classList.add(
            "detalle-section"
        );


        const tituloZonas =
            document.createElement("h2");

        tituloZonas.textContent =
            "Zonas de cultivo";


        zonas.appendChild(
            tituloZonas
        );


        const textoZonas =
            document.createElement("p");

        textoZonas.textContent =
            `USDA: zonas ${planta.usda_zones.min} - ${planta.usda_zones.max}`;


        zonas.appendChild(
            textoZonas
        );


        contenedor.appendChild(
            zonas
        );
    }


    // ==================================
    // PLANTACIÓN
    // ==================================

    if (planta.planting) {

        const plantacion =
            document.createElement("section");

        plantacion.classList.add(
            "detalle-section"
        );


        const tituloPlantacion =
            document.createElement("h2");

        tituloPlantacion.textContent =
            "Plantación";


        plantacion.appendChild(
            tituloPlantacion
        );


        // Momento recomendado

        if (planta.planting.anchor) {

            const momento =
                document.createElement("p");

            momento.textContent =
                `Momento recomendado: ${planta.planting.anchor}`;


            plantacion.appendChild(
                momento
            );
        }


        // Ventana de plantación

        if (
            planta.planting.weeks_from_anchor
        ) {

            const semanas =
                document.createElement("p");

            semanas.textContent =
                `Ventana de plantación: ${planta.planting.weeks_from_anchor.min} a ${planta.planting.weeks_from_anchor.max} semanas`;


            plantacion.appendChild(
                semanas
            );
        }


        // Nota

        if (planta.planting.note) {

            const nota =
                document.createElement("p");

            nota.textContent =
                planta.planting.note;


            plantacion.appendChild(
                nota
            );
        }


        contenedor.appendChild(
            plantacion
        );
    }


    // ==================================
    // CUIDADOS
    // ==================================

    if (planta.directions) {

        const cuidados =
            document.createElement("section");

        cuidados.classList.add(
            "detalle-section"
        );


        const tituloCuidados =
            document.createElement("h2");

        tituloCuidados.textContent =
            "Cuidados";


        cuidados.appendChild(
            tituloCuidados
        );


        const textoCuidados =
            document.createElement("p");

        textoCuidados.textContent =
            planta.directions;


        cuidados.appendChild(
            textoCuidados
        );


        contenedor.appendChild(
            cuidados
        );
    }


    // ==================================
    // FUENTES
    // ==================================

    if (
        planta.sources &&
        planta.sources.length > 0
    ) {

        const fuentes =
            document.createElement("section");

        fuentes.classList.add(
            "detalle-section"
        );


        const tituloFuentes =
            document.createElement("h2");

        tituloFuentes.textContent =
            "Fuentes";


        fuentes.appendChild(
            tituloFuentes
        );


        const lista =
            document.createElement("ul");


        planta.sources.forEach(
            fuente => {

                const item =
                    document.createElement("li");

                item.textContent =
                    fuente;


                lista.appendChild(
                    item
                );
            }
        );


        fuentes.appendChild(
            lista
        );

        contenedor.appendChild(
            fuentes
        );
    }
}


// ======================================
// INICIAR
// ======================================

cargarPlanta();