/** El aviso al equipo de cada contacto de la web. */

const VIA: Record<string, string> = {
  contacto: "Solicitud de contacto",
  reserva: "Solicitud de llamada",
  institucional: "Solicitud desde Institutional",
  boletin: "Nueva suscripción",
  calculadora: "Contacto de la calculadora",
};

/**
 * Aviso interno. Solo texto plano: lo que escribe la persona nunca se interpreta.
 * Sale antes de que vea la agenda, asi que no sabe si ha llegado a reservar.
 */
export function correoAviso(lead: Record<string, unknown>, guardado: boolean) {
  const v = (nombre: string) => String(lead[nombre] ?? "");
  const nombre = [v("nombre"), v("apellido")].filter(Boolean).join(" ");
  const lineas: [string, string][] = [
    ["Nombre", nombre],
    ["Email", v("email")],
    ["Empresa", v("marca")],
    ["Origen", v("origen")],
    ["Idioma", v("idioma")],
    ["Modalidad", v("modalidad")],
    ["Página", v("pagina")],
    ["Llega desde", v("referrer")],
    ["Campaña", v("campana")],
    ["Novedades", lead.novedades ? "sí" : "no"],
  ];
  return {
    subject: `${VIA[v("origen")] ?? "Contacto de la web"}: ${v("marca") || v("email")}`.replace(/[\r\n]+/g, " ").slice(0, 200),
    text: [
      ...(guardado ? [] : ["ATENCIÓN: este contacto NO se ha guardado en la lista. Solo consta en este correo.", ""]),
      ...lineas.filter(([, valor]) => valor).map(([rotulo, valor]) => `${rotulo}: ${valor}`),
      ...(v("mensaje") ? ["", v("mensaje")] : []),
      "",
      "Si respondes a este correo, contestas directamente a esta persona.",
    ].join("\n"),
  };
}
