const CACHE_NAME = "techservices-v1";
const RUNTIME_CACHE = "techservices-runtime-v1";

const APP_SHELL = [
    "./",
    "./index.html",
    "./offline.html",
    "./manifest.json",
    "./css/estilos.css",
    "./js/app.js",
    "./img/icons/icon-192.png",
    "./img/icons/icon-512.png",
    "./lib/fontawesome/css/all.min.css",
    "./lib/fontawesome/webfonts/fa-brands-400.ttf",
    "./lib/fontawesome/webfonts/fa-brands-400.woff2",
    "./lib/fontawesome/webfonts/fa-regular-400.ttf",
    "./lib/fontawesome/webfonts/fa-regular-400.woff2",
    "./lib/fontawesome/webfonts/fa-solid-900.ttf",
    "./lib/fontawesome/webfonts/fa-solid-900.woff2",
    "./lib/fontawesome/webfonts/fa-v4compatibility.ttf",
    "./lib/fontawesome/webfonts/fa-v4compatibility.woff2"
];

self.addEventListener("install", (evento) => {
    evento.waitUntil(
        caches.open(CACHE_NAME)
        .then((cache) => cache.addAll(APP_SHELL))
        .then(() => self.skipWaiting())
    );
});

// Activate - elimina versiones antiguas del caché
self.addEventListener("activate", (evento) => {
    const cachesPermitidas = [CACHE_NAME, RUNTIME_CACHE];

    evento.waitUntil(
        caches.keys()
            .then((nombres) => Promise.all(
                nombres
                .filter((nombre) => !cachesPermitidas.includes(nombre))
                .map((nombre) => caches.delete(nombre))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (evento) => {
    const solicitud = evento.request;

    if (solicitud.method !== "GET") {
        return;
    }
    
    const url = new URL(solicitud.url);

    // 1. Manejo de páginas (Navegación)
    if (solicitud.mode === "navigate") {
        evento.respondWith(
            fetch(solicitud)
            .then((respuestaRed) => {
                const copia = respuestaRed.clone();
                caches.open(RUNTIME_CACHE)
                .then((cache) => cache.put(solicitud, copia));
                return respuestaRed;
            })
            .catch(async () => {
                // Buscamos primero si la página exacta está en caché, si no, vamos al offline.html
                return (await caches.match(solicitud)) || 
                       (await caches.match("./offline.html"));
            })
        );
        return;
    }

    // 2. Archivos del mismo origen (App Shell / Estáticos)
    if (url.origin === self.location.origin) {
        evento.respondWith(
            caches.match(solicitud)
                .then((respuestaCache) => {
                    if (respuestaCache) {
                        return respuestaCache;
                    }
                    return fetch(solicitud).then((respuestaRed) => {
                        if (!respuestaRed || respuestaRed.status !== 200) {
                            return respuestaRed;
                        }
                        const copia = respuestaRed.clone();
                        caches.open(RUNTIME_CACHE)
                        .then((cache) => cache.put(solicitud, copia));

                        return respuestaRed;
                    });
                })
        );
        return;
    }   

    // 3. Recursos externos adicionales (Stale-while-revalidate para fuentes, APIs, etc.)
    evento.respondWith(
        caches.open(RUNTIME_CACHE).then(async (cache) => {
            const respuestaCache = await cache.match(solicitud);

            const actualizacion = fetch(solicitud)
            .then((respuestaRed) => {
                if (respuestaRed && (respuestaRed.ok || respuestaRed.type === "opaque")) {
                    cache.put(solicitud, respuestaRed.clone());
                }
                return respuestaRed;
            })
            .catch(() => respuestaCache);

            return respuestaCache || actualizacion;
        })
    );
});