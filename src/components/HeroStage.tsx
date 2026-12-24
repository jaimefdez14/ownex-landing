import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../lib/cn";

/**
 * El panel de la portada y su halo verde, desde tableta - 24/12/2026 (Jaime).
 *
 * El telefono ya llevaba un halo detras de la ficha de la ronda. Aqui es la misma
 * luz a tamano de escritorio, con tres movimientos:
 *
 *  1. Dos focos que derivan despacio, solo con CSS (`.halo-foco`).
 *  2. El halo se acerca al cursor con inercia, sin bajar nunca del panel, y el panel se inclina hasta 2 grados.
 *  3. Al bajar, el panel se queda enganchado un instante y se apaga (`.fx-panel`).
 *
 * El halo va FUERA del bloque que entra con `hero-in-panel` y con `z` negativo: una
 * animacion de transformacion crea su propio contexto de apilamiento, y dentro de
 * el la luz taparia el texto de la columna de al lado.
 *
 * En tactil no hay cursor, y con movimiento reducido no se mueve nada: queda el
 * halo quieto. El bucle se para solo en cuanto alcanza al cursor.
 */

const HALO_SHIFT = 24;
const MAX_TILT = 2;

export function HeroStage({ children, className, seq = "140ms" }: { children: ReactNode; className?: string; seq?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = stageRef.current?.closest("section");
    const halo = haloRef.current;
    const tilt = tiltRef.current;
    if (!section || !halo || !tilt) return;

    const canMove = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let raf = 0;

    const tick = () => {
      now.x += (target.x - now.x) * 0.06;
      now.y += (target.y - now.y) * 0.06;
      const settled = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) < 0.002;
      if (settled) {
        now.x = target.x;
        now.y = target.y;
      }
      halo.style.transform = `translate3d(${now.x * HALO_SHIFT}px, ${Math.min(now.y, 0) * HALO_SHIFT}px, 0)`;
      tilt.style.transform =
        now.x === 0 && now.y === 0
          ? ""
          : `perspective(1200px) rotateX(${-now.y * MAX_TILT}deg) rotateY(${now.x * MAX_TILT}deg)`;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (!canMove.matches || event.pointerType === "touch") return;
      target.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.y = (event.clientY / window.innerHeight) * 2 - 1;
      wake();
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      wake();
    };

    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={stageRef} className={cn("relative", className)}>
      <div aria-hidden="true" className="fx-halo-panel pointer-events-none absolute inset-0 -z-10">
        <div ref={haloRef} className="halo-entra absolute inset-0">
          <span className="halo-foco halo-foco-1" />
          <span className="halo-foco halo-foco-2" />
        </div>
      </div>
      <div className="hero-in-panel" style={{ "--seq": seq } as React.CSSProperties}>
        <div className="fx-panel">
          <div ref={tiltRef}>{children}</div>
        </div>
      </div>
    </div>
  );
}
