import type { DosageForm } from "@prisma/client";

// Original pack drawings, built from the product's own details so new products get one automatically.

const PALETTE = [
  { main: "#0d9488", dark: "#115e59", soft: "#99f6e4" },
  { main: "#4f46e5", dark: "#3730a3", soft: "#c7d2fe" },
  { main: "#ea580c", dark: "#9a3412", soft: "#fed7aa" },
  { main: "#0284c7", dark: "#075985", soft: "#bae6fd" },
  { main: "#db2777", dark: "#9d174d", soft: "#fbcfe8" },
  { main: "#65a30d", dark: "#3f6212", soft: "#d9f99d" },
  { main: "#7c3aed", dark: "#5b21b6", soft: "#ddd6fe" },
];

type Colors = (typeof PALETTE)[number];

const colorsFor = (text: string) => PALETTE[[...text].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) >>> 0, 7) % PALETTE.length];

/** Splits a product name into up to two title lines, a strength and a pack count. */
function labelFor(name: string) {
  const count = name.match(/\(([^)]+)\)/)?.[1] ?? "";
  const strengthPattern = /\d[\d.,]*\s?(?:mg|mcg|ml|g|IU|%)(?![a-z])/i;
  const bare = name.replace(/\([^)]*\)/g, "");
  const strength = bare.match(strengthPattern)?.[0] ?? "";
  const lines: string[] = [];
  for (const word of bare.replace(strengthPattern, "").trim().split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= 12) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return { lines: lines.slice(0, 2), strength, count };
}

function Carton({ name, colors }: { name: string; colors: Colors }) {
  const { lines, strength, count } = labelFor(name);
  return (
    <g textAnchor="middle" fontFamily="Segoe UI, Arial, sans-serif">
      <path d="M136 22l14 10v108l-14 10z" fill={colors.dark} />
      <rect x="28" y="22" width="108" height="128" rx="7" fill="#fff" stroke={colors.soft} strokeWidth="1.5" />
      <path d="M28 29a7 7 0 0 1 7-7h94a7 7 0 0 1 7 7v47H28z" fill={colors.main} />
      {lines.map((line, i) => (
        <text
          key={i}
          x="82"
          y={(lines.length === 1 ? 54 : 45) + i * 18}
          fontSize="14"
          fontWeight="700"
          fill="#fff"
          // Squeeze long single words so they stay inside the pack.
          {...(line.length > 12 && { textLength: 96, lengthAdjust: "spacingAndGlyphs" })}
        >
          {line}
        </text>
      ))}
      <text x="68" y="98" fontSize="13" fontWeight="700" fill={colors.dark}>{strength}</text>
      <rect x="40" y="109" width="52" height="5" rx="2.5" fill={colors.soft} />
      <rect x="46" y="119" width="40" height="5" rx="2.5" fill="#e2e8f0" />
      <text x="68" y="141" fontSize="9" fill="#64748b">{count}</text>
    </g>
  );
}

function Contents({ form, colors }: { form: DosageForm; colors: Colors }) {
  switch (form) {
    case "TABLET":
      return (
        <g transform="rotate(8 158 118)">
          <rect x="120" y="86" width="76" height="62" rx="7" fill="#cbd5e1" />
          {[0, 1, 2].flatMap((column) =>
            [0, 1].map((row) => (
              <circle key={`${column}-${row}`} cx={137 + column * 21} cy={103 + row * 27} r="9" fill="#fff" stroke={colors.soft} strokeWidth="2" />
            )),
          )}
        </g>
      );
    case "CAPSULE":
      return (
        <g>
          {[[150, 104, -35], [176, 130, 20], [136, 140, -8]].map(([x, y, angle]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
              <rect x="-24" y="-10" width="48" height="20" rx="10" fill={colors.soft} stroke="#fff" strokeWidth="2" />
              <path d="M0-10h-14a10 10 0 0 0 0 20H0z" fill={colors.main} />
            </g>
          ))}
        </g>
      );
    case "LIQUID":
      return (
        <g>
          <rect x="143" y="50" width="30" height="20" rx="4" fill={colors.dark} />
          <rect x="127" y="68" width="62" height="86" rx="14" fill={colors.soft} stroke="#fff" strokeWidth="2" />
          <rect x="127" y="94" width="62" height="38" fill="#fff" />
          <path d="M158 101s-9 11-9 16a9 9 0 0 0 18 0c0-5-9-16-9-16z" fill={colors.main} />
        </g>
      );
    case "DEVICE":
      return (
        <g>
          <rect x="130" y="62" width="58" height="92" rx="14" fill="#334155" stroke="#fff" strokeWidth="2" />
          <rect x="139" y="74" width="40" height="34" rx="5" fill="#a7f3d0" />
          <path d="M144 94h8l4-10 6 16 5-6h7" fill="none" stroke="#065f46" strokeWidth="2.5" />
          <circle cx="159" cy="130" r="9" fill={colors.main} />
          <rect x="192" y="100" width="9" height="46" rx="2" fill="#fff" stroke="#94a3b8" />
        </g>
      );
    case "FIRST_AID":
      return (
        <g>
          {[-32, 28].map((angle) => (
            <g key={angle} transform={`translate(160 ${angle < 0 ? 100 : 130}) rotate(${angle})`}>
              <rect x="-38" y="-13" width="76" height="26" rx="13" fill="#fbbf8a" stroke="#fff" strokeWidth="2" />
              <rect x="-13" y="-13" width="26" height="26" fill="#fde4cf" />
              {[-27, -20, 20, 27].map((x) => (
                <circle key={x} cx={x} cy="0" r="2" fill="#d97745" />
              ))}
            </g>
          ))}
        </g>
      );
    default:
      return (
        <g>
          <circle cx="164" cy="122" r="28" fill={colors.soft} stroke="#fff" strokeWidth="2" />
          <path d="M158 106h12v10h10v12h-10v10h-12v-10h-10v-12h10z" fill={colors.main} />
        </g>
      );
  }
}

export function ProductArt({ name, form, className = "" }: { name: string; form: DosageForm; className?: string }) {
  const colors = colorsFor(name);
  return (
    <svg viewBox="0 0 220 170" aria-hidden="true" className={className}>
      <ellipse cx="112" cy="153" rx="96" ry="8" fill="#0f172a" opacity="0.08" />
      <Carton name={name} colors={colors} />
      <Contents form={form} colors={colors} />
    </svg>
  );
}
