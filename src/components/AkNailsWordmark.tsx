import React from "react";

interface AkNailsWordmarkProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  stacked?: boolean;
  className?: string;
}

const SIZE_STYLES = {
  xs: {
    ak: "text-[1.25em] leading-none",
    nails: "text-[0.82em] tracking-[0.26em]",
    gap: "gap-1",
  },
  sm: {
    ak: "text-xl leading-none",
    nails: "text-[11px] tracking-[0.28em]",
    gap: "gap-1.5",
  },
  md: {
    ak: "text-2xl sm:text-3xl leading-none",
    nails: "text-xs sm:text-sm tracking-[0.3em]",
    gap: "gap-1.5",
  },
  lg: {
    ak: "text-3xl sm:text-4xl leading-none",
    nails: "text-sm sm:text-base tracking-[0.32em]",
    gap: "gap-2",
  },
  xl: {
    ak: "text-4xl sm:text-5xl leading-none",
    nails: "text-base sm:text-lg tracking-[0.34em]",
    gap: "gap-2",
  },
};

/**
 * Wordmark tipográfico oficial de AK NAILS:
 * Replica la caligrafía script metálica de "AK" (Great Vibes)
 * combinada con la sans-serif geométrica espaciada de "NAILS" (Montserrat)
 * y el degradado oro rosa / dorado del emblema original.
 */
export function AkNailsWordmark({
  size = "md",
  stacked = false,
  className = "",
}: AkNailsWordmarkProps) {
  const s = SIZE_STYLES[size];

  if (stacked) {
    return (
      <span
        className={`inline-flex flex-col items-center select-none ${className}`}
        aria-label="AK NAILS"
      >
        <span className={`font-vibes font-normal ak-logo-metallic pr-1 ${s.ak}`}>
          AK
        </span>
        <span
          className={`font-montserrat font-medium uppercase ak-logo-metallic -mt-0.5 ${s.nails}`}
        >
          NAILS
        </span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-baseline ${s.gap} select-none whitespace-nowrap ${className}`}
      aria-label="AK NAILS"
    >
      <span className={`font-vibes font-normal ak-logo-metallic pr-0.5 ${s.ak}`}>
        AK
      </span>
      <span
        className={`font-montserrat font-medium uppercase ak-logo-metallic ${s.nails}`}
      >
        NAILS
      </span>
    </span>
  );
}
