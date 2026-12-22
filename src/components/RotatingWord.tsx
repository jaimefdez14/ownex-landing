import { useEffect, useState } from "react";

/**
 * PALABRA QUE ROTA EN EL TITULAR - 20/12/2026.
 *
 * "Convierte a tu comunidad en accionistas / inversores / socios." La primera
 * palabra es la que se prerenderiza visible (la que ven los buscadores y quien no
 * tiene JavaScript). `aria-live="off"` evita que un lector de pantalla anuncie
 * cada cambio.
 *
 * ARREGLO 20/12/2026: al cambiar de palabra cambiaba el ancho, la linea se
 * recolocaba y la pagina daba un salto. Ahora las palabras se apilan en la misma
 * celda de una rejilla: el hueco mide siempre lo que la mas larga y solo la
 * activa es visible.
 *
 * Con movimiento reducido no rota: se queda en la primera palabra.
 */
export function RotatingWord({ words, interval = 2600, className, wordClassName = "justify-self-start" }: { words: string[]; interval?: number; className?: string; wordClassName?: string }) {
  const [tick, setTick] = useState(0);
  const index = tick % words.length;

  useEffect(() => {
    if (words.length < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setTick((t) => t + 1), interval);
    return () => window.clearInterval(id);
  }, [words, interval]);

  return (
    <span className={className}>
      <span aria-live="off" className="word-rotate-wrap align-bottom">
        {words.map((w, i) => (
          <span
            key={i === index ? `on-${tick}` : `w-${i}`}
            aria-hidden={i === index ? undefined : true}
            className={`${wordClassName} ${i === index ? (tick === 0 ? "word-rotate-static" : "word-rotate-in") : "invisible"}`}
            style={{ gridArea: "1 / 1" }}
          >
            {w}
          </span>
        ))}
      </span>
    </span>
  );
}
