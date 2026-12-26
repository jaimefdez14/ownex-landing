import { useId, useRef, useState } from "react";
import { Button } from "./ui/Button";
import { PermissionCheckbox } from "./ui/PermissionCheckbox";
import { BookingStep } from "./BookingStep";
import { ScheduleCall } from "./ScheduleCall";
import { showsCalendar } from "../lib/env";
import { isEmail, sendLead } from "../lib/lead";
import { track } from "../lib/analytics";
import { cn } from "../lib/cn";
import { useCopy, useLocale } from "../i18n/locale";
import { LEGAL } from "../i18n/routes";

/**
 * SUSCRIPCION - 26/12/2026. Para quien lee y todavia no quiere una llamada.
 *
 * Solo pide el email y el permiso, y despues ofrece agendar una llamada. Aqui la casilla es obligatoria porque lo que se
 * pide es recibir esos correos. El alta queda pendiente hasta que la persona la
 * confirma en su buzon (ver `api/lead.ts`). La version de los articulos, que son
 * HTML sin React, esta en `public/articulos/captacion.js`.
 */
const COPY = {
  es: {
    title: "No te pierdas ninguna novedad.",
    body: "Guías, artículos y novedades de Ownex en tu email.",
    email: "Email",
    placeholder: "tu@email.com",
    submit: "Suscribirme",
    emailError: "Indica un email válido.",
    permissionError: "Marca la casilla para poder escribirte.",
    network: "No se ha podido enviar. Inténtalo de nuevo.",
    sentTitle: "Revisa tu email.",
    sentBody: "Confirma la suscripción desde el mensaje que te hemos enviado.",
    call: "Si quieres, agenda también una llamada de 30 minutos.",
    legal: "Ownex Solutions, S.L. trata tu email para enviarte estas comunicaciones. Más información y derechos en la",
    legalLink: "política de privacidad",
  },
  en: {
    title: "Never miss an update.",
    body: "Guides, articles and news from Ownex in your inbox.",
    email: "Email",
    placeholder: "you@email.com",
    submit: "Subscribe",
    emailError: "Enter a valid email.",
    permissionError: "Tick the box so we can write to you.",
    network: "It couldn't be sent. Try again.",
    sentTitle: "Check your email.",
    sentBody: "Confirm your subscription from the message we have sent you.",
    call: "If you like, schedule a 30-minute call too.",
    legal: "Ownex Solutions, S.L. processes your email to send you these messages. More information and your rights in the",
    legalLink: "privacy policy",
  },
};

export function SubscribeForm() {
  const t = useCopy(COPY);
  const locale = useLocale();
  const legal = useCopy(LEGAL);
  const id = useId();
  const [email, setEmail] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; permission?: string; network?: string }>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [scheduling, setScheduling] = useState(false);
  const trap = useRef<HTMLInputElement>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (trap.current?.value) return;
    const found = {
      email: isEmail(email) ? undefined : t.emailError,
      permission: accepted ? undefined : t.permissionError,
    };
    setErrors(found);
    if (found.email || found.permission) {
      document.getElementById(found.email ? `${id}-email` : `${id}-permiso`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      await sendLead({ origen: "boletin", email: email.trim(), novedades: true, locale });
      setStatus("sent");
      track("subscribe_success");
    } catch {
      setStatus("idle");
      setErrors({ network: t.network });
    }
  };

  return (
    <>
      {/* Banda baja, sin sombra (26/12/2026): acompaña a los recursos, no compite con ellos. */}
      <div className="mt-10 grid gap-4 rounded-xl border border-border p-5 sm:mt-12 sm:px-8 sm:py-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-12">
        <div>
          <h3 className="text-[20px] font-medium leading-[26px] tracking-[-0.015em] text-foreground">{t.title}</h3>
          <p className="mt-1 text-body text-text-secondary">{t.body}</p>
        </div>

        {status === "sent" ? (
          <div role="status">
            <p className="text-body font-medium text-foreground">{t.sentTitle}</p>
            <p className="text-body text-text-secondary">
              {t.sentBody}
              {showsCalendar && !scheduling ? ` ${t.call}` : null}
            </p>
            {showsCalendar && !scheduling ? <ScheduleCall compact onOpen={() => setScheduling(true)} /> : null}
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} className="js-only">
            <div className="flex gap-2 max-[359px]:flex-col">
              <label htmlFor={`${id}-email`} className="sr-only">
                {t.email}
              </label>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={t.placeholder}
                maxLength={200}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? `${id}-email-error` : undefined}
                className={cn(
                  "min-h-touch w-full min-w-0 flex-1 rounded-md border bg-background px-4 text-[16px] text-foreground transition-all",
                  "placeholder:text-text-tertiary focus:border-emerald-400 focus:outline-none focus:ring-[3px] focus:ring-emerald-400/20 sm:text-body",
                  errors.email ? "border-danger" : "border-border",
                )}
              />
              <Button type="submit" variant="secondary" loading={status === "sending"}>
                {t.submit}
              </Button>
            </div>
            {errors.email ? (
              <p id={`${id}-email-error`} role="alert" className="mt-2 text-caption text-danger">
                {errors.email}
              </p>
            ) : null}
            <PermissionCheckbox
              id={`${id}-permiso`}
              checked={accepted}
              onChange={setAccepted}
              error={errors.permission}
            />
            <input
              ref={trap}
              type="text"
              name="_gotcha"
              tabIndex={-1}
              aria-hidden="true"
              autoComplete="off"
              className="absolute -left-[9999px]"
            />
            {errors.network ? (
              <p role="alert" className="text-caption text-danger">
                {errors.network}
              </p>
            ) : null}
            <p className={cn("text-caption text-text-tertiary", errors.permission && "mt-2")}>
              {t.legal}{" "}
              <a href={legal.privacy} className="underline underline-offset-2 hover:text-text-secondary">
                {t.legalLink}
              </a>
              .
            </p>
          </form>
        )}
      </div>
      {scheduling ? (
        <div className="mt-6">
          <BookingStep steps={false} />
        </div>
      ) : null}
    </>
  );
}
