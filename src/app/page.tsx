"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  CalendarCheck,
  Clock,
  Settings,
  Star,
  MapPin,
  Instagram,
} from "lucide-react";
import {
  calculateDeterministicQuote,
  DEFAULT_PRICING_MATRIX,
  PricingMatrix,
  QuoteSelection,
} from "@/lib/pricing-matrix";
import type { BookingRecord } from "@/lib/server-db";
import { AiQuoterSection } from "@/components/AiQuoterSection";
import { LookbookGallery } from "@/components/LookbookGallery";
import { ServiceCatalogSection } from "@/components/ServiceCatalogSection";
import { BookingDrawerModal } from "@/components/BookingDrawerModal";
import { AdminPanelModal } from "@/components/AdminPanelModal";
import { AkConciergeChat } from "@/components/AkConciergeChat";
import { AkNailsWordmark } from "@/components/AkNailsWordmark";

export default function HomePage() {
  const [matrix, setMatrix] = useState<PricingMatrix>(DEFAULT_PRICING_MATRIX);
  const [blockedSlots, setBlockedSlots] = useState<string[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);

  const [selection, setSelection] = useState<QuoteSelection>({
    techniqueId: "polygel",
    shapeId: "almendrada",
    lengthLevel: 2,
    removalId: "ninguno",
    extrasCount: {
      efecto_glaseado: 10,
      mano_alzada: 2,
    },
    aiSummary:
      "Detectamos: Uñas Almendradas Largo #2 + Efecto Glaseado + 2 uñas con diseño floral.",
    detectedTags: [
      "Uñas Almendradas Largo #2",
      "Efecto Glaseado (10 uñas)",
      "2 uñas con diseño floral",
    ],
  });

  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Carga inicial desde la base de datos persistente (/api/settings)
  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) {
          if (data.pricingMatrix) setMatrix(data.pricingMatrix);
          if (Array.isArray(data.blockedSlots))
            setBlockedSlots(data.blockedSlots);
          if (Array.isArray(data.bookings)) setBookings(data.bookings);
        }
      })
      .catch((err) => console.error("Error cargando datos iniciales:", err));
  }, []);

  const quote = useMemo(
    () => calculateDeterministicQuote(selection, matrix),
    [selection, matrix]
  );

  const handleSelectLookbookDesign = (
    preset: QuoteSelection,
    openCalendarImmediately: boolean
  ) => {
    setSelection(preset);
    if (openCalendarImmediately) {
      setIsBookingOpen(true);
    } else {
      document
        .getElementById("cotizador")
        ?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleToggleBlockedSlot = (hhmm: string) => {
    setBlockedSlots((prev) =>
      prev.includes(hhmm) ? prev.filter((h) => h !== hhmm) : [...prev, hhmm]
    );
  };

  const handleUpdateBookingStatus = async (
    bookingId: string,
    status: "confirmada" | "en_atencion" | "cancelada"
  ) => {
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, status }),
      });
      const data = await res.json();
      if (data.ok && Array.isArray(data.bookings)) {
        setBookings(data.bookings);
      }
    } catch (err) {
      console.error("Error actualizando estado de cita:", err);
    }
  };

  const activeBookingsCount = bookings.filter(
    (b) => b.status !== "cancelada"
  ).length;

  return (
    <div className="min-h-screen pb-28 sm:pb-12">
      {/* HEADER NAVEGACIÓN BOUTIQUE */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-marble/85 border-b border-gold/30">
        <div className="max-w-6xl mx-auto px-4 h-16 sm:h-20 flex items-center justify-between">
          <a href="#" className="flex items-center gap-3 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ak-nails-logo.png"
              alt="AK NAILS Logo Oficial"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border border-gold/60 shadow-sm group-hover:scale-105 transition-transform bg-marble"
            />
            <div className="flex flex-col">
              <AkNailsWordmark size="lg" />
              <span className="font-montserrat text-[9px] uppercase tracking-[0.28em] text-rosegold-dark block mt-0.5">
                Boutique Nail Studio
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-montserrat uppercase tracking-[0.18em] text-espresso-soft">
            <a
              href="#cotizador"
              className="hover:text-espresso transition-colors"
            >
              Cotizador IA
            </a>
            <a
              href="#lookbook"
              className="hover:text-espresso transition-colors"
            >
              Lookbook
            </a>
            <a
              href="#catalogo"
              className="hover:text-espresso transition-colors"
            >
              Catálogo
            </a>
            <button
              type="button"
              onClick={() => setIsBookingOpen(true)}
              className="hover:text-espresso transition-colors"
            >
              Agenda en Vivo
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="relative px-3 py-2 rounded-full border border-gold/40 bg-white/80 text-espresso-soft hover:text-espresso hover:bg-marble-rose transition inline-flex items-center gap-1.5 text-xs"
              title="Abrir Panel Administrativo (Citas, Tarifario y Bloqueos)"
              aria-label="Abrir Panel Administrativo"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline font-medium">Admin</span>
              {activeBookingsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-espresso text-marble text-[10px] font-bold">
                  {activeBookingsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsBookingOpen(true)}
              className="btn-leaf-cta px-4 sm:px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Reservar</span>
            </button>
          </div>
        </div>
      </header>

      {/* 1. HERO SECTION EDITORIAL */}
      <section className="relative pt-10 pb-12 sm:pt-16 sm:pb-20 px-4 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-marble-rose border border-gold/40 text-xs text-espresso font-medium">
              <Sparkles className="w-3.5 h-3.5 text-rosegold-dark" />
              <span>Experiencia Interactiva con IA Multimodal</span>
            </div>

            <h1 className="font-playfair text-4xl sm:text-5xl lg:text-6xl font-semibold text-espresso leading-[1.12]">
              El Arte de Lucir{" "}
              <span className="font-vibes text-5xl sm:text-6xl lg:text-7xl text-rosegold font-normal block sm:inline">
                Uñas Impecables
              </span>{" "}
              Cotizado al Instante.
            </h1>

            <p className="text-sm sm:text-base text-espresso-soft max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Sube la captura del diseño que viste en Instagram o Pinterest.
              Nuestra Inteligencia Artificial identifica la técnica ideal,
              calcula el precio exacto sin sorpresas y reserva tu bloque en
              tiempo real.
            </p>

            {/* Dos Botones Principales del Sitemap */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <a
                href="#cotizador"
                className="w-full sm:w-auto btn-leaf-cta px-7 py-4 font-montserrat text-xs sm:text-sm uppercase tracking-[0.16em] font-bold flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Cotizar mi Diseño con IA</span>
              </a>
              <a
                href="#catalogo"
                className="w-full sm:w-auto btn-leaf-outline px-7 py-4 font-montserrat text-xs sm:text-sm uppercase tracking-[0.16em] font-semibold flex items-center justify-center gap-2"
              >
                <span>Ver Catálogo de Servicios</span>
              </a>
            </div>

            {/* Sello de Garantía Boutique */}
            <div className="pt-4 grid grid-cols-3 gap-3 max-w-lg mx-auto lg:mx-0 border-t border-gold/30 text-left">
              <div>
                <span className="font-playfair text-xl sm:text-2xl font-bold text-espresso block">
                  &lt; 2 seg
                </span>
                <span className="text-[11px] text-espresso-muted">
                  Cotización con Visión IA
                </span>
              </div>
              <div>
                <span className="font-playfair text-xl sm:text-2xl font-bold text-espresso block">
                  100%
                </span>
                <span className="text-[11px] text-espresso-muted">
                  Insumos Esterilizados
                </span>
              </div>
              <div>
                <span className="font-playfair text-xl sm:text-2xl font-bold text-espresso flex items-center gap-1">
                  4.9 <Star className="w-4 h-4 fill-gold text-gold" />
                </span>
                <span className="text-[11px] text-espresso-muted">
                  Clientas Felices
                </span>
              </div>
            </div>
          </motion.div>

          {/* Tarjeta Destacada Estilo Flyer AK NAILS en Hero */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="luxury-card rounded-leaf p-6 sm:p-7 border-2 border-gold relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <span className="font-montserrat text-[10px] uppercase tracking-[0.22em] text-gold-dark font-bold">
                  Vista Previa en Vivo
                </span>
                <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-marble-rose text-espresso border border-gold/40">
                  Sincronizado con Calendar
                </span>
              </div>

              <div className="p-4 rounded-leaf-sm bg-gradient-to-br from-marble-rose via-marble to-rosegold-light/40 border border-gold/40 space-y-3">
                <p className="font-vibes text-3xl text-rosegold-dark">
                  Diagnóstico Instantáneo
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(selection.detectedTags ?? []).map((t, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-espresso text-marble font-medium"
                    >
                      ✨ {t}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-espresso-soft pt-1">
                  {quote.technicalSummary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-gold/30 pt-4">
                <div>
                  <span className="text-[11px] text-espresso-muted block">
                    Diseño estimado:
                  </span>
                  <span className="font-playfair text-3xl font-bold text-espresso">
                    {matrix.currencySymbol} {quote.totalPrice.toFixed(2)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-espresso-muted block">
                    Tiempo en salón:
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-espresso inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-rosegold-dark" />
                    {quote.formattedDuration}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. SECCIÓN INTERACTIVA: EL COTIZADOR DIDÁCTICO CON IA */}
      <AiQuoterSection
        matrix={matrix}
        selection={selection}
        onChangeSelection={setSelection}
        quote={quote}
        onOpenBooking={() => setIsBookingOpen(true)}
      />

      {/* 3. GALERÍA LOOKBOOK DE INSPIRACIÓN */}
      <LookbookGallery
        matrix={matrix}
        onSelectLookbookDesign={handleSelectLookbookDesign}
      />

      {/* 4. CATÁLOGO EDITORIAL DE SERVICIOS Y TARIFARIO */}
      <ServiceCatalogSection
        matrix={matrix}
        selection={selection}
        onSelectService={setSelection}
      />

      {/* FOOTER EDITORIAL */}
      <footer className="mt-12 border-t border-gold/30 bg-marble-warm/70 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-espresso-soft">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ak-nails-logo.png"
              alt="AK NAILS Logo Oficial"
              className="w-11 h-11 rounded-full object-cover border border-gold/60 shadow-sm bg-marble"
            />
            <div>
              <p className="font-playfair font-semibold text-espresso text-sm flex items-center gap-1.5">
                <AkNailsWordmark size="sm" />
                <span>· Boutique Nail Studio</span>
              </p>
              <p className="text-[11px] text-espresso-muted flex items-center gap-1">
                <MapPin className="w-3 h-3 text-rosegold-dark" /> Lima, Perú ·
                Atención previa cita
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="underline hover:text-espresso"
            >
              Panel Administrativo ({activeBookingsCount} citas)
            </button>
            <span className="inline-flex items-center gap-1 text-espresso-muted">
              <Instagram className="w-3.5 h-3.5 text-rosegold-dark" />{" "}
              @aknails.studio
            </span>
          </div>
        </div>
      </footer>

      {/* BARRA INFERIOR FIJA EN MÓVIL (PWA STICKY BOTTOM BAR) */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-marble/95 backdrop-blur-md border-t border-gold px-4 py-3 shadow-2xl">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-playfair text-2xl font-bold text-espresso">
                {matrix.currencySymbol} {quote.totalPrice.toFixed(2)}
              </span>
              <span className="text-[11px] text-espresso-soft font-medium inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-rosegold-dark" />
                {quote.formattedDuration}
              </span>
            </div>
            <p className="text-[10px] text-espresso-muted truncate max-w-[190px]">
              {quote.technicalSummary}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsBookingOpen(true)}
            className="btn-leaf-cta px-5 py-3 text-xs font-montserrat uppercase tracking-wider font-bold flex items-center gap-1.5 shrink-0"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Agendar Cita</span>
          </button>
        </div>
      </div>

      {/* ASESORA CONVERSACIONAL FLOTANTE AK CONCIERGE (POPPINS) */}
      <AkConciergeChat
        matrix={matrix}
        selection={selection}
        onApplySelection={setSelection}
        onOpenBooking={() => setIsBookingOpen(true)}
      />

      {/* 5. MÓDULO DE AGENDA (DRAWER/MODAL) */}
      <BookingDrawerModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        matrix={matrix}
        selection={selection}
        quote={quote}
        blockedSlotsByAdmin={blockedSlots}
        onBookingCreated={(allBookings) => setBookings(allBookings)}
      />

      {/* 6. PANEL ADMINISTRATIVO LIGERO */}
      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        matrix={matrix}
        onUpdateMatrix={setMatrix}
        blockedSlots={blockedSlots}
        onToggleBlockedSlot={handleToggleBlockedSlot}
        bookings={bookings}
        onUpdateBookingStatus={handleUpdateBookingStatus}
      />
    </div>
  );
}
