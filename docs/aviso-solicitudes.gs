/**
 * Registro y aviso de solicitudes de la web. Google Apps Script.
 *
 * Cada solicitud añade una fila a la hoja y manda un correo a la cuenta que
 * instala el script. Las suscripciones por email solo añaden la fila, con el texto
 * que acepto la persona y la fecha. Responder a ese correo contesta directamente al contacto.
 *
 * INSTALACION
 *   1. Con la cuenta de ownex.co, crear una hoja de calculo en blanco.
 *   2. Extensiones > Apps Script, borrar lo que haya y pegar este archivo.
 *   3. Implementar > Nueva implementacion > Aplicacion web.
 *      Ejecutar como: Yo. Quien tiene acceso: Cualquier usuario.
 *   4. Copiar la URL que acaba en /exec y ponerla en Vercel como
 *      LEAD_REGISTRY_WEBHOOK (Production). Volver a desplegar.
 *
 * La URL es la unica llave: quien la tenga puede escribir en la hoja. No se
 * publica ni se guarda en el repositorio.
 */

const COLUMNAS = [
  "fecha", "estado", "nombre", "apellido", "email", "marca", "mensaje", "novedades",
  "idioma", "origen", "modalidad", "referrer",
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
  "pagina", "permiso_texto",
];

/** Un texto que empieza por =, +, - o @ se ejecutaria como formula. */
function seguro(valor) {
  if (valor === true) return "sí";
  if (valor === false || valor === undefined || valor === null) return "";
  const texto = String(valor);
  return /^[=+\-@\t\r]/.test(texto) ? "'" + texto : texto;
}

function doPost(e) {
  const lead = JSON.parse(e.postData.contents);

  const cerrojo = LockService.getScriptLock();
  cerrojo.waitLock(8000);
  try {
    const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (hoja.getLastRow() === 0) hoja.appendRow(COLUMNAS);
    hoja.appendRow(COLUMNAS.map(function (columna) { return seguro(lead[columna]); }));
    SpreadsheetApp.flush();
  } finally {
    cerrojo.releaseLock();
  }

  if (lead.origen === "boletin") return respuesta();

  /* La fila ya esta guardada: un fallo del correo no debe perderla. */
  try {
    const nombre = [lead.nombre, lead.apellido].filter(String).join(" ");
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      replyTo: lead.email,
      subject: ("Solicitud web: " + (lead.marca || lead.email)).replace(/[\r\n]+/g, " "),
      body: [
        "Nombre: " + nombre,
        "Email: " + lead.email,
        "Compañía: " + lead.marca,
        "Idioma: " + (lead.idioma || "es"),
        "Acepta novedades: " + (lead.novedades ? "sí" : "no"),
        "",
        lead.mensaje || "Sin mensaje.",
      ].join("\n"),
    });
  } catch (error) {
    console.error(error);
  }

  return respuesta();
}

function respuesta() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
