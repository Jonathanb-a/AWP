if ("serviceWorker" in navigator) {
    // Se registra el Service Worker pasando la ruta del archivo sw.js
    navigator.serviceWorker
        .register("./sw.js")
        .then((reg) => console.log("Service Worker registrado con éxito:", reg))
        .catch((err) => console.log("Error al registrar el SW:", err));
}

// Agregamos el evento al botón con id "check"
document.getElementById("check").addEventListener("click", () => {
    // Verificamos si la página actual está siendo controlada por el SW
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        alert("El SW está activo y controlando esta página.");
    } else {
        alert("El SW aún no está activo (o requiere recargar la página).");
    }
});