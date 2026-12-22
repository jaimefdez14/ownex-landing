import type { AccordionItem } from "../components/ui/Accordion";
import type { Localized } from "../i18n/locale";

/**
 * Preguntas frecuentes, tomadas literalmente del proyecto de Lovable salvo en tres
 * puntos:
 *
 *  - La pregunta sobre activos especulativos nombraba dos veces una categoria que el
 *    §0 prohibe mencionar, una en el enunciado y otra para negarla en la respuesta.
 *    Se reformula sin nombrarla: introducir el concepto para desmentirlo es justo lo
 *    que el §0 quiere evitar, porque deja la palabra en la cabeza del lector. Todo
 *    lo demas de esa respuesta queda igual.
 *  - "whitelabel" pasa a "en marca blanca", que es la forma en espanol que fija el
 *    brief. Es el unico anglicismo que se traduce.
 *  - Los importes y porcentajes llevan espacio duro antes del simbolo.
 *
 * DE ONCE A SIETE - 31/08/2026, a peticion de Jaime ("hay muchas FAQ, elimina las
 * menos relevantes tanto para movil como ordenador, o junta varias en una").
 *
 * Once preguntas son 825px de puro renglon antes de abrir ninguna (la cuenta esta
 * en `ui/Accordion.tsx`), y una lista tan larga se deja de leer: quien busca su duda
 * la busca escaneando, y a partir de cierto punto deja de escanear. El recorte no
 * quita informacion, la reagrupa. Tres fusiones y UNA sola baja:
 *
 *   fusion  "¿Que tipo de equity reciben?" + "¿Que dilucion supone?" -> `faq-equity`.
 *           Las dos contestaban lo mismo desde dos lados, y las dos terminaban en la
 *           misma frase ("una sola linea del cap table"): eso repetido dos veces en
 *           una lista de once es lo que hace que parezca que sobran preguntas.
 *
 *   fusion  "¿Que pasa despues de emitir?" -> dentro de `faq-crowdfunding`. La
 *           diferencia con el crowdfunding que esa respuesta ya enunciaba ("la
 *           relacion termina despues de la campana") es EXACTAMENTE lo que la otra
 *           desarrollaba. Estaban contando la misma tesis en dos sitios.
 *
 *   fusion  "¿Necesita la marca licencia?" + "¿Que hace Ownex y que los partners?"
 *           -> `faq-quien-responde`. Las dos son la misma pregunta del fundador:
 *           quien asume la parte regulada y quien responde de que.
 *
 *   baja    "¿Como mejora la retencion y el LTV?" Es la unica que se va entera, y se
 *           va porque no era una duda: era un argumento de venta en una seccion que
 *           se titula "¿Aun tienes dudas?". Ademas ya lo dicen, antes y mejor, la
 *           ficha de Fidelizacion del hero y la seccion de Solucion. Sus dos hechos
 *           propios (el vinculo financiero y la referencia sin comision) viven ahi.
 *
 * Los `id` pasan de correlativos (`faq-1`...`faq-10`) a nombres: con fusiones de por
 * medio, un numero deja de decir nada y ademas miente sobre el orden. No hay enlaces
 * externos a estos identificadores -- solo los usa el propio acordeon para atar
 * boton y panel-- asi que renombrarlos no rompe ninguna URL.
 *
 * RECORTE Y PUESTA AL DIA - 14/11/2026 (revision de la landing aprobada por Jaime).
 * Las respuestas bajan a dos o tres frases y se corrigen contra CONTEXTO-VIVO:
 * emision tipica de 2,5 a 7,5 M EUR, portal del inversor en un subdominio de Ownex
 * con la marca del emisor (ya no "integrado en la web del negocio"), sin "proveedor
 * en marca blanca" y sin prometer liquidez: el mercado secundario sigue abierto con
 * el despacho. Sin dos puntos explicativos.
 *
 * `JsonLd.tsx` genera el `FAQPage` a partir de esta lista, asi que los datos
 * estructurados se recortan solos.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * LOS `id` SON LOS MISMOS EN LOS DOS IDIOMAS - 16/09/2026
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Son el identificador que ata boton y panel Y el que viaja en el evento `faq_open`,
 * asi que traducirlos partiria en dos cada embudo de preguntas. El acordeon manda el
 * `id`, no el enunciado (ver `ui/Accordion.tsx`).
 *
 * En la version inglesa se conserva la ADVERTENCIA de vocabulario del §0: la pregunta
 * de los activos especulativos tampoco nombra alli la categoria prohibida, ni para
 * negarla.
 */

