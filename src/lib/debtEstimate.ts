/**
 * Lógica de la calculadora de la landing, modalidad de deuda.
 *
 * Usa las mismas tarifas que equity (`capitalEstimate.ts`): comisión de éxito por
 * tramos, alta, cuota de la plataforma, registro con mínimo y titulares extra. Lo que
 * cambia:
 *
 *  - Hay cupón (fijo y variable) y plazo, y el principal se devuelve al vencimiento.
 *  - La cuota se paga durante el plazo y, como mínimo, durante la permanencia.
 *  - No hay dilución. En su lugar se muestra el coste efectivo anual: la tasa que
 *    iguala el neto recibido con el valor actual de todo lo que se paga.
 *
 * El extremo bajo paga solo el cupón fijo, con el precio estándar de Ownex; el alto,
 * también el variable, con el precio de Ownex por 1,2 (12/12/2026).
 *
 * COMISARIO DEL SINDICATO (06/12/2026, a petición de Jaime). La deuda lleva sindicato de
 * obligacionistas y su comisario cobra aparte, con la propuesta de DataBitlaw (Fernando
 * Ramos, correos del 01/10/2026): 1.000 € fijos al emitir (`COMISARIO_FIJO`) y una cuota
 * mensual por tramos del importe nominal de la emisión durante todo el plazo
 * (`TRAMOS_COMISARIO`). Notaría del sindicato y descuentos por varias emisiones, fuera.
 */

import {
  PERMANENCIA_MINIMA_ANIOS,
  CUOTA_ANUAL,
  FACTOR_ALTO,
  comisionExito,
  costeAnual,
  quiebrosDeEmision,
  ERIR_ANUAL_MINIMO,
  ERIR_ANUAL_RATE,
  TERCEROS,
  TITULARES_INCLUIDOS,
  tercerosDeEmision,
} from "./capitalEstimate";

export { ERIR_ANUAL_MINIMO, ERIR_ANUAL_RATE };

/** Alta del comisario del sindicato de obligacionistas, en euros, al emitir. */
export const COMISARIO_FIJO = 1000;

/** Cuota mensual del comisario por tramos del importe nominal. `hasta` en euros. */
export const TRAMOS_COMISARIO: ReadonlyArray<{ hasta: number; mensual: number }> = [
  { hasta: 250_000, mensual: 100 },
  { hasta: 2_000_000, mensual: 200 },
  { hasta: 4_000_000, mensual: 300 },
  { hasta: 8_000_000, mensual: 400 },
  { hasta: Infinity, mensual: 500 },
];

/** Cuota anual del comisario para un importe emitido. */
export function comisarioAnual(gross: number): number {
  const g = Math.max(0, gross);
  if (g <= 0) return 0;
  const tramo = TRAMOS_COMISARIO.find((t) => g <= t.hasta) ?? TRAMOS_COMISARIO[TRAMOS_COMISARIO.length - 1];
  return tramo.mensual * 12;
}

/** Coste anual de la deuda: el de equity más el comisario. */
function costeAnualDeuda(gross: number, investors: number, factor = 1): number {
  return costeAnual(gross, investors, factor) + comisarioAnual(gross);
}

/** Costes de terceros de una emisión de deuda, en euros: los de equity más el comisario. */
export const DEBT_FIXED_COST_LOW = TERCEROS + COMISARIO_FIJO;
export const DEBT_FIXED_COST_HIGH = TERCEROS + COMISARIO_FIJO;

/**
 * Valores del capital donde cambia la pendiente del coste total en deuda: los de los
 * gastos de emisión, donde el porcentaje del registro supera su mínimo y donde los
 * titulares superan los incluidos (depende del ticket medio).
 */
export function quiebrosDeuda(avgTicket: number): number[] {
  const q = [...quiebrosDeEmision(), ERIR_ANUAL_MINIMO / ERIR_ANUAL_RATE];
  if (avgTicket > 0) q.push(TITULARES_INCLUIDOS * avgTicket);
  /*
    La cuota del comisario salta al cambiar de tramo. Se dibuja como un escalón: un
    vértice en el límite y otro un euro después, con la cuota del tramo siguiente.
  */
  for (const { hasta } of TRAMOS_COMISARIO) {
    if (Number.isFinite(hasta)) q.push(hasta, hasta + 1);
  }
  return q.sort((a, b) => a - b);
}

/** Años de cuota que no cubre el plazo, cuando es más corto que la permanencia. */
function aniosCuotaExtra(years: number): number {
  return Math.max(0, PERMANENCIA_MINIMA_ANIOS - years);
}

