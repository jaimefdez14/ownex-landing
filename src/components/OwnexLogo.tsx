/**
 * Logo de Ownex (23/12/2026): la C y «Ownex» en Inter 500 con la O de Syne 600.
 *
 * Copia de las piezas del pack de marca (`brand/logo/pack-2026-12/svg/`),
 * trazadas, para no depender de la fuente. El anillo y el nombre van en
 * `currentColor`, asi sirven en claro y en oscuro; la porcion de la C va
 * siempre en el verde de marca `#10B981`.
 *
 * El logo NUNCA se escribe con texto. Tres piezas, segun el hueco:
 * - `OwnexLogo`: la C y el nombre. Desde 96 px de ancho.
 * - `OwnexWordmark`: el nombre solo, cuando el logo no llega a su minimo.
 * - `OwnexMark`: la C sola, desde 20 px.
 */
type LogoProps = { className?: string };
/** `slice` cambia el color de la porcion. Solo lo usa Ownex Institutional. */
type SliceProps = LogoProps & { slice?: string };

/** La C, sobre una caja de 100. */
const mark = (slice: string) => (
  <g transform="translate(-0.85 0.85)"><path fill="currentColor" d="M89.95,52.00 A40 40 0 1 1 48.00,10.05 L49.00,30.02 A20.00 20.00 0 1 0 69.98,51.00Z"/><path fill={slice} transform="translate(2.83 -2.83)" d="M52.00,10.05 A40 40 0 0 1 89.95,48.00 L69.98,49.00 A20.00 20.00 0 0 0 51.00,30.02Z"/></g>
);

/** El nombre, sobre una caja de 6827,1 x 1584,2. */
const NAME = (
  <g fill="currentColor"><path transform="translate(-118.39 1536.88) scale(2.27679 -2.27679)" d="M428 -12Q314 -12 230 29Q145 70 98 145Q52 220 52 324Q52 428 98 504Q145 579 230 620Q314 660 428 660Q543 660 627 620Q711 579 758 504Q804 428 804 324Q804 220 758 145Q711 70 627 29Q543 -12 428 -12ZM428 88Q504 88 562 114Q620 140 654 192Q687 245 687 324Q687 402 654 454Q620 507 562 534Q504 560 428 560Q353 560 294 534Q235 507 201 454Q167 402 167 324Q167 245 201 192Q235 140 294 114Q353 88 428 88Z"/><path transform="translate(1777.14 1544.2) scale(1 -1)" d="M393 0 57 1118H289L412 655Q439 551 470 424Q493 330 514 220Q536 326 558 418Q589 546 617 655L740 1118H960L1081 655Q1109 549 1140 421Q1162 328 1183 221Q1204 327 1226 419Q1256 547 1284 655L1407 1118H1641L1304 0H1083L945 481Q924 554 904.0 633.5Q884 713 865 796Q857 831 849 866Q841 831 833 797Q813 713 793.0 632.5Q773 552 752 481L614 0Z"/><path transform="translate(3434.14 1544.2) scale(1 -1)" d="M368 662V0H148V1118H358L360 904Q406 1009 479 1063Q572 1132 704 1132Q818 1132 903.0 1084.0Q988 1036 1036.0 942.5Q1084 849 1084 710V0H864V683Q864 804 801.0 872.0Q738 940 628 940Q554 940 495.0 907.5Q436 875 402.0 813.0Q368 751 368 662Z"/><path transform="translate(4625.14 1544.2) scale(1 -1)" d="M630 -23Q465 -23 345.0 48.0Q225 119 160.5 248.0Q96 377 96 551Q96 723 159.5 854.0Q223 985 339.0 1058.5Q455 1132 611 1132Q707 1132 796.0 1100.5Q885 1069 956.0 1002.0Q1027 935 1068.5 828.5Q1110 722 1110 570V492H317Q321 391 357 320Q396 240 467.0 199.5Q538 159 632 159Q694 159 744.0 176.5Q794 194 830.5 229.5Q867 265 886 317L1093 268Q1066 182 1002.5 116.0Q939 50 844.5 13.5Q750 -23 630 -23ZM318 656H892Q885 726 862 784Q830 862 767.5 906.0Q705 950 611 950Q518 950 452.0 905.0Q386 860 352 787Q323 726 318 656Z"/><path transform="translate(5743.14 1544.2) scale(1 -1)" d="M57 0 439 574 80 1118H328L454 914Q506 830 546 753Q560 724 576 695Q590 724 604 753Q640 830 694 914L823 1118H1067L703 566L1084 0H837L687 238Q635 321 596 396Q582 423 568 449Q555 423 542 396Q506 321 454 238L302 0Z"/></g>
);

export function OwnexLogo({ className, slice = "#10B981" }: SliceProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="149.4 -34.2 9211.2 1584.2" className={className} aria-hidden="true" focusable="false">
      <g transform="translate(0.66 -164.34) scale(18.5868)">{mark(slice)}</g>
      <g transform="translate(2533.5 -34.2)">{NAME}</g>
    </svg>
  );
}

export function OwnexWordmark({ className }: LogoProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 6827.1 1584.2" className={className} aria-hidden="true" focusable="false">
      {NAME}
    </svg>
  );
}

export function OwnexMark({ className, slice = "#10B981" }: SliceProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="8 7 85 85" className={className} aria-hidden="true" focusable="false">
      {mark(slice)}
    </svg>
  );
}
