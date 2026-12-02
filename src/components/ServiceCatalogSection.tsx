"use client";

import React from "react";
import { Clock, Sparkles, ArrowUpRight, Shield } from "lucide-react";
import {
  NailArtExtraId,
  PricingMatrix,
  QuoteSelection,
  TechniqueId,
} from "@/lib/pricing-matrix";

interface ServiceCatalogSectionProps {
  matrix: PricingMatrix;
  selection: QuoteSelection;
  onSelectService: (next: QuoteSelection) => void;
}

export function ServiceCatalogSection({
  matrix,
  selection,
  onSelectService,
}: ServiceCatalogSectionProps) {
  const handlePickTechnique = (techId: TechniqueId) => {
    const tech = matrix.techniques[techId];
    onSelectService({
      ...selection,
      techniqueId: techId,
      lengthLevel: tech.allowsExtension ? Math.max(2, selection.lengthLevel) as 1 | 2 | 3 | 4 | 5 : 1,
    });
    document.getElementById("cotizador")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleExtra = (extraId: NailArtExtraId) => {
    const current = selection.extrasCount[extraId] ?? 0;
    onSelectService({
      ...selection,
      extrasCount: {
        ...selection.extrasCount,
        [extraId]: current > 0 ? 0 : 2,
      },
    });
    document.getElementById("cotizador")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="catalogo" className="py-12 sm:py-16 px-4 max-w-6xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="font-montserrat text-xs uppercase tracking-[0.26em] text-rosegold-dark font-semibold block mb-2">
          Menú Transparente · Tarifario Oficial
        </span>
        <h2 className="font-playfair text-3xl sm:text-4xl font-semibold text-espresso">
          Catálogo de Servicios{" "}
          <span className="font-vibes text-4xl sm:text-5xl text-rosegold font-normal">
            &amp; Nail Art
          </span>
        </h2>
        <p className="text-xs sm:text-sm text-espresso-soft mt-2">
          Todos nuestros servicios incluyen Manicure Rusa combinada de alta
          precisión, insumos hipoalergénicos e instrumental esterilizado en
          autoclave.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Columna Sistemas Estructurales */}
        <div className="lg:col-span-7 luxury-card rounded-leaf p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between border-b border-gold/30 pb-3">
            <h3 className="font-playfair text-xl sm:text-2xl font-semibold text-espresso">
              Sistemas &amp; Estructuras Base
            </h3>
            <span className="text-[11px] font-montserrat uppercase tracking-wider text-gold-dark font-bold">
              Toca para cotizar
            </span>
          </div>

          <div className="divide-y divide-gold/25">
            {(Object.keys(matrix.techniques) as TechniqueId[]).map((techId) => {
              const tech = matrix.techniques[techId];
              const isSelected = selection.techniqueId === techId;
              return (
                <div
                  key={techId}
                  onClick={() => handlePickTechnique(techId)}
                  className={`py-4 first:pt-1 last:pb-1 cursor-pointer group flex items-start justify-between gap-4 transition ${
                    isSelected ? "bg-marble-rose/40 -mx-3 px-3 rounded-xl" : ""
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-playfair text-base sm:text-lg font-semibold text-espresso group-hover:text-rosegold-dark transition-colors">
                        {tech.name}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-rosegold opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-xs text-espresso-soft">
                      {tech.description}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-espresso-muted">
                      <Clock className="w-3 h-3 text-rosegold-dark" />
                      Duración base: {tech.baseMinutes} min
                    </span>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-playfair text-xl font-bold text-espresso block">
                      {matrix.currencySymbol} {tech.basePrice}
                    </span>
                    <span className="text-[10px] text-rosegold-dark font-medium">
                      {tech.allowsExtension ? "Desde Largo #1" : "Largo Natural"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Columna Menú de Nail Art y Retiros */}
        <div className="lg:col-span-5 space-y-6">
          <div className="luxury-card rounded-leaf p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gold/30 pb-3">
              <h3 className="font-playfair text-xl font-semibold text-espresso">
                Menú de Nail Art (Por Uña)
              </h3>
              <Sparkles className="w-4 h-4 text-rosegold-dark" />
            </div>

            <div className="space-y-2.5">
              {(Object.keys(matrix.extras) as NailArtExtraId[]).map(
                (extraId) => {
                  const extra = matrix.extras[extraId];
                  return (
                    <button
                      key={extraId}
                      type="button"
                      onClick={() => handleToggleExtra(extraId)}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-marble-rose/60 transition flex items-center justify-between gap-3 border border-transparent hover:border-gold/30"
                    >
                      <div>
                        <span className="text-xs font-semibold text-espresso block">
                          {extra.name}
                        </span>
                        <span className="text-[11px] text-espresso-muted">
                          +{extra.minutesPerNail} min por uña
                        </span>
                      </div>
                      <span className="font-playfair font-bold text-sm text-espresso shrink-0">
                        +{matrix.currencySymbol} {extra.pricePerNail.toFixed(2)}{" "}
                        <span className="text-[10px] font-poppins font-normal text-espresso-muted">
                          / uña
                        </span>
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="luxury-card rounded-leaf p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-gold-dark" />
              <h4 className="font-playfair text-lg font-semibold text-espresso">
                Biosalud &amp; Retiro Cuidadoso
              </h4>
            </div>
            <p className="text-xs text-espresso-soft leading-relaxed">
              No forzamos ni arrancamos sistemas previos. Nuestro retiro utiliza
              fresas de cerámica de seguridad e hidratación con keratina:
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-leaf-sm bg-marble-rose/50 border border-gold/30">
                <span className="text-xs font-semibold text-espresso block">
                  Retiro Semipermanente
                </span>
                <span className="font-playfair text-base font-bold text-rosegold-dark">
                  {matrix.currencySymbol}{" "}
                  {matrix.removals.semipermanente_previo.priceAdd} ·{" "}
                  {matrix.removals.semipermanente_previo.minutesAdd} min
                </span>
              </div>
              <div className="p-3 rounded-leaf-sm bg-marble-rose/50 border border-gold/30">
                <span className="text-xs font-semibold text-espresso block">
                  Retiro Acrílico / Polygel
                </span>
                <span className="font-playfair text-base font-bold text-rosegold-dark">
                  {matrix.currencySymbol}{" "}
                  {matrix.removals.sistema_previo.priceAdd} ·{" "}
                  {matrix.removals.sistema_previo.minutesAdd} min
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
