import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Send } from "lucide-react";
import { Button } from "./ui/Button";
import { Field, TextareaField } from "./ui/Field";
import { PermissionCheckbox } from "./ui/PermissionCheckbox";
import { BookingStep } from "./BookingStep";
import { BookingSteps } from "./BookingSteps";
import { ScheduleCall } from "./ScheduleCall";
import { contactEmail, hasContactEmail, showsCalendar } from "../lib/env";
import { isEmail, sendLead } from "../lib/lead";
import { track } from "../lib/analytics";
import { useCopy, useLocale, type Localized } from "../i18n/locale";
import { LEGAL } from "../i18n/routes";

/**
 * Formulario de contacto.
 *
 * El del proyecto de Lovable no enviaba nada: su `handleSubmit` hacia
 * `setSubmitted(true)` y punto. Sin destino, sin validacion propia, sin estado de
 * error, sin proteccion contra robots y sin correo de confirmacion. Un lead
 * cualificado rellenaba el formulario, veia "Mensaje enviado" y se perdia.
 *
 * Aqui se conserva su aspecto exacto y se le conecta el circuito real que ya
 * funcionaba en la v1: POST al endpoint configurable, campo trampa, descarte de
 * envios instantaneos, validacion con mensajes propios, estado de fallo y aviso
 * interno mas correo de confirmacion desde `api/lead.ts`.
 *
 * Se conserva ademas el campo de empresa, que el original no tenia: es el dato
 * que cualifica al lead y el que usa el asunto del aviso interno.
 *
 * DOS RECORRIDOS - 26/12/2026. Los mismos tres datos en los dos.
 *
 *   contact   La ventana y la seccion de contacto. Al enviar, confirma y ofrece
 *             agendar una llamada, que es opcional.
 *   call      La pagina de reserva. Los datos son el paso 1 y el calendario, el 2.
 *
 * Sin `VITE_CALENDAR_URL` no hay calendario en ninguno de los dos.
 */

/** Institutional añade un campo opcional sobre el activo y la operacion. */
const INSTITUTIONAL_COPY = {
  es: {
    label: "Activo, importe, plazo e inversores previos",
    placeholder: "Nave logística arrendada, 5\u00a0M€ a cinco años, 300 inversores en operaciones anteriores",
  },
  en: {
    label: "Asset, amount, term and previous investors",
    placeholder: "Leased logistics building, €5M over five years, 300 investors in previous deals",
  },
};

type FieldName = "nombre" | "email" | "marca";
type Errors = Partial<Record<FieldName, string>>;

type Copy = {
  missing: Record<FieldName, string>;
  emailInvalid: string;
  network: string;
  sentTitle: string;
  sentBody: string;
  contactTitle: string;
  contactBody: string;
  send: string;
  reply: string;
  cookies: string;
  nameLabel: string;
  emailLabel: string;
  emailPlaceholder: string;
  companyLabel: string;
  submit: string;
  consentBefore: string;
  consentLink: string;
};

const COPY: Localized<Copy> = {
  es: {
    missing: {
      nombre: "Indica tu nombre.",
      email: "Indica tu email.",
      marca: "Indica tu empresa.",
    },
    emailInvalid: "El email no es válido.",
    network: hasContactEmail
      ? `No se ha podido enviar. Inténtalo de nuevo o escribe a ${contactEmail}.`
      : "No se ha podido enviar. Inténtalo de nuevo.",
    sentTitle: "Solicitud recibida.",
    sentBody: "Te escribiremos para fijar la hora.",
    contactTitle: "Mensaje enviado.",
    contactBody: "Te contactaremos en breve. Si lo prefieres, agenda ya una llamada de 30 minutos.",
    send: "Enviar",
    reply: "Respondemos en 24 horas laborables.",
    cookies: "La hora se reserva en Google Calendar, que usa sus propias cookies.",
    nameLabel: "Nombre y apellidos",
    emailLabel: "Email",
    emailPlaceholder: "nombre@empresa.com",
    companyLabel: "Empresa",
    submit: showsCalendar ? "Elegir hora" : "Solicitar llamada",
    consentBefore:
      "Ownex Solutions, S.L. trata tus datos para gestionar esta solicitud. Puedes ejercer tus derechos en privacidad@ownex.co. Más información en la",
    consentLink: "política de privacidad",
  },
  en: {
    missing: {
      nombre: "Enter your name.",
      email: "Enter your email.",
      marca: "Enter your company.",
    },
    emailInvalid: "The email is not valid.",
    network: hasContactEmail
      ? `It couldn't be sent. Try again or write to ${contactEmail}.`
      : "It couldn't be sent. Try again.",
    sentTitle: "Request received.",
    sentBody: "We'll write to you to set a time.",
    contactTitle: "Message sent.",
    contactBody: "We'll be in touch shortly. If you prefer, schedule a 30-minute call now.",
    send: "Send",
    reply: "We reply within 24 working hours.",
    cookies: "The time is booked in Google Calendar, which uses its own cookies.",
    nameLabel: "Full name",
    emailLabel: "Email",
    emailPlaceholder: "name@company.com",
    companyLabel: "Company",
    submit: showsCalendar ? "Pick a time" : "Request a call",
    consentBefore:
      "Ownex Solutions, S.L. processes your data to handle this request. You can exercise your rights at privacidad@ownex.co. More information in the",
    consentLink: "privacy policy",
  },
};

