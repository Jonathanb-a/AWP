const btnContacto = document.getElementById("btnContacto");
const modalContacto = document.getElementById("modalContacto");
const cerrarModal = document.getElementById("cerrarModal");
const aceptarModal = document.getElementById("aceptarModal");
const anio = document.getElementById("anio");

// Control del Modal
if (btnContacto && modalContacto) {
    btnContacto.addEventListener("click", function () {
        modalContacto.classList.add("activo");
    });
}

if (cerrarModal && modalContacto) {
    cerrarModal.addEventListener("click", function () {
        modalContacto.classList.remove("activo");
    });
}

if (aceptarModal && modalContacto) {
    aceptarModal.addEventListener("click", function () {
        modalContacto.classList.remove("activo");
    });
}

if (modalContacto) {
    modalContacto.addEventListener("click", function (evento) {
        if (evento.target === modalContacto) {
            modalContacto.classList.remove("activo");
        }
    });
}

document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && modalContacto) {
        modalContacto.classList.remove("activo");
    }
});

// Año dinámico
if (anio) {
    const fechaActual = new Date();
    anio.textContent = "\u00A9 " + fechaActual.getFullYear() + " TechServices";
}

// Registro del Service Worker
if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
        navigator.serviceWorker
            .register("./services-worker.js")
            .then(function (registro) {
                console.log("Service Worker registrado correctamente.", registro.scope);
            })
            .catch(function (error) {
                console.log("Error al registrar el Service Worker:", error);
            });
    });
} else {
    console.warn("Este navegador no admite Service Worker");
}

//instalacion de la pwa
const btnInstalar = document.getElementById("btnInstalar");
const estadoInstalacion = document.getElementById("estadoInstalacion");
let eventoInstalacion = null;

window.addEventListener("beforeinstallprompt", function (evento){
   evento.preventDefault();
   eventoInstalacion = evento;
   
   if (btnInstalar) {
        btnInstalar.hidden = false;
   }
});
if (btnInstalar){
    btnInstalar.addEventListener("click", async function () {
        if (!eventoInstalacion) {
            if (estadoInstalacion) {
                estadoInstalacion.textContent = "la instalacion se gestiona desde las opciones del navegador.";
            }
            return;
        }
        eventoInstalacion.prompt();

        const resultado = await eventoInstalacion.userChoice;

        if (estadoInstalacion) {
            estadoInstalacion.textContent = resultado.outcome === "accepted"
            ? "instalacion aceptada."
            : "instalacion cancelada.";
        }
        eventoInstalacion = null;
        btnInstalar.hidden = true;
    });
}

window.addEventListener("appinstalled", function(){
    if(estadoInstalacion){
        estadoInstalacion.textContent = "techservices fue instalada correctamente";
    }
    if (btnInstalar){
        btnInstalar.hidden = true;
    }
    eventoInstalacion = null;
});

// si ya se abrio como aplicacion instalada no se muestra el boton 

if (window.matchMedia("(display-mode: standalone)").matches && btnInstalar) {
    btnInstalar.hidden = true;
}