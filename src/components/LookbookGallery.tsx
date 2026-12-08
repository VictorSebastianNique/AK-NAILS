"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, CalendarCheck, Clock, Wand2 } from "lucide-react";
import { LOOKBOOK_ITEMS, LookbookItem } from "@/lib/lookbook-data";
import { AkNailsWordmark } from "@/components/AkNailsWordmark";
import {
  calculateDeterministicQuote,
  PricingMatrix,
  QuoteSelection,
} from "@/lib/pricing-matrix";

interface LookbookGalleryProps {
  matrix: PricingMatrix;
  onSelectLookbookDesign: (
    selection: QuoteSelection,
    openCalendarImmediately: boolean
  ) => void;
}

export function LookbookGallery({
  matrix,
  onSelectLookbookDesign,
}: LookbookGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");

  const categories = [
    "Todos",
    "Glazed & Clean Girl",
    "Bridal & Clásico",
    "Coquette & 3D",
  ];

  const filteredItems =
    selectedCategory === "Todos"
      ? LOOKBOOK_ITEMS
      : LOOKBOOK_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <section id="lookbook" className="py-12 sm:py-16 px-4 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="font-montserrat text-xs uppercase tracking-[0.26em] text-rosegold-dark font-semibold block mb-1.5">
            Lookbook Editorial · Inspiración Real
          </span>
          <h2 className="font-playfair text-3xl sm:text-4xl font-semibold text-espresso flex flex-wrap items-baseline gap-x-2.5">
            <span>Colección Signature</span>
            <AkNailsWordmark size="xl" />
          </h2>
        </div>

        {/* Filtros de categoría */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-leaf-sm text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? "bg-rosegold-metallic text-espresso font-semibold shadow-sm"
                  : "bg-white/80 border border-gold/40 text-espresso-soft hover:bg-marble-rose"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tarjetas del Lookbook */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredItems.map((item: LookbookItem, index: number) => {
          const itemQuote = calculateDeterministicQuote(
            item.presetSelection,
            matrix
          );

          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              className="luxury-card rounded-leaf overflow-hidden flex flex-col justify-between group"
            >
              {/* Cabecera Artística Ilustrada del Look */}
              <div>
                <div
                  className="relative h-48 p-4 flex flex-col justify-between border-b border-gold/30 overflow-hidden"
                  style={{ background: item.gradientPreview }}
                >
                  <div className="flex items-center justify-between relative z-10">
                    <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-espresso/85 text-marble backdrop-blur-sm">
                      {item.badge}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-espresso border border-gold/40">
                      {matrix.currencySymbol} {itemQuote.totalPrice.toFixed(0)}
                    </span>
                  </div>

                  {/* Abanico de tonos del diseño */}
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {item.nailColors.map((hex, i) => (
                        <span
                          key={i}
                          className="w-7 h-9 rounded-full border-2 border-white shadow-sm transform group-hover:-translate-y-1 transition-transform"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/85 text-espresso flex items-center gap-1">
                      <Clock className="w-3 h-3 text-rosegold-dark" />
                      {itemQuote.formattedDuration}
                    </span>
                  </div>
                </div>

                {/* Contenido descriptivo */}
                <div className="p-5 space-y-3">
                  <span className="font-montserrat text-[10px] uppercase tracking-[0.2em] text-gold-dark font-bold">
                    {item.category}
                  </span>
                  <h3 className="font-playfair text-xl font-semibold text-espresso">
                    {item.title}
                  </h3>
                  <p className="text-xs text-espresso-soft leading-relaxed">
                    {item.subtitle}
                  </p>

                  {/* Etiquetas de lo que incluye */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.presetSelection.detectedTags?.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2.5 py-0.5 rounded-full bg-marble-rose text-espresso font-medium border border-gold/30"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Botones de Acción Directa */}
              <div className="p-5 pt-0 space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    onSelectLookbookDesign(item.presetSelection, true)
                  }
                  className="w-full btn-leaf-cta py-3 px-4 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Quiero este diseño · Agendar</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSelectLookbookDesign(item.presetSelection, false)
                  }
                  className="w-full py-2 text-[11px] font-medium text-espresso-soft hover:text-espresso flex items-center justify-center gap-1"
                >
                  <Wand2 className="w-3.5 h-3.5 text-rosegold" />
                  <span>Personalizar largo o colores en el cotizador</span>
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
