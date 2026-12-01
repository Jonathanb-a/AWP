//Nombr del cache actual(Identificador unico)

const CACHE_NAME = "mi-app-cache-v1";

//Lista de archuivo que se guardara en la cache
const urlsToCache = [
  "./", //La rura raiz de la aplicacion
  "./index.html", //Documentos principal
  "./styles.css", // Hoja de estilos
  "./app.js", // Scrip del cliente
  "./logo.png", // imagen de prueb
];

//Evento de instalacion (Se dispara cuendo se installa el service worker)
self.addEventListener("install", (event) => {
  console.log("SW: Instalado");
  //con event.waitUntil() se espera que la instalacion espere hasta que se complete la promesa de cachear los archivos.
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("SW: Archivos cacheados");

      //Cache.addAll() agrega todos los archivos al urlstocache al cache
      return cache.addAll(urlsToCache);
    }),
  );
});

//Evento de activacion (Se dispara cuando se activa el service worker y toma el control)
self.addEventListener("activate", (event) => {
  console.log("SW: Activado");

  event.waitUntil(
    //caches.eys() obtiene todos los nombres de cches almacenados
    caches.keys().then((cacheNames) =>
      // promises.all() espera a que se eliminen todos los caches antiguos
      Promise.all(
        cacheNames.map((cache) => {
          //Si el cache no cincide con el actual, se elimina el mas viejo
          if (cache !== CACHE_NAME) {
            console.log("SW: Cache antiguo eliminado");
            return caches.delete(cache);
          }
        }),
      ),
    ),
  );
});

//Evento d einterceptacion de peticiones (cada vez que la app pide un recurso)
self.addEventListener("fetch", (event) => {
  event.respondWith(
    //caches.match() se busca si el recurso ya esta en la cache
    caches.match(event.request).then((response) => {
      //Si esta en el  cache, se devuelve la copia guardada, y si no se hace la peticion a la red con fech().
      return response || fetch(event.request);
    }),
  );
});