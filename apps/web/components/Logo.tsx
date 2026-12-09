/**
 * The floo logo: mascot + wordmark, from public/brand/floo-logo.svg.
 * Drawn in currentColor so it reads on the light and pitch-black themes.
 */
export function Logo({ height = 26, className }: { height?: number; className?: string }) {
  return (
    <svg
      viewBox="397 136 1385 475"
      height={height}
      width={(height * 1385) / 475}
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M732 184 C824 184 896 262 896 367 C896 475 821 563 731 563 C669 563 626 537 593 504 C561 474 541 463 510 472 C470 486 445 467 445 430 C445 392 477 371 516 353 C555 335 565 307 585 274 C614 218 671 184 732 184 Z M732 219 C799 219 862 280 862 365 C862 436 817 486 754 486 C709 486 673 465 630 444 C581 420 541 413 497 433 C483 440 475 431 481 417 C492 394 525 385 554 370 C592 350 609 322 624 291 C646 246 686 219 732 219 Z"
      />
      <circle cx="709" cy="326" r="21" />
      <circle cx="803" cy="326" r="21" />
      <path
        d="M1035 494 V311 C1035 278 1057 254 1091 254 H1100 M995 360 H1096"
        fill="none"
        stroke="currentColor"
        strokeWidth="68"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="1158" y="220" width="68" height="308" rx="34" />
      <path
        fillRule="evenodd"
        d="M1480 412 A116 116 0 1 1 1248 412 A116 116 0 1 1 1480 412 Z M1412 412 A48 48 0 1 0 1316 412 A48 48 0 1 0 1412 412 Z"
      />
      <path
        fillRule="evenodd"
        d="M1734 412 A116 116 0 1 1 1502 412 A116 116 0 1 1 1734 412 Z M1666 412 A48 48 0 1 0 1570 412 A48 48 0 1 0 1666 412 Z"
      />
    </svg>
  );
}
