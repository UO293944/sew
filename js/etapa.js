/* ***************************************/
/*           LaVuelta2026                */
/*       Clase Etapa (etapa.js)          */
/* ***************************************/
/*  Nombre y Apellidos: David Álvarez Cabezas */
/*  Correo electrónico (uniovi): UO293944 */
/* ***************************************/

class Etapa {

    xml;        // contenido (texto) del archivo etapaEsquema.xml
    datos;      // objeto jQuery con el elemento raíz <etapa> del XML ya analizado

    constructor() {
        this.xml = "";
        // Al seleccionar un archivo en el input se lanza el evento change
        document.querySelector("#archivoXML")
            .addEventListener("change", this.cargarArchivo.bind(this));
    }

    // Lee con API File (FileReader) el archivo seleccionado en el input
    cargarArchivo(evento) {
        const archivo = evento.target.files[0];
        if (archivo === undefined) {
            return;
        }
        const lector = new FileReader();
        lector.onload = () => {
            this.xml = lector.result;
            this.procesarXML();
        };
        lector.onerror = () => {
            $("main > h2").after($("<p>").text("No se ha podido leer el archivo seleccionado."));
        };
        lector.readAsText(archivo);
    }

    // Analiza el XML y genera, en orden, todo el contenido del documento
    procesarXML() {
        this.datos = $($.parseXML(this.xml).documentElement);

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();
        this.limpiarSelector();
    }

    // "Etapa <num>: <salida> a <meta> (<fecha>)"
    actualizarTitulo() {
        const numero = this.datos.attr("numero");
        const salida = this.datos.children("lugarSalida").children("nombre").text();
        const meta = this.datos.children("lugarLlegada").children("nombre").text();
        const fecha = this.formatearFecha(this.datos.children("fecha").text());

        $("main > h2").text("Etapa " + numero + ": " + salida + " a " + meta + " (" + fecha + ")");
    }

    // Sección "Datos": longitud, desnivel, coordenadas, tiempo del ganador y referencias
    generarInformacionGeneral() {
        const longitud = this.datos.children("longitud");
        const desnivel = this.datos.children("desnivel");
        const tiempo = this.datos.children("ganador").children("tiempo").text();

        const seccion = $("<section>");
        $("<h3>").text("Datos").appendTo(seccion);

        const lista = $("<ul>").appendTo(seccion);
        [
            "Longitud: " + longitud.text() + " " + longitud.attr("unidad"),
            "Desnivel: " + desnivel.text() + " " + desnivel.attr("unidad"),
            "Coordenadas de la salida: " + this.formatearCoordenadas(this.datos.children("lugarSalida")),
            "Coordenadas de la meta: " + this.formatearCoordenadas(this.datos.children("lugarLlegada")),
            "Tiempo del ganador: " + this.formatearDuracion(tiempo)
        ].forEach(texto => $("<li>").text(texto).appendTo(lista));

        $("<h4>").text("Referencias").appendTo(seccion);
        const referencias = $("<ul>").appendTo(seccion);
        this.datos.children("referencias").children("referencia").each((indice, referencia) => {
            const elemento = $("<li>").appendTo(referencias);
            $("<a>")
                .attr({ href: $(referencia).attr("url"), target: "_blank", rel: "noopener noreferrer" })
                .text($(referencia).text())
                .appendTo(elemento);
        });

        $("main").append(seccion);
    }

    // Sección "Clasificaciones": etapa, general y general por equipos (listas ordenadas)
    generarClasificaciones() {
        const seccion = $("<section>");
        $("<h3>").text("Clasificaciones").appendTo(seccion);

        [
            { elemento: "clasificacionEtapa", hijo: "corredor", titulo: "Clasificación de la etapa" },
            { elemento: "clasificacionGeneral", hijo: "corredor", titulo: "Clasificación general" },
            { elemento: "clasificacionEquipos", hijo: "equipoClasificado", titulo: "Clasificación general por equipos" }
        ].forEach(clasificacion => {
            $("<h4>").text(clasificacion.titulo).appendTo(seccion);
            const lista = $("<ol>").appendTo(seccion);
            this.datos.children(clasificacion.elemento).children(clasificacion.hijo).each((indice, puesto) => {
                const nombre = $(puesto).children("nombre").text();
                const equipo = $(puesto).children("equipo");
                const diferencia = this.formatearDiferencia($(puesto).children("diferencia").text());
                const texto = nombre + (equipo.length > 0 ? " (" + equipo.text() + ")" : "") + ": " + diferencia;
                $("<li>").text(texto).appendTo(lista);
            });
        });

        $("main").append(seccion);
    }

