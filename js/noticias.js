/* ***************************************/
/*           LaVuelta2026                */
/*    Clase Noticias (noticias.js)       */
/* ***************************************/
/*  Nombre y Apellidos: David Álvarez Cabezas */
/*  Correo electrónico (uniovi): UO293944 */
/* ***************************************/

class Noticias {

    busqueda;   // término de búsqueda
    url;        // parte fija de la URL de TheNewsApi
    apiKey;     // api_token propio de TheNewsApi
    noticias;   // noticias extraídas del JSON

    constructor(busqueda) {
        this.busqueda = busqueda;
        this.url = "https://api.thenewsapi.com/v1/news/all";
        this.apiKey = "aPJfJnGEAJYa6GPKGoJk9FQGJfnkio5vYVXYKeRG";
        this.noticias = [];
    }

    // Llamada con fetch(); devuelve una promesa con el JSON de la respuesta
    buscar() {
        const parametros = new URLSearchParams({
            api_token: this.apiKey,
            search: this.busqueda,
            language: "es",
            limit: 3
        });
        return fetch(this.url + "?" + parametros.toString())
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("HTTP " + respuesta.status);
                }
                return respuesta.json();
            });
    }

    // Extrae del JSON titular, entradilla y enlace de cada noticia
    procesarInformacion(json) {
        this.noticias = json.data.map(noticia => ({
            titular: noticia.title,
            entradilla: noticia.description,
            enlace: noticia.url,
            fuente: noticia.source
        }));
    }

    // Añade al final de main la sección con las noticias (debajo del carrusel)
    mostrarNoticias() {
        const seccion = $("<section>");
        $("<h3>").text("Noticias").appendTo(seccion);

        if (this.noticias.length === 0) {
            $("<p>").text("No se han encontrado noticias.").appendTo(seccion);
        }
        this.noticias.forEach(noticia => {
            const articulo = $("<article>");
            $("<h4>").text(noticia.titular).appendTo(articulo);
            $("<p>").text(noticia.entradilla).appendTo(articulo);
            const parrafo = $("<p>").appendTo(articulo);
            $("<a>")
                .attr({ href: noticia.enlace, target: "_blank", rel: "noopener noreferrer" })
                .text("Leer noticia en " + noticia.fuente)
                .appendTo(parrafo);
            articulo.appendTo(seccion);
        });
        $("main").append(seccion);
    }

    mostrarError() {
        const seccion = $("<section>");
        $("<h3>").text("Noticias").appendTo(seccion);
        $("<p>").text("No se han podido obtener las noticias.").appendTo(seccion);
        $("main").append(seccion);
    }
}

const noticias = new Noticias("\"Vuelta a España\" | \"Soudal Quick-Step\"");
noticias.buscar()
    .then(json => {
        noticias.procesarInformacion(json);
        noticias.mostrarNoticias();
    })
    .catch(() => noticias.mostrarError());
