/*
  Captacion en los articulos (26/12/2026). Los articulos son HTML sin React.

  1. Pasa los parametros de campaña a los enlaces de reserva, para no perder de
     donde llega cada solicitud.
  2. Envia el formulario de suscripcion a la misma funcion que la portada. El texto
     del permiso se lee de la propia pagina, asi que se guarda lo que se ha visto.

  Sin cookies ni almacenamiento. Sin JavaScript, el formulario no se muestra.
*/
(function () {
  var es = document.documentElement.lang !== "en";
  var campos = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var origen = new URLSearchParams(location.search);
  var utm = {};
  campos.forEach(function (campo) {
    if (origen.get(campo)) utm[campo] = origen.get(campo);
  });

  if (Object.keys(utm).length > 0) {
    document.querySelectorAll('a[href="/reservar/"], a[href="/en/book/"]').forEach(function (enlace) {
      enlace.href += "?" + new URLSearchParams(utm);
    });
  }

  var form = document.querySelector(".sub-form");
  if (!form) return;
  form.hidden = false;

  var aviso = form.querySelector(".sub-error");
  var boton = form.querySelector("button");

  function error(texto, campo) {
    aviso.textContent = texto;
    form.email.toggleAttribute("aria-invalid", campo === form.email);
    form.novedades.toggleAttribute("aria-invalid", campo === form.novedades);
    if (campo) campo.focus();
  }

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    if (form._gotcha.value) return;
    var email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return error(es ? "Indica un email válido." : "Enter a valid email.", form.email);
    }
    if (!form.novedades.checked) {
      return error(es ? "Marca la casilla para poder escribirte." : "Tick the box so we can write to you.", form.novedades);
    }
    error("");
    boton.disabled = true;

    fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(
        Object.assign(
          {
            origen: "boletin",
            email: email,
            novedades: true,
            idioma: es ? "es" : "en",
            pagina: location.pathname,
            permiso_texto: form.querySelector(".sub-permiso span").textContent.trim(),
            referrer: document.referrer || "directo",
          },
          utm,
        ),
      ),
    })
      .then(function (respuesta) {
        if (!respuesta.ok) throw new Error(String(respuesta.status));
        var hecho = document.querySelector(".sub-ok");
        form.hidden = true;
        hecho.hidden = false;
        hecho.focus();
      })
      .catch(function () {
        boton.disabled = false;
        error(es ? "No se ha podido enviar. Inténtalo de nuevo." : "It couldn't be sent. Try again.");
      });
  });
})();
