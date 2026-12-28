/*
  Vercel Web Analytics en los articulos (28/12/2026).

  Carga el script de Vercel, salvo en los dispositivos del equipo. La marca la pone
  `https://ownex.co/?equipo=1` y la explica `src/lib/teamDevice.ts`, que usa la misma
  clave. Un articulo nuevo enlaza este fichero, no el de Vercel directamente.
*/
(function () {
  try {
    if (localStorage.getItem("ownex_equipo") === "1") return;
  } catch (e) {
    /* Sin almacenamiento no hay marca, y se mide como a cualquiera. */
  }
  var script = document.createElement("script");
  script.src = "/_vercel/insights/script.js";
  script.defer = true;
  document.head.appendChild(script);
})();
