import type { SVGProps } from "react";
import { GUARDIANS, type GuardianKey } from "@/lib/guardians";

const stroke = { stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function GuardianPortrait({ guardian, ...props }: SVGProps<SVGSVGElement> & { guardian: GuardianKey }) {
  const name = GUARDIANS.find((item) => item.key === guardian)?.name ?? "Guardião";

  return (
    <svg viewBox="0 0 120 120" fill="none" role="img" aria-label={`Retrato ilustrado: ${name}`} {...props} style={{ color: "var(--accent, #171717)", ...props.style }}>
      <rect width="120" height="120" rx="18" fill="#e9e6e0" />
      <circle cx="60" cy="53" r="42" fill="#dfdcd6" />
      <path d="M14 21c10-8 18-8 25-4M89 19c7-4 13-3 18 1M15 100c8-5 13-6 20-5" stroke="#b5b2ac" strokeWidth="1.5" strokeLinecap="round" />

      {guardian === "musico" && (
        <g {...stroke}>
          <path d="M13 119c2-18 11-29 28-34l10-8h18l11 8c17 5 25 16 27 34H13Z" fill="currentColor" />
          <path d="M43 75v15c3 7 9 11 17 11s14-4 17-11V73" fill="#d4d1cb" />
          <path d="M29 44c-2-16 8-29 23-32 17-4 34 6 37 23 3 18-1 34-7 43-5 7-13 11-22 11-12 0-23-8-28-20-4-9-5-17-3-25Z" fill="currentColor" />
          <path d="M34 46c0-14 10-24 24-24 14 0 24 10 24 25v16c0 16-10 27-24 27S34 79 34 63V46Z" fill="#eeeae4" />
          <path d="M31 47c-5 12-2 27 4 37M84 38c5 13 4 30-2 42" fill="none" />
          <path d="M34 43c2-13 12-20 25-20 9 0 17 4 22 12-9 1-15-3-20-8-3 8-12 13-27 16Z" fill="currentColor" />
          <path d="M36 43c-4 8-5 17-3 25m49-25c4 7 4 16 1 24" fill="none" />
          <path d="M45 56c3-2 6-2 9 0m13 0c3-2 6-2 9 0" />
          <ellipse cx="50" cy="62" rx="2.2" ry="2.8" fill="currentColor" stroke="none" />
          <ellipse cx="71" cy="62" rx="2.2" ry="2.8" fill="currentColor" stroke="none" />
          <path d="M60 63v8m-6 6c4 3 9 3 13 0" />
          <path d="M29 47c-6 0-9 5-8 11 1 5 5 8 10 7m57-18c6 0 9 5 8 11-1 5-5 8-10 7" fill="#d4d1cb" />
          <path d="M37 85c7 5 15 8 23 8 9 0 17-3 23-9" fill="none" />
          <path d="M35 99 65 119m22-20-22 20" stroke="#eeeae4" strokeWidth="4" />
          <path d="M75 23c7-4 11-2 13 3" />
          <path d="M93 25v14m0-14 8-5v15" strokeWidth="2.5" />
          <circle cx="100" cy="36" r="3" fill="currentColor" stroke="none" />
        </g>
      )}

      {guardian === "paladino" && (
        <g {...stroke}>
          <path d="M8 119c3-18 13-29 31-34l10-8h22l10 8c18 5 28 16 31 34H8Z" fill="currentColor" />
          <path d="M20 93c8-8 16-11 25-12l15 12 15-12c10 1 18 4 25 12l-8 26H28l-8-26Z" fill="#d9d6d0" />
          <path d="M47 70v18l13 8 13-8V69" fill="#e9e6e0" />
          <path d="M31 46c0-20 12-31 29-31 18 0 29 12 29 31v21c0 13-12 22-29 22-17 0-29-9-29-22V46Z" fill="#d5d2cc" />
          <path d="M27 48c-4-18 4-34 17-41l3 10c8-9 21-11 34-5 11 5 17 17 15 35l-8 11-5-22c-14 7-32 8-51 5l-5 17-6-10Z" fill="currentColor" />
          <path d="M28 50c14 5 38 5 60-3l3 19c1 14-11 24-31 24-19 0-31-10-31-24l-1-16Z" fill="#d5d2cc" />
          <path d="M26 51c18 4 42 3 65-5l2 14c-23 9-48 10-67 3V51Z" fill="currentColor" />
          <path d="M34 57c5-3 10-3 15 0m17 0c5-3 10-3 15 0" stroke="#eeeae4" strokeWidth="3" />
          <path d="M59 59v7m-7 7c5 3 10 3 15 0" />
          <path d="M43 15c3-9 10-14 18-14 8 0 14 4 17 12-10 4-23 5-35 2Z" fill="#eeeae4" />
          <path d="M60 2v16m-7-7h14" />
          <path d="M34 91 46 86l14 12 14-12 12 5-7 28H42l-8-28Z" fill="currentColor" />
          <path d="m60 96-7 12 7 9 7-9-7-12Z" fill="#eeeae4" />
          <path d="M48 95 40 119m32-24 8 24" />
        </g>
      )}

      {guardian === "filosofo" && (
        <g {...stroke}>
          <path d="M11 119c3-18 13-29 31-34l10-8h17l10 8c18 5 27 16 30 34H11Z" fill="currentColor" />
          <path d="M41 73v16c4 7 11 11 19 11s15-4 19-11V72" fill="#d4d1cb" />
          <path d="M28 46c0-21 12-34 32-34 20 0 33 14 33 35v18c0 19-13 30-33 30-19 0-32-12-32-30V46Z" fill="#e6e3dd" />
          <path d="M31 40c-1-16 8-27 23-30 13-3 26 3 32 15-7 1-12-2-16-7-8 7-19 8-31 6-2 6-4 11-8 16Z" fill="#aaa7a1" />
          <path d="M31 44c-5 7-6 18-3 28m61-29c5 8 5 18 2 28" fill="none" />
          <path d="M30 55c6-8 15-10 24-5v13c-5 5-16 5-22 0l-2-8Zm36-5c9-5 18-3 24 5l-2 8c-6 5-17 5-22 0V50Z" fill="#eeeae4" />
          <path d="M31 55c6-7 15-9 23-4v12c-6 5-16 4-22-1l-1-7Zm35-4c8-5 17-3 23 4l-1 7c-6 5-16 6-22 1V51Z" fill="#e6e3dd" />
          <path d="M54 56h8m-34 1h4m53 0h4" />
          <circle cx="43" cy="57" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="78" cy="57" r="2.2" fill="currentColor" stroke="none" />
          <path d="M61 61v7m-7 4c4 2 9 2 13 0" />
          <path d="M40 70c4 1 9 1 13-1m14 0c4 2 8 2 12 1" />
          <path d="M37 72c2 15 9 24 23 24 13 0 21-9 24-24-5 4-10 5-15 4-3 6-7 8-11 8-5 0-9-3-12-8-4 1-7 0-9-4Z" fill="currentColor" />
          <path d="M52 78c5 3 12 3 17 0" stroke="#eeeae4" strokeWidth="2" />
          <path d="M16 88c8-4 16-4 24 0m40 0c8-4 16-4 24 0" />
          <path d="M28 102h15v12H28z" fill="#eeeae4" />
          <path d="m43 102 8 4v8l-8-4v-8Z" fill="#b6b3ad" />
        </g>
      )}

      {guardian === "espiao" && (
        <g {...stroke}>
          <path d="M9 119c3-18 14-29 33-34l9-8h18l10 8c18 5 28 16 31 34H9Z" fill="currentColor" />
          <path d="M40 72v15c4 7 11 10 20 10 9 0 16-4 20-11V70" fill="#d4d1cb" />
          <path d="M18 58c0-31 16-48 42-48 25 0 42 17 42 48 0 17-8 30-21 36l-5-20H42l-5 20C24 88 18 75 18 58Z" fill="currentColor" />
          <path d="M32 48c0-17 11-28 28-28 18 0 29 11 29 28v19c0 15-12 26-29 26-16 0-28-11-28-26V48Z" fill="#d8d5cf" />
          <path d="M27 50c15 5 38 4 65-4l1 14c-23 10-47 12-68 4l2-14Z" fill="currentColor" />
          <path d="M38 54c4-3 9-3 14 0m17 0c5-3 10-3 14 0" stroke="#eeeae4" strokeWidth="3" />
          <ellipse cx="46" cy="56" rx="2" ry="2.6" fill="#eeeae4" stroke="none" />
          <ellipse cx="75" cy="56" rx="2" ry="2.6" fill="#eeeae4" stroke="none" />
          <path d="M60 61v8m-6 5c4 2 8 2 12 0" />
          <path d="M31 45c2-14 11-22 25-25m14-1c11 4 17 13 19 24" />
          <path d="M31 72c7 3 15 4 24 4m11 0c8 0 15-2 22-5" />
          <path d="M35 89c8 6 16 9 25 9 10 0 19-3 26-9l8 9-5 21H31l-5-21 9-9Z" fill="#aaa7a1" />
          <path d="M43 94c5 5 11 8 17 8s12-3 17-8" />
          <path d="m48 99 12 11 12-11" stroke="currentColor" strokeWidth="2" />
          <path d="M24 39c-7 5-10 12-9 20m81-20c7 5 10 12 9 20" />
        </g>
      )}

      {!["musico", "paladino", "filosofo", "espiao"].includes(guardian) && (
        <g {...stroke}>
          <path d="M10 119c3-18 13-29 31-34l19-8 19 8c18 5 28 16 31 34H10Z" fill="currentColor" />
          <path d="M41 72v16c5 7 12 10 19 10s14-3 19-10V72" fill="#d8d5cf" />
          <path d="M30 48c0-21 12-33 30-33 19 0 31 13 31 34v17c0 16-13 27-31 27S30 82 30 66V48Z" fill="#eeeae4" />
          <path d="M28 44c2-18 13-30 32-30 20 0 32 12 33 31-15 2-35-2-65-1Z" fill="currentColor" />
          <path d="M42 56c4-3 9-3 14 0m12 0c5-3 10-3 14 0" />
          <ellipse cx="49" cy="62" rx="2.2" ry="2.8" fill="currentColor" stroke="none" />
          <ellipse cx="72" cy="62" rx="2.2" ry="2.8" fill="currentColor" stroke="none" />
          <path d="M60 63v8m-7 6c5 3 10 3 15 0" />
          {guardian === "sabio" && <path d="M27 44c8-10 18-15 31-17 11-2 22 1 33 9M33 88l27 31 27-31" />}
          {guardian === "artista" && <><circle cx="24" cy="32" r="8" fill="#d8d5cf" /><path d="M24 24c10 4 15 10 17 19M17 39l14-14" /><path d="m77 88 13 31h-26l13-31Z" fill="#d8d5cf" /></>}
          {guardian === "explorador" && <><path d="M31 28 60 5l29 23-29 12-29-12Z" fill="#d8d5cf" /><path d="M60 17v20" /></>}
          {guardian === "detetive" && <><path d="M24 38c8-16 20-23 36-23 15 0 27 7 35 21l-71 2Z" fill="#d8d5cf" /><circle cx="60" cy="60" r="6" fill="#d8d5cf" /><path d="M66 66l14 14" /></>}
          {guardian === "astronauta" && <><circle cx="60" cy="54" r="41" fill="none" stroke="#d8d5cf" strokeWidth="5" /><path d="M19 54h82M60 13v82" stroke="#d8d5cf" strokeWidth="1.5" /><circle cx="60" cy="54" r="8" fill="#d8d5cf" stroke="none" /></>}
        </g>
      )}

      <rect x="1" y="1" width="118" height="118" rx="18" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
