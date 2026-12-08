"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  DollarSign,
  Clock,
  CalendarOff,
  RotateCcw,
  Code2,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Ruler,
  Percent,
} from "lucide-react";
import {
  DEFAULT_PRICING_MATRIX,
  LengthLevel,
  NailArtExtraId,
  NailShapeId,
  PricingMatrix,
  RemovalId,
  TechniqueId,
} from "@/lib/pricing-matrix";
import {
  AK_NAILS_VISION_SYSTEM_PROMPT,
  GEMINI_VISION_RESPONSE_SCHEMA,
} from "@/lib/ai-vision-schema";
import type { BookingRecord } from "@/lib/server-db";
import { AkNailsWordmark } from "./AkNailsWordmark";

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  matrix: PricingMatrix;
  onUpdateMatrix: (next: PricingMatrix) => void;
  blockedSlots: string[];
  onToggleBlockedSlot: (hhmm: string) => void;
  bookings: BookingRecord[];
  onUpdateBookingStatus: (
    bookingId: string,
    status: "confirmada" | "en_atencion" | "cancelada"
  ) => void;
}

export function AdminPanelModal({
  isOpen,
  onClose,
  matrix,
  onUpdateMatrix,
  blockedSlots,
  onToggleBlockedSlot,
  bookings,
  onUpdateBookingStatus,
}: AdminPanelModalProps) {
  const [activeTab, setActiveTab] = useState<
    "citas" | "tarifario" | "suplementos" | "extras" | "bloqueos" | "prompt_ia"
  >("tarifario");
  const [savedNotice, setSavedNotice] = useState(false);

  const updateDepositPercentage = (value: number) => {
    const clamped = Math.max(0, Math.min(100, Number.isNaN(value) ? 0 : value));
    onUpdateMatrix({
      ...matrix,
      depositPercentage: clamped,
    });
  };

  const updateTechnique = (
    id: TechniqueId,
    field: "basePrice" | "baseMinutes",
    value: number
  ) => {
    onUpdateMatrix({
      ...matrix,
      techniques: {
        ...matrix.techniques,
        [id]: {
          ...matrix.techniques[id],
          [field]: Math.max(0, Number.isNaN(value) ? 0 : value),
        },
      },
    });
  };

  const updateLength = (
    level: LengthLevel,
    field: "priceAdd" | "minutesAdd",
    value: number
  ) => {
    onUpdateMatrix({
      ...matrix,
      lengths: {
        ...matrix.lengths,
        [level]: {
          ...matrix.lengths[level],
          [field]: Math.max(0, Number.isNaN(value) ? 0 : value),
        },
      },
    });
  };

  const updateShape = (
    id: NailShapeId,
    field: "priceAdd" | "minutesAdd",
    value: number
  ) => {
    onUpdateMatrix({
      ...matrix,
      shapes: {
        ...matrix.shapes,
        [id]: {
          ...matrix.shapes[id],
          [field]: Math.max(0, Number.isNaN(value) ? 0 : value),
        },
      },
    });
  };

  const updateRemoval = (
    id: RemovalId,
    field: "priceAdd" | "minutesAdd",
    value: number
  ) => {
    onUpdateMatrix({
      ...matrix,
      removals: {
        ...matrix.removals,
        [id]: {
          ...matrix.removals[id],
          [field]: Math.max(0, Number.isNaN(value) ? 0 : value),
        },
      },
    });
  };

  const updateExtra = (
    id: NailArtExtraId,
    field: "pricePerNail" | "minutesPerNail",
    value: number
  ) => {
    onUpdateMatrix({
      ...matrix,
      extras: {
        ...matrix.extras,
        [id]: {
          ...matrix.extras[id],
          [field]: Math.max(0, Number.isNaN(value) ? 0 : value),
        },
      },
    });
  };

  const handleSaveToServer = async () => {
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pricingMatrix: matrix,
          blockedSlots,
        }),
      });
      setSavedNotice(true);
      setTimeout(() => {
        setSavedNotice(false);
        onClose();
      }, 700);
    } catch (err) {
      console.error("Error guardando configuración:", err);
      onClose();
    }
  };

  const handleResetDefaults = async () => {
    onUpdateMatrix(DEFAULT_PRICING_MATRIX);
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pricingMatrix: DEFAULT_PRICING_MATRIX,
          blockedSlots,
        }),
      });
    } catch (err) {
      console.error("Error restaurando tarifas por defecto:", err);
    }
  };

  const candidateHours = [
    "09:30",
    "10:30",
    "11:30",
    "12:00",
    "14:30",
    "15:30",
    "16:30",
    "17:30",
    "18:30",
  ];

  const lengthLevels: LengthLevel[] = [1, 2, 3, 4, 5];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/60 backdrop-blur-sm p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-leaf bg-marble border border-gold p-5 sm:p-8 shadow-2xl space-y-5"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-gold/30 pb-4">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/ak-nails-logo.png"
                  alt="AK NAILS Logo Oficial"
                  className="w-12 h-12 rounded-full object-cover border border-gold/60 shadow-sm bg-marble shrink-0"
                />
                <div>
                  <span className="font-montserrat text-[10px] uppercase tracking-[0.22em] text-rosegold-dark font-bold inline-flex items-baseline gap-1.5">
                    <span>Panel Administrativo ·</span>
                    <AkNailsWordmark size="xs" />
                    <span>Studio</span>
                  </span>
                  <h3 className="font-playfair text-2xl font-semibold text-espresso">
                    Editor de Precios, Adelantos, Agenda y Motor IA
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-marble-rose flex items-center justify-center text-espresso hover:bg-rosegold-light"
                aria-label="Cerrar panel administrativo"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                {
                  id: "tarifario" as const,
                  label: "Precios Base y Adelanto",
                  icon: DollarSign,
                },
                {
                  id: "suplementos" as const,
                  label: "Largos, Formas y Retiros",
                  icon: Ruler,
                },
                {
                  id: "extras" as const,
                  label: "Extras Nail Art",
                  icon: Clock,
                },
                {
                  id: "citas" as const,
                  label: `Citas (${bookings.filter((b) => b.status !== "cancelada").length})`,
                  icon: CalendarCheck,
                },
                {
                  id: "bloqueos" as const,
                  label: "Horarios Bloqueados",
                  icon: CalendarOff,
                },
                {
                  id: "prompt_ia" as const,
                  label: "Prompt & JSON IA",
                  icon: Code2,
                },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-3.5 py-2 rounded-leaf-sm text-xs font-medium flex items-center gap-1.5 transition ${
                      activeTab === t.id
                        ? "bg-espresso text-marble font-semibold"
                        : "bg-white border border-gold/40 text-espresso-soft hover:bg-marble-rose"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Sistemas Base + Política de Adelanto (%) */}
            {activeTab === "tarifario" && (
              <div className="space-y-4">
                {/* Tarjeta Editable de Política de Adelanto (50% por defecto) */}
                <div className="p-4 rounded-leaf-sm bg-marble-rose/55 border border-gold/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Percent className="w-4 h-4 text-rosegold-dark" />
                      <span className="text-sm font-semibold text-espresso">
                        Política de Adelanto para Reservar (Yape / Plin)
                      </span>
                    </div>
                    <p className="text-[11px] text-espresso-soft">
                      Porcentaje del total cotizado que se solicita como adelanto
                      para confirmar la cita.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {[30, 50, 100].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => updateDepositPercentage(pct)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                          matrix.depositPercentage === pct
                            ? "bg-espresso text-marble border-espresso"
                            : "bg-white text-espresso border-gold/50 hover:bg-marble-rose"
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                    <div className="flex items-center gap-1 ml-1">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={matrix.depositPercentage}
                        onChange={(e) =>
                          updateDepositPercentage(Number(e.target.value))
                        }
                        aria-label="Porcentaje de adelanto"
                        className="w-16 px-2.5 py-1.5 rounded-lg border border-gold/60 bg-white text-xs font-bold text-espresso text-center"
                      />
                      <span className="text-xs font-bold text-espresso">%</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-espresso-soft">
                  Edita el precio base (S/) y la duración (min) de cada técnica.
                  Los cambios actualizan el cotizador al instante y se guardan
                  permanentemente al pulsar <strong>Guardar Cambios</strong>.
                </p>

                <div className="space-y-2.5">
                  {(Object.keys(matrix.techniques) as TechniqueId[]).map(
                    (techId) => {
                      const tech = matrix.techniques[techId];
                      return (
                        <div
                          key={techId}
                          className="p-3.5 rounded-leaf-sm bg-white border border-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-espresso">
                              {tech.name}
                            </p>
                            <p className="text-[11px] text-espresso-muted">
                              {tech.subtitle}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <label className="text-xs text-espresso-soft flex items-center gap-1.5">
                              <span>Precio ({matrix.currencySymbol}):</span>
                              <input
                                type="number"
                                step="1"
                                min={0}
                                value={tech.basePrice}
                                onChange={(e) =>
                                  updateTechnique(
                                    techId,
                                    "basePrice",
                                    Number(e.target.value)
                                  )
                                }
                                className="w-20 px-2.5 py-1.5 rounded-lg border border-gold/50 text-xs font-semibold text-espresso"
                              />
                            </label>
                            <label className="text-xs text-espresso-soft flex items-center gap-1.5">
                              <span>Minutos:</span>
                              <input
                                type="number"
                                step="5"
                                min={0}
                                value={tech.baseMinutes}
                                onChange={(e) =>
                                  updateTechnique(
                                    techId,
                                    "baseMinutes",
                                    Number(e.target.value)
                                  )
                                }
                                className="w-20 px-2.5 py-1.5 rounded-lg border border-gold/50 text-xs font-semibold text-espresso"
                              />
                            </label>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Largos (#1-#5), Formas y Retiros Previos */}
            {activeTab === "suplementos" && (
              <div className="space-y-6">
                {/* Largos */}
                <div className="space-y-2.5">
                  <h4 className="font-montserrat text-xs uppercase tracking-[0.16em] text-rosegold-dark font-bold">
                    Suplementos por Nivel de Largo (#1 al #5)
                  </h4>
                  {lengthLevels.map((lvl) => {
                    const item = matrix.lengths[lvl];
                    return (
                      <div
                        key={lvl}
                        className="p-3 rounded-leaf-sm bg-white border border-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs sm:text-sm font-semibold text-espresso">
                            {item.label}
                          </p>
                          <p className="text-[11px] text-espresso-muted">
                            Referencia: {item.mmApprox}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="text-xs text-espresso-soft flex items-center gap-1.5">
                            <span>+{matrix.currencySymbol}:</span>
                            <input
                              type="number"
                              min={0}
                              value={item.priceAdd}
                              onChange={(e) =>
                                updateLength(
                                  lvl,
                                  "priceAdd",
                                  Number(e.target.value)
                                )
                              }
                              className="w-20 px-2.5 py-1.5 rounded-lg border border-gold/50 text-xs font-semibold text-espresso"
                            />
                          </label>
                          <label className="text-xs text-espresso-soft flex items-center gap-1.5">
                            <span>+Min:</span>
                            <input
                              type="number"
                              min={0}
                              value={item.minutesAdd}
                              onChange={(e) =>
                                updateLength(
                                  lvl,
                                  "minutesAdd",
                                  Number(e.target.value)
                                )
                              }
                              className="w-20 px-2.5 py-1.5 rounded-lg border border-gold/50 text-xs font-semibold text-espresso"
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Formas */}
                <div className="space-y-2.5">
                  <h4 className="font-montserrat text-xs uppercase tracking-[0.16em] text-rosegold-dark font-bold">
                    Suplementos por Forma / Geometría de Punta
                  </h4>
                  {(Object.keys(matrix.shapes) as NailShapeId[]).map(
                    (shapeId) => {
                      const shape = matrix.shapes[shapeId];
                      return (
                        <div
                          key={shapeId}
                          className="p-3 rounded-leaf-sm bg-white border border-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-xs sm:text-sm font-semibold text-espresso">
                              {shape.name}
                            </p>
                            <p className="text-[11px] text-espresso-muted">
                              {shape.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <label className="text-xs text-espresso-soft flex items-center gap-1.5">
                              <span>+{matrix.currencySymbol}:</span>
                              <input
                                type="number"
                                min={0}
                                value={shape.priceAdd}
                                onChange={(e) =>
                                  updateShape(
                                    shapeId,
                                    "priceAdd",
                                    Number(e.target.value)
                                  )
                                }
                                className="w-20 px-2.5 py-1.5 rounded-lg border border-gold/50 text-xs font-semibold text-espresso"
                              />
                            </label>
                            <label className="text-xs text-espresso-soft flex items-center gap-1.5">
                              <span>+Min:</span>
                              <input
                                type="number"
                                min={0}
                                value={shape.minutesAdd}
                                onChange={(e) =>
                                  updateShape(
                                    shapeId,
                                    "minutesAdd",
                                    Number(e.target.value)
                                  )
                                }
                                className="w-20 px-2.5 py-1.5 rounded-lg border border-gold/50 text-xs font-semibold text-espresso"
                              />
                            </label>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>

                {/* Retiros Previos */}
                <div className="space-y-2.5">
                  <h4 className="font-montserrat text-xs uppercase tracking-[0.16em] text-rosegold-dark font-bold">
                    Precios de Retiro de Sistema Previo
                  </h4>
                  {(Object.keys(matrix.removals) as RemovalId[])
                    .filter((id) => id !== "ninguno")
                    .map((remId) => {
                      const rem = matrix.removals[remId];
                      return (
                        <div
                          key={remId}
                          className="p-3 rounded-leaf-sm bg-white border border-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-xs sm:text-sm font-semibold text-espresso">
                              {rem.name}
                            </p>
                            <p className="text-[11px] text-espresso-muted">
                              {rem.subtitle}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <label className="text-xs text-espresso-soft flex items-center gap-1.5">
                              <span>Precio ({matrix.currencySymbol}):</span>
                              <input
                                type="number"
                                min={0}
                                value={rem.priceAdd}
                                onChange={(e) =>
                                  updateRemoval(
                                    remId,
                                    "priceAdd",
                                    Number(e.target.value)
                                  )
                                }
                                className="w-20 px-2.5 py-1.5 rounded-lg border border-gold/50 text-xs font-semibold text-espresso"
                              />
                            </label>
                            <label className="text-xs text-espresso-soft flex items-center gap-1.5">
                              <span>Minutos:</span>
                              <input
                                type="number"
                                min={0}
                                value={rem.minutesAdd}
                                onChange={(e) =>
                                  updateRemoval(
                                    remId,
                                    "minutesAdd",
                                    Number(e.target.value)
                                  )
                                }
                                className="w-20 px-2.5 py-1.5 rounded-lg border border-gold/50 text-xs font-semibold text-espresso"
                              />
                            </label>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Tab 3: Extras Nail Art */}
            {activeTab === "extras" && (
              <div className="space-y-3">
                <p className="text-xs text-espresso-soft">
                  Ajusta el costo por uña ({matrix.currencySymbol}) y tiempo
                  adicional por cada elemento de decoración.
                </p>
                {(Object.keys(matrix.extras) as NailArtExtraId[]).map(
                  (extraId) => {
                    const extra = matrix.extras[extraId];
                    return (
                      <div
                        key={extraId}
                        className="p-3.5 rounded-leaf-sm bg-white border border-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-espresso">
                            {extra.name}
                          </p>
                          <p className="text-[11px] text-espresso-muted">
                            {extra.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="text-xs text-espresso-soft flex items-center gap-1.5">
                            <span>{matrix.currencySymbol} x uña:</span>
                            <input
                              type="number"
                              step="0.5"
                              min={0}
                              value={extra.pricePerNail}
                              onChange={(e) =>
                                updateExtra(
                                  extraId,
                                  "pricePerNail",
                                  Number(e.target.value)
                                )
                              }
                              className="w-20 px-2.5 py-1.5 rounded-lg border border-gold/50 text-xs font-semibold text-espresso"
                            />
                          </label>
                          <label className="text-xs text-espresso-soft flex items-center gap-1.5">
                            <span>Min x uña:</span>
                            <input
                              type="number"
                              min={0}
                              value={extra.minutesPerNail}
                              onChange={(e) =>
                                updateExtra(
                                  extraId,
                                  "minutesPerNail",
                                  Number(e.target.value)
                                )
                              }
                              className="w-20 px-2.5 py-1.5 rounded-lg border border-gold/50 text-xs font-semibold text-espresso"
                            />
                          </label>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}

            {/* Tab 4: Citas Agendadas */}
            {activeTab === "citas" && (
              <div className="space-y-3">
                <p className="text-xs text-espresso-soft">
                  Todas las citas confirmadas bloquean automáticamente su rango
                  de minutos en el buscador <code>freebusy</code> de Google
                  Calendar. Si cancelas una cita aquí, el bloque horario vuelve
                  a quedar libre al instante.
                </p>

                {bookings.length === 0 ? (
                  <div className="p-6 text-center rounded-leaf-sm bg-white border border-gold/30 text-xs text-espresso-muted">
                    Aún no hay citas registradas.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {bookings.map((bk) => (
                      <div
                        key={bk.id}
                        className={`p-4 rounded-leaf-sm border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          bk.status === "cancelada"
                            ? "bg-marble-warm/60 border-gold/20 opacity-60"
                            : "bg-white border-gold/45"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-montserrat font-bold px-2.5 py-0.5 rounded-full bg-marble-rose text-espresso">
                              #{bk.bookingCode}
                            </span>
                            <span className="font-playfair font-bold text-base text-espresso">
                              {bk.clientName}
                            </span>
                            <span className="text-xs text-espresso-soft">
                              · 📅 {bk.date} ({bk.startTime} – {bk.endTime} hrs)
                            </span>
                            <span
                              className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${
                                bk.status === "confirmada"
                                  ? "bg-emerald-100 text-emerald-900"
                                  : bk.status === "cancelada"
                                  ? "bg-rose-100 text-rose-900"
                                  : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {bk.status}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-espresso-soft">
                            💅 {bk.quote.technicalSummary}
                          </p>
                          <p className="text-[11px] text-espresso-muted">
                            📱 WhatsApp: {bk.clientWhatsapp} · Pago:{" "}
                            <strong className="uppercase">
                              {bk.paymentMethod}
                            </strong>{" "}
                            (Total: {matrix.currencySymbol}{" "}
                            {bk.quote.totalPrice.toFixed(2)} · Adelanto:{" "}
                            {matrix.currencySymbol}{" "}
                            {bk.quote.depositAmount.toFixed(2)} | Duración:{" "}
                            {bk.quote.formattedDuration})
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={`https://wa.me/51${bk.clientWhatsapp.replace(
                              /\D/g,
                              ""
                            )}?text=${encodeURIComponent(
                              `Hola ${bk.clientName} ✨ Te escribimos de AK NAILS respecto a tu cita ${bk.bookingCode} del día ${bk.date} a las ${bk.startTime} hrs.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg border border-gold/50 bg-marble-rose/60 hover:bg-marble-rose text-xs font-medium text-espresso inline-flex items-center gap-1"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-rosegold-dark" />
                            <span>WhatsApp</span>
                          </a>
                          {bk.status !== "cancelada" ? (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateBookingStatus(bk.id, "cancelada")
                              }
                              className="px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-xs font-medium text-rose-900 inline-flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Liberar Bloque</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateBookingStatus(bk.id, "confirmada")
                              }
                              className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-xs font-medium text-emerald-900 inline-flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Reactivar</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 5: Bloqueo de Horarios */}
            {activeTab === "bloqueos" && (
              <div className="space-y-4">
                <p className="text-xs text-espresso-soft">
                  Toca una hora para bloquearla o habilitarla en el motor{" "}
                  <code>freebusy</code> de agendamiento:
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {candidateHours.map((hhmm) => {
                    const isBlocked = blockedSlots.includes(hhmm);
                    return (
                      <button
                        key={hhmm}
                        type="button"
                        onClick={() => onToggleBlockedSlot(hhmm)}
                        className={`p-3 rounded-leaf-sm border text-xs font-semibold transition ${
                          isBlocked
                            ? "bg-espresso text-marble border-espresso"
                            : "bg-white border-gold/40 text-espresso hover:bg-marble-rose"
                        }`}
                      >
                        {hhmm} hrs · {isBlocked ? "🔒 Bloqueado" : "✅ Activo"}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 6: Prompt & Esquema JSON de IA */}
            {activeTab === "prompt_ia" && (
              <div className="space-y-4 text-xs">
                <div>
                  <span className="font-montserrat text-[10px] uppercase tracking-wider text-rosegold-dark font-bold block mb-1">
                    System Prompt (Master Nail Artist IA):
                  </span>
                  <pre className="p-3 rounded-xl bg-espresso text-marble-warm text-[11px] whitespace-pre-wrap leading-relaxed">
                    {AK_NAILS_VISION_SYSTEM_PROMPT}
                  </pre>
                </div>
                <div>
                  <span className="font-montserrat text-[10px] uppercase tracking-wider text-rosegold-dark font-bold block mb-1">
                    Esquema JSON Estricto (Gemini 2.5 Flash responseSchema):
                  </span>
                  <pre className="p-3 rounded-xl bg-espresso text-marble-warm text-[11px] overflow-x-auto leading-relaxed max-h-56">
                    {JSON.stringify(GEMINI_VISION_RESPONSE_SCHEMA, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-gold/30 pt-4">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="inline-flex items-center gap-1.5 text-xs text-espresso-muted hover:text-espresso"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar precios iniciales</span>
              </button>
              <button
                type="button"
                onClick={handleSaveToServer}
                className="btn-leaf-cta px-6 py-2.5 text-xs font-semibold"
              >
                {savedNotice
                  ? "✓ ¡Guardado en el Servidor!"
                  : "Guardar Cambios y Cerrar"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
