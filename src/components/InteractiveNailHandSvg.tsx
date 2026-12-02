"use client";

import React from "react";
import {
  LengthLevel,
  NailArtExtraId,
  NailShapeId,
} from "@/lib/pricing-matrix";

interface InteractiveNailHandSvgProps {
  shapeId: NailShapeId;
  lengthLevel: LengthLevel;
  extrasCount: Partial<Record<NailArtExtraId, number>>;
  allowsExtension: boolean;
}

export function InteractiveNailHandSvg({
  shapeId,
  lengthLevel,
  extrasCount,
  allowsExtension,
}: InteractiveNailHandSvgProps) {
  const effectiveLength = allowsExtension ? lengthLevel : 1;
  // Extensión vertical de la uña según el nivel (1 al 5)
  const tipExtension = (effectiveLength - 1) * 9;

  const hasFrench = (extrasCount.francesa ?? 0) > 0;
  const hasGlazed = (extrasCount.efecto_glaseado ?? 0) > 0;
  const hasBabyBoomer = (extrasCount.baby_boomer ?? 0) > 0;
  const hasHandArt = (extrasCount.mano_alzada ?? 0) > 0;
  const hasCrystals = (extrasCount.pedreria ?? 0) > 0;
  const has3D = (extrasCount.relieve_3d ?? 0) > 0;
  const hasGoldLeaf = (extrasCount.encapsulado ?? 0) > 0;

  // Genera el path de una uña individual centrada en (cx, baseY) con ancho `w` y alto `h`
  const buildNailPath = (cx: number, baseY: number, w: number, h: number) => {
    const left = cx - w / 2;
    const right = cx + w / 2;
    const top = baseY - h;

    switch (shapeId) {
      case "almendrada":
        return `M ${left},${baseY} C ${left},${baseY - h * 0.55} ${cx - w * 0.24},${top + 3} ${cx},${top} C ${cx + w * 0.24},${top + 3} ${right},${baseY - h * 0.55} ${right},${baseY} Q ${cx},${baseY + 5} ${left},${baseY} Z`;
      case "coffin":
        return `M ${left},${baseY} L ${cx - w * 0.3},${top + 2} L ${cx + w * 0.3},${top + 2} L ${right},${baseY} Q ${cx},${baseY + 5} ${left},${baseY} Z`;
      case "cuadrada":
        return `M ${left},${baseY} L ${left + 1.5},${top + 3} Q ${cx},${top} ${right - 1.5},${top + 3} L ${right},${baseY} Q ${cx},${baseY + 5} ${left},${baseY} Z`;
      case "stiletto":
        return `M ${left},${baseY} C ${left + 2},${baseY - h * 0.45} ${cx - 3},${top + 8} ${cx},${top - 3} C ${cx + 3},${top + 8} ${right - 2},${baseY - h * 0.45} ${right},${baseY} Q ${cx},${baseY + 5} ${left},${baseY} Z`;
      case "ovalada":
      default:
        return `M ${left},${baseY} C ${left},${baseY - h * 0.65} ${cx - w * 0.38},${top} ${cx},${top} C ${cx + w * 0.38},${top} ${right},${baseY - h * 0.65} ${right},${baseY} Q ${cx},${baseY + 5} ${left},${baseY} Z`;
    }
  };

  const fingers = [
    { id: "pinky", cx: 62, baseY: 146, w: 17, baseH: 22, angle: -11 },
    { id: "ring", cx: 108, baseY: 112, w: 20, baseH: 26, angle: -4 },
    { id: "middle", cx: 156, baseY: 98, w: 22, baseH: 28, angle: 0 },
    { id: "index", cx: 204, baseY: 114, w: 20, baseH: 26, angle: 5 },
    { id: "thumb", cx: 254, baseY: 172, w: 22, baseH: 24, angle: 24 },
  ];

  return (
    <div className="relative w-full max-w-[320px] mx-auto select-none">
      <svg
        viewBox="0 0 310 290"
        className="w-full h-auto drop-shadow-sm"
        aria-label="Simulador interactivo de forma, largo y arte de uñas AK NAILS"
      >
        <defs>
          <linearGradient id="nailBaseFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop
              offset="0%"
              stopColor={hasGlazed ? "#FFFDFC" : "#F9E7E2"}
            />
            <stop
              offset="55%"
              stopColor={hasBabyBoomer ? "#FFF8F6" : "#F3E3DF"}
            />
            <stop offset="100%" stopColor="#E8C3B8" />
          </linearGradient>

          <linearGradient id="glazedShimmer" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#F3E3DF" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#C88D7C" stopOpacity="0.25" />
          </linearGradient>

          <linearGradient id="goldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C5A06D" />
            <stop offset="50%" stopColor="#C88D7C" />
            <stop offset="100%" stopColor="#9F7B49" />
          </linearGradient>
        </defs>

        {/* Halo decorativo de fondo */}
        <circle
          cx="156"
          cy="148"
          r="118"
          fill="#F3E3DF"
          fillOpacity="0.35"
          stroke="#C5A06D"
          strokeOpacity="0.35"
          strokeDasharray="4 4"
        />

        {/* Silueta estilizada de dedos en línea dorada (#C5A06D) */}
        {fingers.map((f, idx) => {
          const totalNailH = f.baseH + tipExtension;
          const nailPath = buildNailPath(f.cx, f.baseY, f.w, totalNailH);
          const topY = f.baseY - totalNailH;

          return (
            <g
              key={f.id}
              transform={`rotate(${f.angle}, ${f.cx}, ${f.baseY + 55})`}
              className="transition-all duration-300"
            >
              {/* Contorno del dedo */}
              <path
                d={`M ${f.cx - f.w * 0.68},${f.baseY + 115} L ${f.cx - f.w * 0.62},${f.baseY - 4} Q ${f.cx},${f.baseY - 16} ${f.cx + f.w * 0.62},${f.baseY - 4} L ${f.cx + f.w * 0.68},${f.baseY + 115}`}
                fill="#FCF9F7"
                stroke="url(#goldStroke)"
                strokeWidth="1.5"
              />

              {/* Pliegue delicado de falange */}
              <path
                d={`M ${f.cx - f.w * 0.38},${f.baseY + 34} Q ${f.cx},${f.baseY + 31} ${f.cx + f.w * 0.38},${f.baseY + 34}`}
                fill="none"
                stroke="#C5A06D"
                strokeWidth="0.9"
                strokeOpacity="0.55"
              />

              {/* Uña dinámica (cambia de forma y largo en vivo) */}
              <path
                d={nailPath}
                fill="url(#nailBaseFill)"
                stroke="#C88D7C"
                strokeWidth="1.6"
                className="transition-all duration-300"
              />

              {/* Brillo Glaseado / Aurora */}
              {hasGlazed && (
                <path
                  d={nailPath}
                  fill="url(#glazedShimmer)"
                  className="transition-all duration-300"
                />
              )}

              {/* Sonrisa Francesa en la punta */}
              {hasFrench && (
                <path
                  d={`M ${f.cx - f.w * 0.42},${topY + 11} Q ${f.cx},${topY + 19} ${f.cx + f.w * 0.42},${topY + 11}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              )}

              {/* Encapsulado Hoja de Oro */}
              {hasGoldLeaf && (idx === 1 || idx === 3) && (
                <g>
                  <circle cx={f.cx - 3} cy={topY + 16} r="2.2" fill="#C5A06D" />
                  <circle cx={f.cx + 3} cy={topY + 21} r="1.6" fill="#C5A06D" />
                  <circle cx={f.cx} cy={topY + 12} r="1.4" fill="#DFC39D" />
                </g>
              )}

              {/* Diseño a Mano Alzada (Micro flor / línea dorada en anular y medio) */}
              {hasHandArt && (idx === 1 || idx === 2) && (
                <g stroke="#C5A06D" strokeWidth="1.2" fill="none">
                  <path
                    d={`M ${f.cx - 4},${f.baseY - 6} Q ${f.cx + 3},${f.baseY - totalNailH * 0.5} ${f.cx - 2},${topY + 8}`}
                  />
                  <circle
                    cx={f.cx}
                    cy={f.baseY - totalNailH * 0.45}
                    r="2.5"
                    fill="#FFFDFC"
                  />
                </g>
              )}

              {/* Relieve 3D Coquette (Lazo / Perla en relieve) */}
              {has3D && idx === 1 && (
                <g transform={`translate(${f.cx}, ${f.baseY - totalNailH * 0.45})`}>
                  <path
                    d="M -6,-3 Q 0,1 -6,4 Z M 6,-3 Q 0,1 6,4 Z"
                    fill="#FFFFFF"
                    stroke="#C88D7C"
                    strokeWidth="1"
                  />
                  <circle cx="0" cy="0.5" r="1.8" fill="#C5A06D" />
                </g>
              )}

              {/* Pedrería / Cristales en base de cutícula */}
              {hasCrystals && (idx === 1 || idx === 2 || idx === 3) && (
                <g>
                  <circle
                    cx={f.cx}
                    cy={f.baseY - 4}
                    r="2"
                    fill="#FFFFFF"
                    stroke="#C5A06D"
                    strokeWidth="0.9"
                  />
                  <circle
                    cx={f.cx - 4.5}
                    cy={f.baseY - 3}
                    r="1.3"
                    fill="#F3E3DF"
                    stroke="#C5A06D"
                    strokeWidth="0.7"
                  />
                  <circle
                    cx={f.cx + 4.5}
                    cy={f.baseY - 3}
                    r="1.3"
                    fill="#F3E3DF"
                    stroke="#C5A06D"
                    strokeWidth="0.7"
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
