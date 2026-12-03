/* ***************************************/
/*           LaVuelta2026                */
/*    Clase Carrusel (carrusel.js)       */
/* ***************************************/
/*  Nombre y Apellidos: David Álvarez Cabezas */
/*  Correo electrónico (uniovi): UO293944 */
/* ***************************************/

class Carrusel {

    busqueda;      // término de búsqueda (etiquetas) para la API de Flickr
    actual;        // número de la fotografía que se visualiza
    maximo;        // número máximo (índice) de fotografías del carrusel
    fotografias;   // fotografías extraídas del JSON
    imagen;        // elemento img del carrusel

    constructor(busqueda) {
        this.busqueda = busqueda;
        this.actual = 0;
        this.maximo = 4;
        this.fotografias = [];
    }

    // Llamada con $.getJSON (jQuery) al feed público de Flickr; la respuesta es un objeto JSON
    getFotografias() {
        $.getJSON("https://www.flickr.com/services/feeds/photos_public.gne?jsoncallback=?", {
            tags: this.busqueda,
            tagmode: "any",
            format: "json"
        })
            .done(datos => {
                this.procesarJSONFotografias(datos);
                this.mostrarFotografias();
            })
            .fail(() => {
                $("main > h2").after($("<p>").text("No se han podido obtener las fotografías de Flickr."));
            });
    }

    // Extrae la información de 5 fotografías diferentes del objeto JSON
    procesarJSONFotografias(datos) {
        const urls = new Set();
        this.fotografias = [];
        datos.items.forEach(item => {
            // El sufijo _z de Flickr devuelve imágenes de 640 píxeles en su borde mayor
            const url = item.media.m.replace("_m.", "_z.");
            if (this.fotografias.length < 5 && !urls.has(url)) {
                urls.add(url);
                this.fotografias.push({
                    titulo: item.title,
                    url: url
                });
            }
        });
        this.maximo = this.fotografias.length - 1;
    }

    // Muestra la primera fotografía y programa el cambio automático cada 3 segundos
    mostrarFotografias() {
        if (this.fotografias.length === 0) {
            return;
        }
        const articulo = $("<article>");
        $("<h2>").text("Instantáneas de LaVuelta").appendTo(articulo);
        this.imagen = $("<img>").appendTo(articulo);
        this.pintarFotografia();
        // Justo después del encabezado h2 de la página, antes de las noticias
        $("main > h2").after(articulo);

        setInterval(this.cambiarFotografia.bind(this), 3000);
    }

    // Avanza a la siguiente fotografía; tras la última vuelve a la primera
    cambiarFotografia() {
        this.actual = this.actual < this.maximo ? this.actual + 1 : 0;
        this.pintarFotografia();
    }

    pintarFotografia() {
        const foto = this.fotografias[this.actual];
        this.imagen.attr({
            src: foto.url,
            alt: foto.titulo !== "" ? "Fotografía de La Vuelta: " + foto.titulo : "Fotografía de La Vuelta"
        });
    }
}

const carrusel = new Carrusel("lavuelta,vuelta2026,lavuelta26,vueltaespana");
carrusel.getFotografias();