    // Sección "Multimedia": fotografías, vídeos y podcasts del XML
    generarMultimedia() {
        const seccion = $("<section>");
        $("<h3>").text("Multimedia").appendTo(seccion);

        this.datos.find("galeriaFotos > foto").each((indice, foto) => {
            const ruta = $(foto).text();
            $("<img>").attr({
                src: ruta,
                alt: "Fotografía de la etapa: " + this.nombreArchivo(ruta),
                width: 640,
                height: 480
            }).appendTo(seccion);
        });

        this.datos.find("galeriaVideos > video").each((indice, video) => {
            $("<video>").attr({ src: $(video).text(), controls: "controls", preload: "metadata" })
                .text("Tu navegador no puede reproducir el vídeo de la etapa.")
                .appendTo(seccion);
        });

        this.datos.find("galeriaPodcasts > podcast").each((indice, podcast) => {
            $("<audio>").attr({ src: $(podcast).text(), controls: "controls", preload: "metadata" })
                .text("Tu navegador no puede reproducir el podcast de la etapa.")
                .appendTo(seccion);
        });

        $("main").append(seccion);
    }

    // Sección "Altimetría" con el gráfico SVG de la carpeta xml (última sección del documento)
    generarAltimetria() {
        const seccion = $("<section>");
        $("<h3>").text("Altimetría").appendTo(seccion);
        $("<img>").attr({
            src: "xml/altimetria.svg",
            alt: "Gráfico de la altimetría de la etapa",
            width: 640,
            height: 373
        }).appendTo(seccion);

        $("main").append(seccion);
    }

    // Elimina el label y el input usados para seleccionar el archivo XML
    limpiarSelector() {
        $("main > label[for='archivoXML']").remove();
        $("#archivoXML").remove();
    }

    /* ---------- Métodos auxiliares de formato ---------- */

    // "2026-08-29" -> "29/08/2026"
    formatearFecha(fecha) {
        const [anio, mes, dia] = fecha.split("-");
        return dia + "/" + mes + "/" + anio;
    }

    // Duración ISO 8601 "PT3H47M06S" -> "3 h 47 min 06 s"
    formatearDuracion(duracion) {
        const partes = duracion.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (partes === null) {
            return duracion;
        }
        const texto = [];
        if (partes[1] !== undefined) texto.push(Number(partes[1]) + " h");
        if (partes[2] !== undefined) texto.push(partes[2] + " min");
        if (partes[3] !== undefined) texto.push(partes[3] + " s");
        return texto.join(" ");
    }

    // Diferencia con el primero: "mismo tiempo" si es cero, "+ 1 min 11 s" en otro caso
    formatearDiferencia(diferencia) {
        const esCero = diferencia.match(/\d+/g).every(valor => Number(valor) === 0);
        return esCero ? "mismo tiempo" : "+ " + this.formatearDuracion(diferencia);
    }

    formatearCoordenadas(lugar) {
        const coordenadas = lugar.children("coordenadas");
        const altitud = coordenadas.children("altitud");
        return "latitud " + coordenadas.children("latitudGeo").text() + "°, longitud " +
            coordenadas.children("longitudGeo").text() + "°, altitud " +
            altitud.text() + " " + altitud.attr("unidad");
    }

    nombreArchivo(ruta) {
        return ruta.substring(ruta.lastIndexOf("/") + 1, ruta.lastIndexOf("."));
    }
}

const etapa = new Etapa();
