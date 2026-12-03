/* ***************************************/
/*           LaVuelta2026                */
/*     Clase Ciudad (ciudad.js)          */
/* ***************************************/
/*  Nombre y Apellidos: David Álvarez Cabezas */
/*  Correo electrónico (uniovi): UO293944 */
/* ***************************************/

class Ciudad {

    // Atributos: nombre, pais, gentilicio, poblacion y coordenadas del punto central
    nombre;
    pais;
    gentilicio;
    poblacion;
    coordenadas;
    apiKey; // appid propio de OpenWeatherMap

    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
        this.apiKey = "c43ff33901218dad18e21b986bd87afc"; 
    }

    // Rellena el valor del resto de atributos (los datos proceden de etapa.xml)
    rellenarAtributos() {
        this.poblacion = 21659; // Habitantes (INE)
        this.coordenadas = {
            latitud: 39.5936,   // grados
            longitud: -0.3081,  // grados
            altitud: 50         // metros
        };
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    // Devuelve, en forma de texto, una lista no ordenada HTML5 con la información secundaria
    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Gentilicio: " + this.gentilicio + "</li>" +
            "<li>Población: " + this.poblacion.toLocaleString("es-ES") + " habitantes</li>" +
            "</ul>";
    }

    // Escribe en la primera sección del documento las coordenadas del punto elegido
    escribeCoordenadas() {
        const parrafo = document.createElement("p");
        parrafo.textContent = "Coordenadas del punto central: latitud " + this.coordenadas.latitud +
            "°, longitud " + this.coordenadas.longitud + "°, altitud " + this.coordenadas.altitud + " m.";
        document.querySelector("section").appendChild(parrafo);
    }

    // Llamada AJAX (jQuery) a OpenWeatherMap: tiempo actual en la zona de salida, en formato XML
    getMeteorologia() {
        $.ajax({
            url: "https://api.openweathermap.org/data/2.5/weather",
            method: "GET",
            dataType: "xml",
            data: {
                lat: this.coordenadas.latitud,
                lon: this.coordenadas.longitud,
                mode: "xml",
                units: "metric",
                lang: "es",
                appid: this.apiKey
            }
        })
            .done(xml => {
                try {
                    this.procesarXML(xml);
                } catch (error) {
                    console.error("Error al procesar el XML de OpenWeatherMap:", error);
                    this.mostrarErrorMeteorologia();
                }
            })
            .fail((peticion) => {
                console.error("OpenWeatherMap ha respondido con el estado " + peticion.status);
                this.mostrarErrorMeteorologia();
            });
    }

    mostrarErrorMeteorologia() {
        const seccion = $("<section>");
        $("<h3>").text("El tiempo meteorológico hoy").appendTo(seccion);
        $("<p>").text("No se han podido obtener los datos meteorológicos.").appendTo(seccion);
        $("main > section").first().after(seccion);
    }

    // Extrae del objeto XML la información que se muestra y la añade al documento
    procesarXML(xml) {
        const datos = $(xml);
        const hora = iso => new Date(iso + "Z").toLocaleTimeString("es-ES",
            { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });

        const tiempo = datos.find("weather");
        const viento = datos.find("wind");
        const meteorologia = {
            temperatura: datos.find("temperature").attr("value"),
            sensacion: datos.find("feels_like").attr("value"),
            humedad: datos.find("humidity").attr("value"),
            presion: datos.find("pressure").attr("value"),
            velocidadViento: viento.find("speed").attr("value"),
            direccionViento: viento.find("direction").attr("value"),
            amanecer: hora(datos.find("sun").attr("rise")),
            atardecer: hora(datos.find("sun").attr("set")),
            descripcion: tiempo.attr("value"),
            icono: tiempo.attr("icon")
        };

        const hoy = new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
        const seccion = $("<section>");
        $("<h3>").text("El tiempo meteorológico hoy (" + hoy + ")").appendTo(seccion);
        $("<img>").attr({
            src: "https://openweathermap.org/img/wn/" + meteorologia.icono + "@2x.png",
            alt: "Icono del tiempo: " + meteorologia.descripcion,
            width: 100,
            height: 100
        }).appendTo(seccion);

        const lista = $("<ul>").appendTo(seccion);
        [
            "Temperatura: " + meteorologia.temperatura + " °C",
            "Sensación térmica: " + meteorologia.sensacion + " °C",
            "Humedad: " + meteorologia.humedad + " %",
            "Presión atmosférica: " + meteorologia.presion + " hPa",
            "Viento: " + meteorologia.velocidadViento + " m/s, dirección " + meteorologia.direccionViento + "°",
            "Salida del sol: " + meteorologia.amanecer,
            "Puesta del sol: " + meteorologia.atardecer
        ].forEach(texto => $("<li>").text(texto).appendTo(lista));

        // A continuación de la sección con la información de la ciudad
        $("main > section").first().after(seccion);
    }
}

// Ciudad de salida de la etapa 8 (Puçol – Xeraco)
const ciudad = new Ciudad("Puçol", "España", "puzolense");
ciudad.rellenarAtributos();

// Sección con la información de la ciudad
const seccionCiudad = document.createElement("section");

const encabezadoCiudad = document.createElement("h3");
encabezadoCiudad.textContent = ciudad.getCiudad() + " (" + ciudad.getPais() + ")";
seccionCiudad.appendChild(encabezadoCiudad);
seccionCiudad.insertAdjacentHTML("beforeend", ciudad.getInformacionSecundaria());

// Se inserta a continuación del encabezado h2 "Meteorología"
document.querySelector("h2").insertAdjacentElement("afterend", seccionCiudad);

// Coordenadas en la sección recién añadida (primera sección del documento)
ciudad.escribeCoordenadas();

// Tiempo actual en la zona de salida
ciudad.getMeteorologia();