export const CUPON_FIJO_POR_DEFECTO = 5;
export const CUPON_VARIABLE_POR_DEFECTO = 3;
export const PLAZO_POR_DEFECTO = 3;

/*
  Atajos de la interfaz.

  LOS DE LOS CUPONES SON TRES Y NO CUATRO. Los dos campos comparten una fila de dos
  columnas para que la tarjeta de deuda ocupe lo mismo que la de equity, y en los
  ~154px que le tocan a cada uno solo caben tres pastillas (ver la variante compacta de
  `Presets` en `CalculatorSection.tsx`). La cuarta partiria la fila en dos renglones,
  que es justo el alto que la compresion existe para no gastar.

  QUE TRES, EN EL FIJO: 5, 10 y 12 %, elegidos por Jaime el 05/09/2026. No son tres
  escalones de una misma zona sino tres POSICIONES distintas, que es mas util para
  tantear: el 5 es la horquilla de ENISA (4,75-6,25 %), el 10 y el 12 llevan a totales
  del orden de lo que hoy se coloca en el mercado y por encima.

  Queda dicho, porque el dato existe y no conviene que se pierda: con el fijo en 12 y el
  variable en 5 el cupon total son 17 %, por encima del rango que comunican las
  emisiones comparables (8,5 % a 12,8 % anual, ver el docblock de arriba). La eleccion
  es de Jaime y esta tomada a sabiendas.

  EN EL VARIABLE, el CERO es el atajo que de verdad importa -- deja ver de un toque
  cuanto cuesta la parte que se paga pase lo que pase -- y por encima quedan el valor de
  partida y uno agresivo.

  El plazo conserva sus cuatro: va a ancho completo de la columna, asi que le caben.
*/
export const TRAMOS_CUPON_FIJO = [5, 10, 12];
export const TRAMOS_CUPON_VARIABLE = [0, 3, 5];
export const TRAMOS_PLAZO = [2, 3, 5, 7];

/**
 * Gastos de emisión de la deuda: terceros más la comisión de éxito. Desde el 12/12/2026
 * la comisión va del precio estándar (×1) en el extremo bajo a ×1,2 en el alto. Los
 * terceros son los reales en los dos.
 */
export function setupRangeForGross(gross: number): { low: number; high: number } {
  const pago = tercerosDeEmision(gross) - TERCEROS;
  return {
    low: DEBT_FIXED_COST_LOW + pago + comisionExito(gross),
    high: DEBT_FIXED_COST_HIGH + pago + comisionExito(gross, FACTOR_ALTO),
  };
}

export type DebtTerms = {
  /** Cupon fijo anual: se paga pase lo que pase. En tanto por ciento (5 es un 5 %). */
  couponFixed: number;
  /** Tramo variable anual: solo se paga si el negocio llega. En tanto por ciento. */
  couponVariable: number;
  /** Plazo del instrumento, en anos. */
  years: number;
};

/**
 * Coste TOTAL de la financiacion durante toda la vida del instrumento, en euros sin
 * descontar: gastos de emision, cupon, coste anual y la cuota de permanencia que el
 * plazo no cubra. Es lo que dibuja el grafico en deuda. `avgTicket` da el numero de
 * titulares para un capital dado.
 */
export function totalCostRangeForGross(
  gross: number,
  { couponFixed, couponVariable, years }: DebtTerms,
  avgTicket: number,
): { low: number; high: number } {
  const g = Math.max(0, gross);
  const t = Math.max(0, years);
  const setup = setupRangeForGross(g);
  const fijo = g * (Math.max(0, couponFixed) / 100) * t;
  const variable = g * (Math.max(0, couponVariable) / 100) * t;
  const investors = avgTicket > 0 ? g / avgTicket : 0;
  const extra = CUOTA_ANUAL * aniosCuotaExtra(t);
  const anualLow = costeAnualDeuda(g, investors) * t + extra;
  const anualHigh = costeAnualDeuda(g, investors, FACTOR_ALTO) * t + extra * FACTOR_ALTO;

  return {
    low: setup.low + fijo + anualLow,
    high: setup.high + fijo + variable + anualHigh,
  };
}

