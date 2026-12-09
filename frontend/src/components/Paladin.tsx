import type { SVGProps } from "react";

export function Paladin(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 320 340" fill="none" role="img" aria-label="Ilustração em preto e creme de um paladino com escudo e espada" {...props}>
      <g stroke="#171717" strokeLinecap="round" strokeLinejoin="round">
        <path d="M64 82 72 65l8 17 17 8-17 8-8 17-8-17-17-8 17-8Z" fill="#171717" strokeWidth="2" />
        <path d="m257 105 6-13 6 13 13 6-13 6-6 13-6-13-13-6 13-6Z" fill="#171717" strokeWidth="2" />
        <path d="m234 253 5-10 5 10 10 5-10 5-5 10-5-10-10-5 10-5Z" fill="#171717" strokeWidth="2" />
        <path d="m97 260 3-7 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#171717" strokeWidth="1.5" />

        <ellipse cx="164" cy="306" rx="87" ry="8" fill="#d9d6cf" strokeWidth="2" />

        {/* Cape and body */}
        <path d="M142 125c-19 4-32 18-37 43l-12 80c-2 12 7 19 18 17l32-8 18-72 25 79 30-11c9-4 12-13 8-23l-27-74c-8-22-24-32-48-33l-7 2Z" fill="#171717" strokeWidth="5" />
        <path d="m139 141 20 25 18-28m-37 28-11 56m56-54 14 54" stroke="#f4f1eb" strokeWidth="3" />

        {/* Neck and helmet */}
        <path d="M144 115h34v23c-6 10-28 10-34 0v-23Z" fill="#f4f1eb" strokeWidth="4" />
        <path d="M130 69c0-22 15-37 34-37 20 0 35 15 35 37v28c0 23-14 38-35 38s-34-15-34-38V69Z" fill="#f4f1eb" strokeWidth="5" />
        <path d="M125 76c-4-21 5-46 27-53l2-13 13 11c17 1 31 12 34 33l-4 21-10-9-3-19c-19 10-38 11-57 6l-2 23Z" fill="#171717" strokeWidth="4" />
        <path d="M128 74c16 5 39 5 63-5l3 19c-18 10-44 13-66 5V74Z" fill="#f4f1eb" strokeWidth="4" />
        <path d="M139 74v18m11-18v20m12-22v22m12-25v24m12-28v22" strokeWidth="3" />
        <path d="M133 104c8 8 25 11 42 8m-22 22v8" strokeWidth="3" />
        <path d="M162 33c2-13 8-20 18-24-3 12-2 20 1 27" fill="#f4f1eb" strokeWidth="3" />

        {/* Left arm and outlined shield */}
        <path d="M115 145 98 163l-2 49 19 15 15-13-2-49-13-20Z" fill="#f4f1eb" strokeWidth="5" />
        <path d="m98 163 16 7 14-7m-30 42 17 8 15-7m-31-42 2 44m24-44 2 43" strokeWidth="2.5" />
        <path d="M93 169 48 155l-4 90c11 21 24 32 44 38l18-13-1-86-12-15Z" fill="#f4f1eb" strokeWidth="5" />
        <path d="m56 163-3 77m22-71v88m-19-94 33 10m-31 58 31 13" strokeWidth="2.7" />
        <path d="m71 194 10 10-10 10-10-10 10-10Z" fill="#171717" strokeWidth="2" />

        {/* Right arm */}
        <path d="m195 145 18 11 15 37-16 13-20-24-9-24 12-13Z" fill="#f4f1eb" strokeWidth="4" />
        <path d="m213 183 16-8 12 18-13 15-15-12" fill="#f4f1eb" strokeWidth="4" />

        {/* Legs and boots */}
        <path d="m126 245 29 4-4 38-22 15-20-4 5-16 15-9-3-28Z" fill="#f4f1eb" strokeWidth="4" />
        <path d="m177 240 28-8 13 34-9 23 15 12-7 9-31-7-3-16 8-14-14-33Z" fill="#f4f1eb" strokeWidth="4" />
        <path d="m111 299 27 2 8 9-3 5H99c-5 0-6-4-3-7l15-9Zm92 2 18 5 10 9c2 3-1 6-5 6h-35l-3-7 15-13Z" fill="#171717" strokeWidth="4" />

        {/* Sword crossing the foreground */}
        <path d="m102 263 120-101 60-30c7-4 14 3 10 10l-30 58-118 102-49 9 7-48Z" fill="#f4f1eb" strokeWidth="5" />
        <path d="m104 264 171-124-32 58-118 102-24 4 3-40Z" fill="#d5d2cd" strokeWidth="2.5" />
        <path d="m227 165 27 31m-20-48 16 19m-147 97 18 20" strokeWidth="3" />
        <path d="m221 162 17-13 22 25-15 16-24-28Z" fill="#171717" strokeWidth="4" />
        <path d="m229 170 13 14m-26-4 25-23" stroke="#f4f1eb" strokeWidth="3" />
        <path d="m281 132 8-7m-3 20 9-3" strokeWidth="3" />
      </g>
    </svg>
  );
}