function validate(values: Record<FieldName, string>, copy: Copy, field?: FieldName): Errors {
  const all: Errors = {};

  if (values.nombre.trim().length < 2) all.nombre = copy.missing.nombre;
  if (values.email.trim().length === 0) all.email = copy.missing.email;
  else if (!isEmail(values.email)) all.email = copy.emailInvalid;
  if (values.marca.trim().length < 2) all.marca = copy.missing.marca;

  if (!field) return all;
  return all[field] ? { [field]: all[field] } : {};
}

export function LeadForm({
  flow = "contact",
  institutional = false,
}: { flow?: "contact" | "call"; institutional?: boolean }) {
  const t = useCopy(COPY);
  const it = useCopy(INSTITUTIONAL_COPY);
  const [message, setMessage] = useState("");
  const legal = useCopy(LEGAL);
  const locale = useLocale();
  /* La portada tiene dos copias (ventana y seccion): sin prefijo compartirian ids. */
  const id = useId();
  const [values, setValues] = useState<Record<FieldName, string>>({
    nombre: "",
    email: "",
    marca: "",
  });
  const [news, setNews] = useState(false);
  const isCall = flow === "call";
  const [scheduling, setScheduling] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);

  const renderedAt = useRef(0);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    renderedAt.current = Date.now();
  }, []);

  useEffect(() => {
    /* Con calendario, el foco lo toma `BookingStep`. */
    if (status === "sent") successRef.current?.focus();
  }, [status]);

  const onFirstFocus = () => {
    if (started) return;
    setStarted(true);
    track("form_start");
  };

  const setValue = (field: FieldName) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const onBlurField = (field: FieldName) => () => {
    setErrors((current) => ({ ...current, ...validate(values, t, field) }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const form = event.currentTarget;
    const honeypot = (form.elements.namedItem("_gotcha") as HTMLInputElement | null)?.value ?? "";

    if (honeypot.trim().length > 0) return;
    if (Date.now() - renderedAt.current < 2000) return;

    const found = validate(values, t);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const firstField = Object.keys(found)[0];
      form.querySelector<HTMLElement>(`[name="${firstField}"]`)?.focus();
      return;
    }

    setStatus("sending");

    try {
      const [nombre, ...apellido] = values.nombre.trim().split(/\s+/);
      await sendLead({
        /* Etiqueta el contacto en la audiencia y en el registro. */
        origen: institutional ? "institucional" : isCall ? "reserva" : "contacto",
        nombre,
        apellido: apellido.join(" "),
        email: values.email.trim(),
        marca: values.marca.trim(),
        ...(message.trim() ? { mensaje: message.trim() } : {}),
        novedades: news,
        locale,
      });

      setStatus("sent");
      track("form_submit_success");
    } catch (error) {
      setStatus("idle");
      setSubmitError(t.network);
      track("form_submit_error", { reason: error instanceof Error ? error.message : "desconocido" });
    }
  };

  if (status === "sent" && showsCalendar && (isCall || scheduling)) return <BookingStep steps={isCall} />;

  if (status === "sent") {
    return (
      <div ref={successRef} role="status" tabIndex={-1} className="glass-card p-10 text-center">
        <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-md bg-accent-soft">
          <Send aria-hidden="true" size={20} className="text-accent-ink" />
        </span>
        <h3 className="mb-2 text-title text-foreground">
          {showsCalendar || !isCall ? t.contactTitle : t.sentTitle}
        </h3>
        <p className="text-body text-text-secondary">
          {showsCalendar ? t.contactBody : isCall ? t.sentBody : t.reply}
        </p>
        {showsCalendar ? <ScheduleCall onOpen={() => setScheduling(true)} /> : null}
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} onFocus={onFirstFocus} className={institutional ? "max-w-[640px] space-y-5" : "glass-card space-y-5 p-5 sm:p-8 md:p-10"}>
      {isCall && showsCalendar ? <BookingSteps current={1} /> : null}

      {/*
        UN CAMPO, NO DOS - 26/08/2026. "Nombre" y "Apellido" eran dos casillas
        separadas, y con ellas el formulario pedia cinco datos para agendar una
        llamada. Cada campo de un formulario cuesta conversion, y separar el
        nombre no aportaba nada: al enviar se parte por el primer espacio, que es
        exactamente lo que hacia la persona al rellenarlo.

        `autoComplete="name"` en vez de `given-name`/`family-name`: el navegador
        rellena el nombre completo de una vez.
      */}
      <Field
        id={`${id}-nombre`}
        name="nombre"
        label={t.nameLabel}
        autoComplete="name"
        maxLength={160}
        value={values.nombre}
        onChange={setValue("nombre")}
        onBlur={onBlurField("nombre")}
        error={errors.nombre}
      />

      <Field
        id={`${id}-email`}
        name="email"
        label={t.emailLabel}
        type="email"
        inputMode="email"
        placeholder={t.emailPlaceholder}
        autoComplete="email"
        maxLength={255}
        value={values.email}
        onChange={setValue("email")}
        onBlur={onBlurField("email")}
        error={errors.email}
      />

      <Field
        id={`${id}-marca`}
        name="marca"
        label={t.companyLabel}
        autoComplete="organization"
        maxLength={160}
        value={values.marca}
        onChange={setValue("marca")}
        onBlur={onBlurField("marca")}
        error={errors.marca}
      />

      {institutional ? (
        <div className="[&_textarea]:w-full">
          <TextareaField
            id={`${id}-mensaje`}
            label={it.label}
            optional
            rows={4}
            maxLength={2000}
            placeholder={it.placeholder}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>
      ) : null}

      {/*
        Opcional y sin marcar: publicidad por correo solo con permiso expreso
        (art. 21 de la Ley 34/2002). Contestar a la solicitud no depende de ella.
      */}
      <PermissionCheckbox id={`${id}-permiso`} checked={news} onChange={setNews} />

      {/* Campo trampa. Invisible para una persona, tentador para un robot. */}
      <input
        type="text"
        name="_gotcha"
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
        className="absolute -left-[9999px]"
      />

      <Button type="submit" size="lg" fullWidth loading={status === "sending"}>
        {isCall ? t.submit : t.send}
        <ArrowRight aria-hidden="true" size={16} />
      </Button>

      <p className="text-caption text-text-tertiary">{isCall && showsCalendar ? t.cookies : t.reply}</p>

      {/*
        Deber de informacion en el punto de recogida (RGPD art. 13). Faltaba: el
        formulario pedia nombre, correo y compania sin decir en ninguna parte
        quien los trata ni para que, y la politica solo se alcanzaba desde el
        pie. El enlace va aqui, pegado al boton que envia, que es donde se
        recogen los datos. Desde el 22/12/2026 lleva la informacion basica del art. 11.2
        de la LOPDGDD: responsable, finalidad y derechos.
      */}
      <p className="text-caption text-text-tertiary">
        {t.consentBefore}{" "}
        <a
          href={legal.privacy}
          className="underline underline-offset-2 hover:text-text-secondary"
        >
          {t.consentLink}
        </a>
        .
      </p>

      {submitError ? (
        <p role="alert" className="text-caption text-danger">
          {submitError}
        </p>
      ) : null}
    </form>
  );
}
