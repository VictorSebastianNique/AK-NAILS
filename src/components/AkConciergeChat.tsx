"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquareHeart,
  X,
  Send,
  Sparkles,
  CalendarCheck,
} from "lucide-react";
import {
  calculateDeterministicQuote,
  LengthLevel,
  NailArtExtraId,
  NailShapeId,
  PricingMatrix,
  QuoteSelection,
  RemovalId,
  TechniqueId,
} from "@/lib/pricing-matrix";
import { AkNailsWordmark } from "./AkNailsWordmark";

interface AkConciergeChatProps {
  matrix: PricingMatrix;
  selection: QuoteSelection;
  onApplySelection: (next: QuoteSelection) => void;
  onOpenBooking: () => void;
}

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  appliedQuoteSummary?: string;
  appliedPrice?: number;
  appliedDuration?: string;
}

export function AkConciergeChat({
  matrix,
  selection,
  onApplySelection,
  onOpenBooking,
}: AkConciergeChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Hola bella ✨ Soy tu asesora virtual de AK NAILS. Cuéntame con tus palabras qué diseño te gustaría (ej. 'Uñas almendradas medianas con efecto glaseado y 2 flores') y armaré tu cotización al instante.",
    },
  ]);

  const parseNaturalLanguageToSelection = (text: string): QuoteSelection => {
    const lower = text.toLowerCase();

    // 1. Detectar Técnica
    let techniqueId: TechniqueId = selection.techniqueId;
    if (lower.includes("acrilico") || lower.includes("acrílico") || lower.includes("esculpid")) {
      techniqueId = "acrilico";
    } else if (lower.includes("polygel") || lower.includes("poligel")) {
      techniqueId = "polygel";
    } else if (lower.includes("soft gel") || lower.includes("gel x") || lower.includes("tips")) {
      techniqueId = "soft_gel";
    } else if (lower.includes("baño") || lower.includes("bano") || lower.includes("kapping") || lower.includes("builder")) {
      techniqueId = "bano_gel";
    } else if (lower.includes("semi") || lower.includes("natural") || lower.includes("cortita")) {
      techniqueId = "semipermanente";
    }

    // 2. Detectar Forma
    let shapeId: NailShapeId = selection.shapeId;
    if (lower.includes("coffin") || lower.includes("ballerina")) {
      shapeId = "coffin";
    } else if (lower.includes("cuadrada") || lower.includes("squoval")) {
      shapeId = "cuadrada";
    } else if (lower.includes("stiletto") || lower.includes("punta")) {
      shapeId = "stiletto";
    } else if (lower.includes("oval")) {
      shapeId = "ovalada";
    } else if (lower.includes("almendra")) {
      shapeId = "almendrada";
    }

    // 3. Detectar Largo
    let lengthLevel: LengthLevel = selection.lengthLevel;
    if (lower.includes("xl") || lower.includes("#5") || lower.includes("muy larga")) {
      lengthLevel = 5;
    } else if (lower.includes("larga") || lower.includes("#4")) {
      lengthLevel = 4;
    } else if (lower.includes("#3") || lower.includes("estilizada")) {
      lengthLevel = 3;
    } else if (lower.includes("media") || lower.includes("#2")) {
      lengthLevel = 2;
    } else if (lower.includes("corta") || lower.includes("cortita") || lower.includes("#1") || lower.includes("al ras")) {
      lengthLevel = 1;
    }

    // Si pidió largo >= 2 pero tenía técnica sin extensión, sugerimos polygel
    if (lengthLevel >= 2 && !matrix.techniques[techniqueId].allowsExtension) {
      techniqueId = "polygel";
    }

    // 4. Detectar Retiro
    let removalId: RemovalId = selection.removalId;
    if (lower.includes("retiro") || lower.includes("quitar") || lower.includes("anterior")) {
      removalId =
        lower.includes("acrilico") || lower.includes("acrílico") || lower.includes("sistema")
          ? "sistema_previo"
          : "semipermanente_previo";
    }

    // 5. Detectar Extras de Nail Art
    const extrasCount: Partial<Record<NailArtExtraId, number>> = {};
    if (lower.includes("frances") || lower.includes("french")) {
      extrasCount.francesa = 10;
    }
    if (
      lower.includes("glasead") ||
      lower.includes("glazed") ||
      lower.includes("aurora") ||
      lower.includes("espejo") ||
      lower.includes("perlad")
    ) {
      extrasCount.efecto_glaseado = 10;
    }
    if (lower.includes("boomer") || lower.includes("difuminad") || lower.includes("ombre")) {
      extrasCount.baby_boomer = 10;
    }
    if (lower.includes("flor") || lower.includes("mano alzada") || lower.includes("dibujo") || lower.includes("corazon")) {
      extrasCount.mano_alzada = 2;
    }
    if (lower.includes("oro") || lower.includes("encapsulad") || lower.includes("glitter")) {
      extrasCount.encapsulado = 2;
    }
    if (lower.includes("piedra") || lower.includes("pedrer") || lower.includes("cristal") || lower.includes("perla")) {
      extrasCount.pedreria = 4;
    }
    if (lower.includes("3d") || lower.includes("relieve") || lower.includes("lazo") || lower.includes("coquette")) {
      extrasCount.relieve_3d = 2;
    }

    return {
      techniqueId,
      shapeId,
      lengthLevel,
      removalId,
      extrasCount,
      aiSummary: `Configurado por AK Concierge según tu mensaje: "${text}"`,
      detectedTags: [
        matrix.techniques[techniqueId].shortName,
        `${matrix.shapes[shapeId].name} #${lengthLevel}`,
      ],
    };
  };

  const handleSendMessage = (customText?: string) => {
    const msgText = (customText ?? input).trim();
    if (!msgText) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: msgText,
    };

    const nextSelection = parseNaturalLanguageToSelection(msgText);
    const nextQuote = calculateDeterministicQuote(nextSelection, matrix);
    onApplySelection(nextSelection);

    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: "bot",
      text: `¡Listo! He actualizado tu cotizador en vivo con la opción ideal para ti:`,
      appliedQuoteSummary: nextQuote.technicalSummary,
      appliedPrice: nextQuote.totalPrice,
      appliedDuration: nextQuote.formattedDuration,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!customText) setInput("");
  };

  return (
    <>
      {/* Botón Flotante en esquina inferior derecha */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 lg:bottom-6 right-4 z-40 btn-leaf-cta px-4 py-3 shadow-2xl flex items-center gap-2 border border-espresso/20"
        aria-label="Abrir chat de asesoría AK Concierge"
      >
        <MessageSquareHeart className="w-5 h-5 text-espresso" />
        <span className="text-xs font-semibold hidden sm:inline">
          Asesora IA en Vivo
        </span>
      </button>

      {/* Ventana de Chat Interactivo (Tipografía Poppins) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-20 lg:bottom-20 right-4 z-50 w-[92vw] max-w-[380px] rounded-leaf bg-marble border-2 border-gold shadow-2xl overflow-hidden flex flex-col max-h-[78vh] font-poppins"
          >
            {/* Cabecera del Chat */}
            <div className="bg-marble-rose/95 px-4 py-3.5 flex items-center justify-between border-b border-gold/50">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/ak-nails-logo.png"
                  alt="AK NAILS"
                  className="w-9 h-9 rounded-full object-cover border border-gold bg-marble shadow-sm"
                />
                <div>
                  <span className="inline-flex items-baseline gap-1.5 leading-none">
                    <AkNailsWordmark size="sm" />
                    <span className="font-montserrat text-[10px] uppercase tracking-[0.16em] font-semibold text-espresso">
                      Concierge IA
                    </span>
                  </span>
                  <span className="text-[10px] text-espresso-soft block mt-0.5">
                    Asesora de Diseño &amp; Precios en Vivo
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-full bg-white/60 flex items-center justify-center text-espresso hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Historial de Mensajes */}
            <div className="p-4 space-y-3 overflow-y-auto flex-1 max-h-[340px] bg-marble/95">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.sender === "user"
                        ? "bg-espresso text-marble rounded-br-xs"
                        : "bg-marble-rose/80 text-espresso border border-gold/40 rounded-bl-xs"
                    }`}
                  >
                    <p>
                      {m.id === "welcome" ? (
                        <>
                          Hola bella ✨ Soy tu asesora virtual de{" "}
                          <AkNailsWordmark size="xs" className="mx-0.5" />.
                          Cuéntame con tus palabras qué diseño te gustaría (ej.
                          &apos;Uñas almendradas medianas con efecto glaseado y
                          2 flores&apos;) y armaré tu cotización al instante.
                        </>
                      ) : (
                        m.text
                      )}
                    </p>
                    {m.appliedQuoteSummary && (
                      <div className="mt-2 p-2.5 rounded-xl bg-white/95 border border-gold/40 space-y-1.5">
                        <p className="text-[11px] font-semibold text-espresso">
                          💅 {m.appliedQuoteSummary}
                        </p>
                        <div className="flex items-center justify-between pt-1 border-t border-gold/30">
                          <span className="text-[11px] text-espresso-muted">
                            ⏱️ {m.appliedDuration}
                          </span>
                          <span className="font-playfair text-base font-bold text-espresso">
                            {matrix.currencySymbol} {m.appliedPrice?.toFixed(2)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            onOpenBooking();
                          }}
                          className="w-full mt-1 btn-leaf-cta py-1.5 text-[11px] font-semibold flex items-center justify-center gap-1"
                        >
                          <CalendarCheck className="w-3.5 h-3.5" />
                          <span>Agendar este diseño</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Sugerencias rápidas */}
            <div className="px-3 py-2 bg-marble-warm border-t border-gold/25 flex gap-1.5 overflow-x-auto">
              {[
                "Almendradas #2 glaseadas con 2 flores",
                "Uñas cortitas naturales con francés",
                "Coffin largas con baby boomer y 3D",
              ].map((sug, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSendMessage(sug)}
                  className="shrink-0 text-[10px] px-2.5 py-1 rounded-full bg-white border border-gold/40 text-espresso hover:bg-marble-rose transition"
                >
                  <Sparkles className="w-2.5 h-2.5 inline mr-1 text-rosegold-dark" />
                  {sug}
                </button>
              ))}
            </div>

            {/* Input de mensaje */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-3 bg-white border-t border-gold/30 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe las uñas que deseas..."
                className="flex-1 text-xs px-3 py-2 rounded-xl border border-gold/40 bg-marble focus:outline-none focus:border-rosegold text-espresso"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-full bg-rosegold-metallic flex items-center justify-center text-espresso shadow-sm"
                aria-label="Enviar consulta"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