/**
 * Tasa anual que iguala el valor actual de los pagos con el neto recibido.
 *
 * Biseccion y no Newton: no necesita derivada, no diverge y termina en un numero fijo de
 * vueltas, asi que da el mismo resultado en el servidor y en el navegador.
 *
 * El intervalo de busqueda llega al 500{NB}%. No es un capricho: si el escenario es tan
 * pequeno que los gastos de emision se comen el bruto (un inversor con el ticket minimo),
 * el neto recibido es cero o negativo y no existe tasa que iguale nada. En ese caso la
 * biseccion devuelve el tope del intervalo, que es una cifra absurda para un escenario
 * absurdo -- y que la pantalla nunca llega a pedir, porque ese caso cae en el estado
 * "faltan supuestos" de la seccion.
 */
function tasaEfectiva(neto: number, pagoAnual: number, principal: number, years: number): number {
  if (neto <= 0 || years <= 0) return 5;

  const valorActual = (r: number) => {
    let v = -neto;
    for (let i = 1; i <= years; i += 1) {
      v += (pagoAnual + (i === years ? principal : 0)) / Math.pow(1 + r, i);
    }
    return v;
  };

  let bajo = 0;
  let alto = 5;
  /* 100 vueltas dejan el intervalo por debajo de la precision de un double. */
  for (let k = 0; k < 100; k += 1) {
    const medio = (bajo + alto) / 2;
    if (valorActual(medio) > 0) bajo = medio;
    else alto = medio;
  }
  return (bajo + alto) / 2;
}

export type DebtEstimateInput = {
  investors: number;
  avgTicket: number;
} & DebtTerms;

export type DebtEstimateResult = {
  /** Capital que se puede captar en este escenario: inversores x ticket medio. */
  gross: number;
  /** Extremos del coste de estructurar, que se paga una sola vez. */
  setupLow: number;
  setupHigh: number;
  /** Extremos del capital que llega de verdad a la cuenta: bruto menos ese coste. */
  netLow: number;
  netHigh: number;
  /** Cupon FIJO pagado durante todo el plazo, en euros. Se paga pase lo que pase. */
  interestFixed: number;
  /** Tramo VARIABLE durante todo el plazo, en euros. Solo si el negocio llega. */
  interestVariable: number;
  /** Extremos del coste total de la financiacion durante todo el plazo. */
  totalCostLow: number;
  totalCostHigh: number;
  /** Principal mas cupon fijo: el suelo de lo que la marca devuelve. */
  repaymentLow: number;
  /** Principal mas cupon fijo y variable: el techo. */
  repaymentHigh: number;
  /** Extremos del coste efectivo anual, en tanto por ciento. Tasa interna, no media. */
  annualRateLow: number;
  annualRateHigh: number;
};

export function estimateDebt({
  investors,
  avgTicket,
  couponFixed,
  couponVariable,
  years,
}: DebtEstimateInput): DebtEstimateResult {
  const gross = investors * avgTicket;
  const t = Math.max(1, years);
  const fijo = Math.max(0, couponFixed) / 100;
  const variable = Math.max(0, couponVariable) / 100;

  const setup = setupRangeForGross(gross);
  const interestFixed = gross * fijo * t;
  const interestVariable = gross * variable * t;
  const total = totalCostRangeForGross(gross, { couponFixed, couponVariable, years: t }, avgTicket);

  /*
    Los dos extremos son dos operaciones distintas, no la misma con un margen: la de
    abajo paga solo el cupon fijo, tiene el mantenimiento bajo y unos gastos de emision
    bajos; la de arriba paga tambien el variable, con el mantenimiento y los gastos
    altos. Cada una tiene su propia tasa.
  */
  const anualLow = costeAnualDeuda(gross, investors);
  const anualHigh = costeAnualDeuda(gross, investors, FACTOR_ALTO);
  const finalExtra = CUOTA_ANUAL * aniosCuotaExtra(t);
  const tasaLow = tasaEfectiva(gross - setup.low, gross * fijo + anualLow, gross + finalExtra, t);
  const tasaHigh = tasaEfectiva(
    gross - setup.high,
    gross * (fijo + variable) + anualHigh,
    gross + finalExtra * FACTOR_ALTO,
    t,
  );

  return {
    gross,
    setupLow: setup.low,
    setupHigh: setup.high,
    netLow: gross - setup.high,
    netHigh: gross - setup.low,
    interestFixed,
    interestVariable,
    totalCostLow: total.low,
    totalCostHigh: total.high,
    repaymentLow: gross + interestFixed,
    repaymentHigh: gross + interestFixed + interestVariable,
    /*
      El extremo bajo lleva SOLO el cupon fijo y el alto los dos, que es lo que convierte
      esta horquilla en la respuesta a "cuanto me cuesta si va mal y cuanto si va bien".
    */
    annualRateLow: tasaLow * 100,
    annualRateHigh: tasaHigh * 100,
  };
}
