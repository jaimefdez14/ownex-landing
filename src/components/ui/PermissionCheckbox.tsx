import { useCopy } from "../../i18n/locale";
import { PERMISSION } from "../../lib/permission";

/** Casilla de comunicaciones. La usan la reserva (opcional) y la suscripcion (obligatoria). */
export function PermissionCheckbox({
  id,
  checked,
  onChange,
  error,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
}) {
  const text = useCopy(PERMISSION);
  return (
    <div>
      <label htmlFor={id} className="flex min-h-touch cursor-pointer items-start gap-3 py-2 text-caption text-text-secondary">
        <input
          id={id}
          type="checkbox"
          name="novedades"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-px h-5 w-5 shrink-0 cursor-pointer accent-emerald-600"
        />
        <span>{text}</span>
      </label>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-caption text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