const NB = " ";

export const faqItems: Localized<AccordionItem[]> = {
  /*
    RECORTE 20/12/2026 (peticion de Fernando: quitar redundancias). Fuera "¿Para
    que negocios?" (lo cuentan los casos) y la parte de coste (esta en Planes).
    "¿Quien responde?" se queda en una frase: el detalle esta en el apartado legal.
  */
  es: [
    {
      id: "faq-crowdfunding",
      question: "¿Esto es crowdfunding?",
      answer:
        "No. La ronda se dirige a tu comunidad y bajo tu marca, y la relación sigue después del cierre: tus inversores consultan su posición y disfrutan de sus ventajas desde su portal.",
    },
    {
      id: "faq-equity",
      question: "¿Qué reciben exactamente los inversores?",
      answer:
        "Depende del instrumento. Con acciones, entran en el capital, normalmente a través de un vehículo que los agrupa en una sola línea de tu cap table. Con deuda, prestan a cambio de un interés, sin dilución. Las estructuras híbridas se diseñan para cada caso.",
    },
    {
      id: "faq-capital",
      question: "¿Cuánto capital puede levantar un negocio?",
      answer: `Desde unos 100.000${NB}€ hasta 12${NB}M€, el límite de la exención de folleto. Dentro de ese margen, el importe depende fundamentalmente de la capacidad de financiación de cada negocio.`,
    },
    {
      id: "faq-quien-responde",
      question: "¿Necesita el negocio licencia financiera?",
      answer:
        "No. Cualquier empresa puede emitir bajo este modelo sin necesidad de licencia alguna, desde compañías consolidadas hasta marcas pequeñas con comunidades grandes. La emisión se realiza al amparo de la Ley 6/2023, las funciones reguladas las prestan entidades autorizadas y Ownex coordina el proceso.",
    },
    {
      id: "faq-especulacion",
      question: "¿Tiene relación con activos especulativos?",
      answer:
        "No. Tus inversores reciben valores de una sociedad real, emitidos bajo la ley española. La tecnología se usa para llevar el registro y automatizar el cumplimiento.",
    },
    {
      id: "faq-coste-plazo",
      question: "¿Cuánto dura el proceso?",
      answer: "Entre 6 y 10 semanas, desde el planteamiento de la emisión hasta la apertura de la ronda.",
    },
  ],
  en: [
    {
      id: "faq-crowdfunding",
      question: "Is this crowdfunding?",
      answer:
        "No. The round is aimed at your community and runs under your brand, and the relationship continues after closing: your investors check their position and enjoy their perks from their portal.",
    },
    {
      id: "faq-equity",
      question: "What exactly do investors receive?",
      answer:
        "It depends on the instrument. With shares, they join the capital, usually through a vehicle that groups them into a single line of your cap table. With debt, they lend in exchange for interest, with no dilution. Hybrid structures are designed case by case.",
    },
    {
      id: "faq-capital",
      question: "How much capital can a business raise?",
      answer: "From around €100,000 up to €12M, the limit of the prospectus exemption. Within that range, the amount depends essentially on each business's capacity to raise finance.",
    },
    {
      id: "faq-quien-responde",
      question: "Does the business need a financial licence?",
      answer:
        "No. Any company can issue under this model without needing any licence, from established companies to small brands with large communities. The issuance takes place under Law 6/2023, the regulated functions are carried out by authorised entities and Ownex coordinates the process.",
    },
    {
      id: "faq-especulacion",
      question: "Is this related to speculative assets?",
      answer:
        "No. Your investors receive securities in a real company, issued under Spanish law. The technology is used to keep the register and automate compliance.",
    },
    {
      id: "faq-coste-plazo",
      question: "How long does the process last?",
      answer: "Between 6 and 10 weeks, from structuring the issuance to opening the round.",
    },
  ],
};
