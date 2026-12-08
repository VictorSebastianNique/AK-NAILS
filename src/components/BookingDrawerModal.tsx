"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  Sparkles,
  User,
  Phone,
  Smartphone,
  ExternalLink,
  MessageCircle,
  RefreshCw,
  FileText,
  Copy,
  Check,
  Printer,
} from "lucide-react";
import {
  DeterministicQuoteResult,
  PricingMatrix,
  QuoteSelection,
} from "@/lib/pricing-matrix";
import type { TimeSlot } from "@/app/api/availability/route";
import type { BookingRecord } from "@/lib/server-db";
import { AkNailsWordmark } from "./AkNailsWordmark";

interface BookingDrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  matrix: PricingMatrix;
  selection: QuoteSelection;
  quote: DeterministicQuoteResult;
  blockedSlotsByAdmin: string[];
  onBookingCreated?: (allBookings: BookingRecord[]) => void;
}

interface BookingConfirmationData {
  bookingCode: string;
  gcalTemplateUrl: string;
  googleCalendarPayload: {
    summary: string;
    description: string;
    start: { dateTime: string };
    end: { dateTime: string };
  };
}

export function BookingDrawerModal({
  isOpen,
  onClose,
  matrix,
  selection,
  quote,
  blockedSlotsByAdmin,
  onBookingCreated,
}: BookingDrawerModalProps) {
  const upcomingDates = React.useMemo(() => {
    const list: { iso: string; dayName: string; dayNum: string; month: string }[] =
      [];
    const base = new Date();
    const daysEs = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    const monthsEs = [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ];
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const iso = d.toISOString().split("T")[0];
      list.push({
        iso,
        dayName: i === 0 ? "Hoy" : i === 1 ? "Mañana" : daysEs[d.getDay()],
        dayNum: String(d.getDate()).padStart(2, "0"),
        month: monthsEs[d.getMonth()],
      });
    }
    return list;
  }, []);

  const [selectedDate, setSelectedDate] = useState<string>(
    upcomingDates[0]?.iso || "2026-11-10"
  );
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  const [clientName, setClientName] = useState("");
  const [clientWhatsapp, setClientWhatsapp] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"yape" | "plin" | "salon">(
    "yape"
  );
  const [operationNumber, setOperationNumber] = useState("");
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] =
    useState<BookingConfirmationData | null>(null);
  const [showEventPayload, setShowEventPayload] = useState(false);

  const SALON_YAPE_PLIN_NUMBER = "994 820 115";

  useEffect(() => {
    if (!isOpen) return;
    setLoadingSlots(true);
    setSelectedSlot(null);

    const blockedParam = encodeURIComponent(
      JSON.stringify(blockedSlotsByAdmin)
    );
    fetch(
      `/api/availability?date=${selectedDate}&durationMinutes=${quote.totalMinutes}&blockedSlots=${blockedParam}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (data.ok && Array.isArray(data.slots)) {
          setSlots(data.slots);
          const firstAvailable = data.slots.find((s: TimeSlot) => s.available);
          if (firstAvailable) setSelectedSlot(firstAvailable);
        }
      })
      .catch((err) => console.error("Error consultando horarios:", err))
      .finally(() => setLoadingSlots(false));
  }, [isOpen, selectedDate, quote.totalMinutes, blockedSlotsByAdmin]);

  const handleCopyNumber = () => {
    navigator.clipboard?.writeText(SALON_YAPE_PLIN_NUMBER.replace(/\s/g, ""));
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !clientName.trim() || !clientWhatsapp.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: clientName.trim(),
          clientWhatsapp: clientWhatsapp.trim(),
          clientNotes: clientNotes.trim(),
          paymentMethod,
          operationNumber: operationNumber.trim(),
          date: selectedDate,
          startTime: selectedSlot.startTime,
          endTime: selectedSlot.endTime,
          selection,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setConfirmation({
          bookingCode: data.bookingCode,
          gcalTemplateUrl: data.gcalTemplateUrl,
          googleCalendarPayload: data.googleCalendarPayload,
        });
        if (onBookingCreated && Array.isArray(data.allBookings)) {
          onBookingCreated(data.allBookings);
        }
      }
    } catch (err) {
      console.error("Error agendando cita:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setConfirmation(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-espresso/60 backdrop-blur-sm p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-leaf bg-marble border border-gold p-5 sm:p-8 shadow-2xl"
          >
            {/* Cabecera del Modal */}
            <div className="flex items-start justify-between gap-4 border-b border-gold/30 pb-4 mb-5">
              <div>
                <span className="font-montserrat text-[10px] uppercase tracking-[0.24em] text-rosegold-dark font-bold block">
                  Agendamiento Inteligente · Google Calendar FreeBusy
                </span>
                <h3 className="font-playfair text-2xl sm:text-3xl font-semibold text-espresso">
                  {confirmation
                    ? "¡Cita Reservada con Éxito!"
                    : "Reserva tu Bloque en el Salón"}
                </h3>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="w-9 h-9 rounded-full bg-marble-rose flex items-center justify-center text-espresso hover:bg-rosegold-light transition"
                aria-label="Cerrar ventana de agendamiento"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!confirmation ? (
              <form onSubmit={handleConfirmBooking} className="space-y-6">
                {/* Resumen del Bloque Requerido */}
                <div className="p-4 rounded-leaf-sm bg-marble-rose/60 border border-gold/40 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-espresso">
                      {quote.technicalSummary}
                    </p>
                    <p className="text-[11px] text-espresso-soft flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-rosegold-dark" />
                      Bloque continuo requerido:{" "}
                      <strong>
                        {quote.formattedDuration} ({quote.totalMinutes} min)
                      </strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-playfair text-2xl font-bold text-espresso">
                      {matrix.currencySymbol} {quote.totalPrice.toFixed(2)}
                    </span>
                    <span className="block text-[10px] text-espresso-muted">
                      Adelanto {matrix.depositPercentage}%:{" "}
                      {matrix.currencySymbol} {quote.depositAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* 1. Selección de Día */}
                <div>
                  <label className="font-montserrat text-xs uppercase tracking-[0.18em] text-espresso-soft font-semibold flex items-center gap-1.5 mb-2.5">
                    <CalendarIcon className="w-4 h-4 text-rosegold-dark" />
                    1. Selecciona el Día
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {upcomingDates.map((d) => {
                      const active = selectedDate === d.iso;
                      return (
                        <button
                          key={d.iso}
                          type="button"
                          onClick={() => setSelectedDate(d.iso)}
                          className={`p-2.5 rounded-leaf-sm border text-center transition-all ${
                            active
                              ? "bg-rosegold-metallic border-espresso text-espresso font-bold shadow-sm"
                              : "bg-white border-gold/40 text-espresso-soft hover:bg-marble-rose"
                          }`}
                        >
                          <span className="text-[10px] uppercase block">
                            {d.dayName}
                          </span>
                          <span className="font-playfair text-lg font-bold block leading-tight">
                            {d.dayNum}
                          </span>
                          <span className="text-[10px] opacity-80 block">
                            {d.month}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Bloques Horarios Calculados Dinámicamente */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <label className="font-montserrat text-xs uppercase tracking-[0.18em] text-espresso-soft font-semibold flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-rosegold-dark" />
                      2. Bloques Libres para {quote.totalMinutes} min continuos
                    </label>
                    <span className="text-[11px] text-espresso-muted">
                      Sincronizado con Google Calendar
                    </span>
                  </div>

                  {loadingSlots ? (
                    <div className="p-6 text-center rounded-leaf-sm bg-white/80 border border-gold/30">
                      <RefreshCw className="w-5 h-5 text-rosegold animate-spin mx-auto mb-2" />
                      <p className="text-xs text-espresso-soft">
                        Verificando disponibilidad continua de{" "}
                        {quote.totalMinutes} min...
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {slots.map((slot) => {
                        const isSelected =
                          selectedSlot?.startTime === slot.startTime;
                        return (
                          <button
                            key={slot.startTime}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setSelectedSlot(slot)}
                            title={slot.reason || "Disponible"}
                            className={`p-2.5 rounded-leaf-sm border text-left transition-all ${
                              !slot.available
                                ? "opacity-40 bg-marble-warm border-gold/20 cursor-not-allowed line-through"
                                : isSelected
                                ? "bg-espresso text-marble border-espresso shadow-sm"
                                : "bg-white border-gold/40 text-espresso hover:border-rosegold"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold">
                                {slot.startTime} hrs
                              </span>
                              <span className="text-[10px] opacity-75">
                                {slot.period}
                              </span>
                            </div>
                            <p className="text-[10px] opacity-85 mt-0.5 truncate">
                              {slot.available
                                ? `Hasta ${slot.endTime} hrs`
                                : slot.reason}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 3. Datos de la Clienta */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-espresso flex items-center gap-1.5 mb-1.5">
                      <User className="w-3.5 h-3.5 text-rosegold-dark" />
                      Tu Nombre y Apellido *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Valeria Morales"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gold/50 bg-white text-sm text-espresso focus:outline-none focus:border-rosegold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-espresso flex items-center gap-1.5 mb-1.5">
                      <Phone className="w-3.5 h-3.5 text-rosegold-dark" />
                      Tu WhatsApp (para enviar tu Voucher) *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="Ej. 987 654 321"
                      value={clientWhatsapp}
                      onChange={(e) => setClientWhatsapp(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gold/50 bg-white text-sm text-espresso focus:outline-none focus:border-rosegold"
                    />
                  </div>
                </div>

                {/* Selección de Yape / Plin / Pago en Salón */}
                <div className="space-y-3">
                  <label className="text-xs font-semibold text-espresso flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-rosegold-dark" />
                    Método de Confirmación (Adelanto S/{" "}
                    {quote.depositAmount.toFixed(2)})
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      {
                        id: "yape" as const,
                        title: "Yape",
                        sub: "Confirmación inmediata",
                      },
                      {
                        id: "plin" as const,
                        title: "Plin",
                        sub: "Sin comisión",
                      },
                      {
                        id: "salon" as const,
                        title: "En Salón",
                        sub: "Pago al asistir",
                      },
                    ].map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`p-3 rounded-leaf-sm border text-left transition ${
                          paymentMethod === pm.id
                            ? "border-espresso bg-marble-rose font-semibold"
                            : "border-gold/40 bg-white"
                        }`}
                      >
                        <span className="text-xs text-espresso block">
                          {pm.title}
                        </span>
                        <span className="text-[10px] text-espresso-muted">
                          {pm.sub}
                        </span>
                      </button>
                    ))}
                  </div>

                  {(paymentMethod === "yape" || paymentMethod === "plin") && (
                    <div className="p-3.5 rounded-leaf-sm bg-marble-warm border border-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-espresso inline-flex flex-wrap items-baseline gap-1">
                          <span>Número oficial {paymentMethod.toUpperCase()}</span>
                          <AkNailsWordmark size="xs" />
                          <span>:</span>
                          <strong className="text-rosegold-dark">
                            {SALON_YAPE_PLIN_NUMBER}
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyNumber}
                          className="inline-flex items-center gap-1 text-[11px] text-espresso-soft underline hover:text-espresso"
                        >
                          {copiedPhone ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-700" />
                              <span>¡Número copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copiar número para yapear/plinear</span>
                            </>
                          )}
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="N° Operación (opcional)"
                        value={operationNumber}
                        onChange={(e) => setOperationNumber(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-gold/50 bg-white text-xs text-espresso sm:w-44"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs font-medium text-espresso-soft block mb-1">
                    Notas opcionales para tu manicurista (alergias, tonos
                    favoritos, etc.)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Me encantan los tonos nude cálidos..."
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gold/40 bg-white text-xs text-espresso focus:outline-none focus:border-rosegold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !selectedSlot ||
                    !clientName.trim() ||
                    !clientWhatsapp.trim()
                  }
                  className="w-full btn-leaf-cta py-4 px-6 font-montserrat text-xs sm:text-sm uppercase tracking-[0.16em] font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {submitting
                      ? "Guardando y Bloqueando Horario..."
                      : `Confirmar Cita (${selectedDate} · ${
                          selectedSlot?.startTime || "--:--"
                        })`}
                  </span>
                </button>
              </form>
            ) : (
              /* VOUCHER DIGITAL DE LUJO AK NAILS */
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-5"
              >
                <div className="luxury-card rounded-leaf p-6 border-2 border-gold relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-gold/30 pb-4 mb-4">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/ak-nails-logo.png"
                        alt="AK NAILS Logo Oficial"
                        className="w-14 h-14 rounded-full object-cover border border-gold/60 shadow-sm bg-marble shrink-0"
                      />
                      <div>
                        <div className="flex items-baseline gap-2">
                          <AkNailsWordmark size="lg" />
                          <span className="font-vibes text-2xl text-rosegold">
                            Boutique
                          </span>
                        </div>
                        <span className="font-montserrat text-[10px] uppercase tracking-[0.2em] text-espresso-muted font-bold block mt-1">
                          Voucher Oficial de Reserva · #{confirmation.bookingCode}
                        </span>
                      </div>
                    </div>
                    <CheckCircle2 className="w-8 h-8 text-rosegold-dark shrink-0" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs mb-4">
                    <div>
                      <span className="text-espresso-muted block">Clienta</span>
                      <strong className="text-espresso text-sm">
                        {clientName}
                      </strong>
                    </div>
                    <div>
                      <span className="text-espresso-muted block">
                        Fecha y Bloque Reservado
                      </span>
                      <strong className="text-espresso text-sm">
                        {selectedDate} · {selectedSlot?.label}
                      </strong>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-marble-rose/50 border border-gold/30 space-y-1.5 text-xs mb-4">
                    <span className="font-montserrat text-[10px] uppercase tracking-wider text-gold-dark font-bold block">
                      Desglose Técnico Enviado a tu Manicurista:
                    </span>
                    <p className="font-medium text-espresso">
                      {quote.technicalSummary}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-gold/25">
                      <span className="text-espresso-soft">
                        Duración bloqueada: {quote.formattedDuration}
                      </span>
                      <span className="font-playfair text-xl font-bold text-espresso">
                        {matrix.currencySymbol} {quote.totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Acciones de Calendario, WhatsApp e Impresión/PDF */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <a
                      href={confirmation.gcalTemplateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-leaf-cta py-3 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 text-center"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Google Calendar</span>
                    </a>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        confirmation.googleCalendarPayload.description
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-leaf-outline py-3 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 text-center"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-rosegold-dark" />
                      <span>Enviar a WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="btn-leaf-outline py-3 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 text-center"
                    >
                      <Printer className="w-3.5 h-3.5 text-espresso" />
                      <span>Guardar PDF / Imprimir</span>
                    </button>
                  </div>
                </div>

                {/* Inspector del Evento Enriquecido creado para Google Calendar API / n8n */}
                <div className="border-t border-gold/30 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowEventPayload(!showEventPayload)}
                    className="inline-flex items-center gap-1.5 text-xs text-espresso-muted hover:text-espresso"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {showEventPayload
                      ? "Ocultar ficha técnica del evento de Google Calendar"
                      : "Ver ficha enriquecida enviada al Google Calendar del Salón"}
                  </button>
                  {showEventPayload && (
                    <pre className="mt-2 p-3 rounded-xl bg-espresso text-marble-warm text-[11px] whitespace-pre-wrap leading-relaxed">
                      {confirmation.googleCalendarPayload.description}
                    </pre>
                  )}
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
