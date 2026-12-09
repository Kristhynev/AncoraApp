import type { SVGProps } from "react";

export function AnchorLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 108" fill="none" role="img" aria-label="Âncora" {...props}>
      <g stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="50" cy="14" r="9" />
        <path d="M50 23v76" />
        <path d="M18 43c18 3 46 3 64 0" />
        <path d="M50 75c0 13-10 18-22 12C16 81 11 69 11 56" />
        <path d="m4 64 7-9 9 7" />
        <path d="M50 75c0 13 10 18 22 12 12-6 17-18 17-31" />
        <path d="m89 64-7-9-9 7" />
        <path d="M45 99h10" />
      </g>
    </svg>
  );
}
