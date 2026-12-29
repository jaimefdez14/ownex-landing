import { createContext, useContext, type ReactNode } from "react";
import { BOOKING, CALCULATOR, HOME, INSTITUTIONAL } from "../i18n/routes";

/**
 * Que documento se esta pintando: la landing, la pagina suelta de la calculadora
 * de costes (21/12/2026), la de reserva (26/12/2026) o Ownex Institutional. Lo leen los componentes compartidos (pie, conmutador de
 * idioma) para que sus enlaces apunten a la pagina correcta.
 */
export type PageKind = "home" | "calculator" | "booking" | "institutional";

export const PAGE_ROUTES = { home: HOME, calculator: CALCULATOR, booking: BOOKING, institutional: INSTITUTIONAL };

export function pageFromPath(pathname: string): PageKind {
  const clean = pathname.endsWith("/") ? pathname : `${pathname}/`;
  if (clean === CALCULATOR.es || clean === CALCULATOR.en) return "calculator";
  if (clean === INSTITUTIONAL.es || clean === INSTITUTIONAL.en) return "institutional";
  return clean === BOOKING.es || clean === BOOKING.en ? "booking" : "home";
}

const PageContext = createContext<PageKind>("home");

export function PageProvider({ page, children }: { page: PageKind; children: ReactNode }) {
  return <PageContext.Provider value={page}>{children}</PageContext.Provider>;
}

export function usePage(): PageKind {
  return useContext(PageContext);
}
