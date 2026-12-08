"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Sparkles,
  Sliders,
  CheckCircle2,
  Clock,
  Wand2,
  ChevronRight,
  Plus,
  Minus,
  Code2,
  RefreshCw,
  CalendarCheck,
  ShieldCheck,
} from "lucide-react";
import {
  DeterministicQuoteResult,
  LengthLevel,
  NailArtExtraId,
  NailShapeId,
  PricingMatrix,
  QuoteSelection,
  RemovalId,
  TechniqueId,
} from "@/lib/pricing-matrix";
import { AKNailsVisionAnalysis } from "@/lib/ai-vision-schema";
import { InteractiveNailHandSvg } from "./InteractiveNailHandSvg";
import { AkNailsWordmark } from "./AkNailsWordmark";

interface AiQuoterSectionProps {
  matrix: PricingMatrix;
  selection: QuoteSelection;
  onChangeSelection: (next: QuoteSelection) => void;
  quote: DeterministicQuoteResult;
  onOpenBooking: () => void;
}

export function AiQuoterSection({
  matrix,
  selection,
  onChangeSelection,
  quote,
  onOpenBooking,
}: AiQuoterSectionProps) {
  const [activeMode, setActiveMode] = useState<"camino_a" | "camino_b">(
    "camino_a"
  );
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AKNailsVisionAnalysis | null>(null);
  const [aiProvider, setAiProvider] = useState<string | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentTechnique = matrix.techniques[selection.techniqueId];

  const handleAnalyzePhoto = async (
    base64Data: string | undefined,
    mimeType: string,
    fileName: string,
    presetKey?: string,
    visualGradient?: string
  ) => {
    setIsAnalyzing(true);
    if (base64Data) {
      setPreviewImage(base64Data);
    } else if (visualGradient) {
      setPreviewImage(visualGradient);
    }

    try {
      const res = await fetch("/api/analyze-nails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType,
          fileName,
          presetKey,
        }),
      });
      const data = await res.json();
      if (data.ok && data.analysis && data.suggestedSelection) {
        setAiResult(data.analysis);
        setAiProvider(data.provider);
        onChangeSelection({
          ...data.suggestedSelection,
          removalId: selection.removalId,
          inspirationImageUrl: base64Data || visualGradient,
        });
      }
    } catch (err) {
      console.error("Error analizando imagen:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      handleAnalyzePhoto(base64, file.type || "image/jpeg", file.name);
    };
    reader.readAsDataURL(file);
  };

  const updateExtraCount = (extraId: NailArtExtraId, delta: number) => {
    const current = selection.extrasCount[extraId] ?? 0;
    const nextVal = Math.max(0, Math.min(10, current + delta));
    onChangeSelection({
      ...selection,
      extrasCount: {
        ...selection.extrasCount,
        [extraId]: nextVal,
      },
    });
  };

  const applyArtPreset = (preset: "liso" | "francesa" | "delicado" | "glam") => {
    if (preset === "liso") {
      onChangeSelection({ ...selection, extrasCount: {} });
    } else if (preset === "francesa") {
      onChangeSelection({
        ...selection,
        extrasCount: { francesa: 10 },
      });
    } else if (preset === "delicado") {
      onChangeSelection({
        ...selection,
        extrasCount: { efecto_glaseado: 10, mano_alzada: 2 },
      });
    } else if (preset === "glam") {
      onChangeSelection({
        ...selection,
        extrasCount: { baby_boomer: 10, pedreria: 4, relieve_3d: 2 },
      });
    }
  };

  return (
    <section id="cotizador" className="py-10 sm:py-16 px-4 max-w-6xl mx-auto">
      {/* Encabezado de Sección */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="font-montserrat text-xs uppercase tracking-[0.28em] text-rosegold-dark font-semibold block mb-2">
          Módulo Estrella · Cotizador Didáctico IA
        </span>
        <h2 className="font-playfair text-3xl sm:text-4xl font-semibold text-espresso">
          Descubre el Valor Exacto de tu{" "}
          <span className="font-vibes text-4xl sm:text-5xl text-rosegold font-normal">
            Diseño Soñado
          </span>
        </h2>
        <p className="text-sm sm:text-base text-espresso-soft mt-2">
          Sin tecnicismos confusos: sube una captura de Pinterest/Instagram o
          arma tu diseño paso a paso con nuestro simulador interactivo.
        </p>
      </div>

      {/* Selector de Camino A vs Camino B */}
      <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto mb-8 p-1.5 rounded-leaf bg-marble-rose/70 border border-gold/40">
        <button
          type="button"
          onClick={() => setActiveMode("camino_a")}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-leaf-sm text-xs sm:text-sm font-medium transition-all ${
            activeMode === "camino_a"
              ? "bg-rosegold-metallic text-espresso shadow-rosegold-cta font-semibold"
              : "text-espresso-soft hover:text-espresso"
          }`}
        >
          <Camera className="w-4 h-4 shrink-0" />
          <span>Camino A: Sube tu Foto (IA)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveMode("camino_b")}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-leaf-sm text-xs sm:text-sm font-medium transition-all ${
            activeMode === "camino_b"
              ? "bg-rosegold-metallic text-espresso shadow-rosegold-cta font-semibold"
              : "text-espresso-soft hover:text-espresso"
          }`}
        >
          <Sliders className="w-4 h-4 shrink-0" />
          <span>Camino B: Paso a Paso</span>
        </button>
      </div>

      {/* Grid Principal: Izquierda Configurador / Derecha Resumen & Motor Determinista */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Interactiva (7 columnas en desktop) */}
        <div className="lg:col-span-7 luxury-card rounded-leaf p-5 sm:p-8">
          <AnimatePresence mode="wait">
            {activeMode === "camino_a" ? (
              <motion.div
                key="camino_a"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="font-montserrat text-[11px] uppercase tracking-[0.2em] text-gold-dark font-semibold">
                      Visión por Computadora · Gemini 2.5 Flash
                    </span>
                    <h3 className="font-playfair text-xl sm:text-2xl text-espresso font-semibold mt-0.5">
                      Sube tu captura de referencia
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs bg-marble-rose text-espresso px-3 py-1 rounded-full border border-gold/30">
                    <Sparkles className="w-3.5 h-3.5 text-rosegold" />
                    JSON Estructurado
                  </span>
                </div>

                {/* Zona de subida o cámara móvil */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer group relative border-2 border-dashed border-gold/60 hover:border-rosegold rounded-leaf p-6 sm:p-8 text-center bg-marble/70 hover:bg-marble-rose/30 transition-all"
                >
                  <div className="w-14 h-14 rounded-full bg-rosegold-metallic mx-auto flex items-center justify-center shadow-rosegold-cta group-hover:scale-105 transition-transform">
                    <Camera className="w-6 h-6 text-espresso" />
                  </div>
                  <p className="font-playfair text-lg font-medium text-espresso mt-3">
                    Toca para subir una foto de Pinterest, Instagram o tu galería
                  </p>
                  <p className="text-xs text-espresso-muted mt-1">
                    Nuestra IA detecta automáticamente técnica sugerida, forma,
                    largo (#1 al #5) y conteo de uñas decoradas.
                  </p>
                </div>

                {/* Demos rápidos en 1 toque para probar sin subir archivo */}
                <div>
                  <p className="font-montserrat text-[11px] uppercase tracking-[0.18em] text-espresso-muted mb-2.5">
                    ¿No tienes foto a la mano? Prueba el escáner IA con un ejemplo:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        key: "glazed",
                        label: "Glazed Almond #2 + Floral",
                        sub: "Polygel + Glaseado + 2 Flores",
                        gradient:
                          "radial-gradient(circle at 30% 30%, #FFFDFC 0%, #F5E1DC 55%, #C88D7C 100%)",
                      },
                      {
                        key: "french_glam",
                        label: "Coffin #3 French & Oro",
                        sub: "Acrílico + 8 French + 2 Cristales",
                        gradient:
                          "radial-gradient(circle at 30% 30%, #FFFBF6 0%, #EFE0CE 55%, #C5A06D 100%)",
                      },
                      {
                        key: "coquette_3d",
                        label: "Coquette 3D & Baby Boomer",
                        sub: "Polygel #3 + Lazos 3D + Perlas",
                        gradient:
                          "radial-gradient(circle at 30% 30%, #FFF7F9 0%, #F4D6DC 55%, #B87B87 100%)",
                      },
                    ].map((demo) => (
                      <button
                        key={demo.key}
                        type="button"
                        onClick={() =>
                          handleAnalyzePhoto(
                            undefined,
                            "image/jpeg",
                            `${demo.key}.jpg`,
                            demo.key,
                            demo.gradient
                          )
                        }
                        className="text-left p-3 rounded-leaf-sm border border-gold/40 bg-white/80 hover:bg-marble-rose/50 transition-all flex items-center gap-3"
                      >
                        <div
                          className="w-10 h-10 rounded-full shrink-0 border border-gold/50 shadow-inner"
                          style={{ background: demo.gradient }}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-espresso truncate">
                            {demo.label}
                          </p>
                          <p className="text-[11px] text-espresso-muted truncate">
                            {demo.sub}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Estado de escaneo o Validación Didáctica con Etiquetas Flotantes */}
                {isAnalyzing && (
                  <div className="p-6 rounded-leaf bg-marble-rose/40 border border-gold/40 text-center space-y-3">
                    <RefreshCw className="w-7 h-7 text-rosegold animate-spin mx-auto" />
                    <p className="font-playfair text-base text-espresso">
                      Analizando estructura, curvatura y elementos de Nail Art...
                    </p>
                    <p className="text-xs text-espresso-muted">
                      Extrayendo esquema JSON estricto y calculando matriz del salón
                    </p>
                  </div>
                )}

                {!isAnalyzing && (aiResult || selection.detectedTags?.length) && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-leaf border border-gold bg-marble/90 p-4 sm:p-5 space-y-4"
                  >
                    {/* Cabecera de Validación Didáctica */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-rosegold-dark" />
                        <span className="font-montserrat text-xs uppercase tracking-[0.16em] font-semibold text-espresso">
                          Validación Didáctica IA
                        </span>
                      </div>
                      {aiResult && (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-marble-rose text-espresso-soft font-medium">
                          Confianza: {Math.round(aiResult.confianza * 100)}%
                        </span>
                      )}
                    </div>

                    {/* Vista de Imagen / Muestra con Etiquetas Flotantes */}
                    <div className="relative rounded-leaf-sm overflow-hidden border border-gold/40 min-h-[180px] flex flex-col justify-between p-4 bg-gradient-to-br from-marble-rose via-marble to-rosegold-light/40">
                      {previewImage && previewImage.startsWith("data:image") && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={previewImage}
                          alt="Inspiración subida por la clienta"
                          className="absolute inset-0 w-full h-full object-cover opacity-85"
                        />
                      )}
                      {previewImage &&
                        previewImage.startsWith("radial-gradient") && (
                          <div
                            className="absolute inset-0 opacity-90"
                            style={{ background: previewImage }}
                          />
                        )}

                      <div className="relative z-10 flex flex-wrap gap-2">
                        {(
                          aiResult?.etiquetasDetectadas ??
                          selection.detectedTags ??
                          []
                        ).map((tag, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-espresso/85 text-marble backdrop-blur-md shadow-sm"
                          >
                            <Sparkles className="w-3 h-3 text-gold-light" />
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="relative z-10 mt-10 p-3 rounded-xl bg-white/90 backdrop-blur-md border border-gold/40">
                        <p className="text-xs sm:text-sm font-medium text-espresso">
                          {aiResult?.resumenDidactico ?? selection.aiSummary}
                        </p>
                        {aiResult?.justificacionTecnica && (
                          <p className="text-[11px] text-espresso-soft mt-1">
                            💡 {aiResult.justificacionTecnica}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Botones Rápidos Didácticos ("Prefiero más cortas", etc.) */}
                    <div>
                      <p className="text-xs font-medium text-espresso-soft mb-2">
                        ¿Deseas ajustar algún detalle detectado con un toque?
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onChangeSelection({
                              ...selection,
                              lengthLevel: Math.max(
                                1,
                                selection.lengthLevel - 1
                              ) as LengthLevel,
                            })
                          }
                          className="text-xs px-3 py-1.5 rounded-full border border-gold/60 bg-white hover:bg-marble-rose transition"
                        >
                          ✂️ Prefiero más cortas (Largo #
                          {Math.max(1, selection.lengthLevel - 1)})
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeSelection({
                              ...selection,
                              lengthLevel: Math.min(
                                5,
                                selection.lengthLevel + 1
                              ) as LengthLevel,
                            })
                          }
                          className="text-xs px-3 py-1.5 rounded-full border border-gold/60 bg-white hover:bg-marble-rose transition"
                        >
                          ✨ Un poco más largas (Largo #
                          {Math.min(5, selection.lengthLevel + 1)})
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeSelection({
                              ...selection,
                              removalId:
                                selection.removalId === "ninguno"
                                  ? "sistema_previo"
                                  : "ninguno",
                            })
                          }
                          className={`text-xs px-3 py-1.5 rounded-full border transition ${
                            selection.removalId !== "ninguno"
                              ? "bg-espresso text-marble border-espresso"
                              : "border-gold/60 bg-white hover:bg-marble-rose"
                          }`}
                        >
                          🔄{" "}
                          {selection.removalId === "ninguno"
                            ? `Agregar retiro de sistema previo (+${matrix.currencySymbol} ${matrix.removals.sistema_previo.priceAdd})`
                            : "Quitar retiro previo"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveMode("camino_b");
                            setActiveStep(2);
                          }}
                          className="text-xs px-3 py-1.5 rounded-full border border-rosegold bg-marble-rose/70 text-espresso font-medium hover:bg-rosegold-light/60 transition"
                        >
                          🎨 Personalizar cada uña en el Constructor →
                        </button>
                      </div>
                    </div>

                    {/* Inspector opcional del JSON Estructurado de Gemini Vision */}
                    {aiResult && (
                      <div className="pt-2 border-t border-gold/25">
                        <button
                          type="button"
                          onClick={() => setShowRawJson(!showRawJson)}
                          className="inline-flex items-center gap-1.5 text-[11px] text-espresso-muted hover:text-espresso"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          {showRawJson
                            ? "Ocultar JSON estructurado de IA"
                            : `Ver salida JSON estructurada (${aiProvider})`}
                        </button>
                        {showRawJson && (
                          <pre className="mt-2 p-3 rounded-lg bg-espresso text-marble-warm text-[11px] overflow-x-auto leading-relaxed">
                            {JSON.stringify(aiResult, null, 2)}
                          </pre>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            ) : (
              /* CAMINO B: CONSTRUCTOR VISUAL PASO A PASO */
              <motion.div
                key="camino_b"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Barra de Pasos 1 - 2 - 3 */}
                <div className="grid grid-cols-3 gap-2 border-b border-gold/30 pb-4">
                  {[
                    { step: 1 as const, title: "Paso 1", sub: "Tu Base y Retiro" },
                    { step: 2 as const, title: "Paso 2", sub: "Forma y Largo" },
                    { step: 3 as const, title: "Paso 3", sub: "Toques de Arte" },
                  ].map((s) => (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setActiveStep(s.step)}
                      className={`text-left p-2.5 rounded-leaf-sm border transition-all ${
                        activeStep === s.step
                          ? "border-rosegold bg-marble-rose/70 shadow-sm"
                          : "border-transparent hover:bg-marble-warm"
                      }`}
                    >
                      <span className="font-montserrat text-[10px] uppercase tracking-[0.2em] text-rosegold-dark font-bold block">
                        {s.title}
                      </span>
                      <span className="font-playfair text-sm sm:text-base font-semibold text-espresso">
                        {s.sub}
                      </span>
                    </button>
                  ))}
                </div>

                {/* PASO 1: TU BASE Y ESTADO ACTUAL */}
                {activeStep === 1 && (
                  <div className="space-y-6">
                    <div>
                      <label className="font-montserrat text-xs uppercase tracking-[0.18em] text-espresso-soft font-semibold block mb-2.5">
                        1. ¿Cómo están tus uñas hoy? (Retiro previo)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {(Object.keys(matrix.removals) as RemovalId[]).map(
                          (remId) => {
                            const rem = matrix.removals[remId];
                            const selected = selection.removalId === remId;
                            return (
                              <button
                                key={remId}
                                type="button"
                                onClick={() =>
                                  onChangeSelection({
                                    ...selection,
                                    removalId: remId,
                                  })
                                }
                                className={`p-3.5 rounded-leaf-sm text-left border transition-all ${
                                  selected
                                    ? "border-espresso bg-marble-rose/80 shadow-sm"
                                    : "border-gold/40 bg-white/80 hover:border-rosegold"
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-semibold text-espresso">
                                    {rem.name}
                                  </span>
                                  <span className="text-xs font-semibold text-rosegold-dark">
                                    {rem.priceAdd === 0
                                      ? "Gratis"
                                      : `+S/ ${rem.priceAdd}`}
                                  </span>
                                </div>
                                <p className="text-[11px] text-espresso-muted mt-1">
                                  {rem.subtitle}
                                </p>
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="font-montserrat text-xs uppercase tracking-[0.18em] text-espresso-soft font-semibold block mb-2.5">
                        2. Elige el Sistema / Técnica Ideal
                      </label>
                      <div className="space-y-2.5">
                        {(Object.keys(matrix.techniques) as TechniqueId[]).map(
                          (techId) => {
                            const tech = matrix.techniques[techId];
                            const selected = selection.techniqueId === techId;
                            return (
                              <button
                                key={techId}
                                type="button"
                                onClick={() =>
                                  onChangeSelection({
                                    ...selection,
                                    techniqueId: techId,
                                    lengthLevel: tech.allowsExtension
                                      ? selection.lengthLevel
                                      : 1,
                                  })
                                }
                                className={`w-full p-4 rounded-leaf-sm text-left border transition-all flex items-start justify-between gap-4 ${
                                  selected
                                    ? "border-espresso bg-marble-rose/70 shadow-sm"
                                    : "border-gold/40 bg-white/85 hover:border-rosegold"
                                }`}
                              >
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-playfair text-base sm:text-lg font-semibold text-espresso">
                                      {tech.name}
                                    </span>
                                    {tech.allowsExtension && (
                                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-gold/20 text-espresso font-medium">
                                        Con Extensión
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-espresso-soft">
                                    {tech.description}
                                  </p>
                                  <p className="text-[11px] text-rosegold-dark font-medium">
                                    ✨ Ideal para: {tech.recommendedFor}
                                  </p>
                                </div>
                                <div className="text-right shrink-0">
                                  <span className="font-playfair text-lg font-bold text-espresso block">
                                    S/ {tech.basePrice}
                                  </span>
                                  <span className="text-[11px] text-espresso-muted">
                                    {tech.baseMinutes} min
                                  </span>
                                </div>
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveStep(2)}
                        className="btn-leaf-cta px-6 py-3 text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
                      >
                        <span>Siguiente: Forma y Largo</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* PASO 2: FORMA Y LARGO CON SLIDER INTERACTIVO */}
                {activeStep === 2 && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-marble-warm/80 p-4 rounded-leaf border border-gold/30">
                      {/* Mano Interactiva SVG */}
                      <div className="text-center">
                        <InteractiveNailHandSvg
                          shapeId={selection.shapeId}
                          lengthLevel={selection.lengthLevel}
                          extrasCount={selection.extrasCount}
                          allowsExtension={currentTechnique.allowsExtension}
                        />
                        <span className="text-[11px] text-espresso-muted block mt-1">
                          Vista previa dinámica en tiempo real
                        </span>
                      </div>

                      {/* Controles de Forma y Slider de Largo */}
                      <div className="space-y-5">
                        <div>
                          <label className="font-montserrat text-xs uppercase tracking-[0.16em] text-espresso-soft font-semibold block mb-2">
                            Geometría de la Punta
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {(Object.keys(matrix.shapes) as NailShapeId[]).map(
                              (sId) => {
                                const shape = matrix.shapes[sId];
                                const active = selection.shapeId === sId;
                                return (
                                  <button
                                    key={sId}
                                    type="button"
                                    onClick={() =>
                                      onChangeSelection({
                                        ...selection,
                                        shapeId: sId,
                                      })
                                    }
                                    className={`p-2.5 rounded-leaf-sm text-left border transition-all ${
                                      active
                                        ? "border-espresso bg-marble-rose font-semibold"
                                        : "border-gold/40 bg-white hover:border-rosegold"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between text-xs text-espresso">
                                      <span>{shape.name}</span>
                                      {shape.priceAdd > 0 &&
                                        currentTechnique.allowsExtension && (
                                          <span className="text-[11px] text-rosegold-dark">
                                            +S/{shape.priceAdd}
                                          </span>
                                        )}
                                    </div>
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </div>

                        {/* Control deslizante (Slider) de Largo */}
                        {currentTechnique.allowsExtension ? (
                          <div className="p-4 rounded-leaf-sm bg-white border border-gold/40 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="font-montserrat text-xs uppercase tracking-wider text-espresso font-semibold">
                                Nivel de Largo
                              </span>
                              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-marble-rose text-espresso">
                                {matrix.lengths[selection.lengthLevel].label}
                              </span>
                            </div>

                            <input
                              type="range"
                              min={1}
                              max={5}
                              step={1}
                              value={selection.lengthLevel}
                              onChange={(e) =>
                                onChangeSelection({
                                  ...selection,
                                  lengthLevel: Number(
                                    e.target.value
                                  ) as LengthLevel,
                                })
                              }
                              className="ak-slider"
                            />

                            <div className="flex justify-between text-[11px] text-espresso-muted font-medium">
                              <span>#1 Natural</span>
                              <span>#2 Medio</span>
                              <span>#3 Salón</span>
                              <span>#4 Glam</span>
                              <span>#5 XL</span>
                            </div>
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-leaf-sm bg-marble-rose/50 border border-gold/40 text-xs text-espresso-soft">
                            ℹ️ <strong>{currentTechnique.shortName}</strong> se
                            trabaja sobre el largo natural de tu uña (Largo #1).
                            Si deseas alargar, elige{" "}
                            <button
                              type="button"
                              onClick={() =>
                                onChangeSelection({
                                  ...selection,
                                  techniqueId: "polygel",
                                  lengthLevel: 2,
                                })
                              }
                              className="underline font-semibold text-espresso"
                            >
                              Polygel o Acrílico
                            </button>
                            .
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveStep(1)}
                        className="btn-leaf-outline px-5 py-2.5 text-xs font-semibold"
                      >
                        ← Paso Anterior
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveStep(3)}
                        className="btn-leaf-cta px-6 py-3 text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
                      >
                        <span>Siguiente: Toques de Arte</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* PASO 3: TOQUES DE ARTE (TARJETAS POR NIVEL + CONTADOR POR UÑA) */}
                {activeStep === 3 && (
                  <div className="space-y-5">
                    <div>
                      <label className="font-montserrat text-xs uppercase tracking-[0.16em] text-espresso-soft font-semibold block mb-2">
                        Atajos de Estilo (1 Toque)
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { id: "liso" as const, label: "Tono Liso Clásico" },
                          { id: "francesa" as const, label: "Set Francesa (10)" },
                          { id: "delicado" as const, label: "Glazed + 2 Flores" },
                          { id: "glam" as const, label: "Full Glam 3D & Perlas" },
                        ].map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => applyArtPreset(p.id)}
                            className="p-2.5 rounded-leaf-sm border border-gold/50 bg-white hover:bg-marble-rose text-xs font-medium text-espresso transition"
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label className="font-montserrat text-xs uppercase tracking-[0.16em] text-espresso-soft font-semibold block">
                        Personaliza por Número de Uñas (0 a 10 uñas)
                      </label>
                      {(Object.keys(matrix.extras) as NailArtExtraId[]).map(
                        (extraId) => {
                          const extra = matrix.extras[extraId];
                          const count = selection.extrasCount[extraId] ?? 0;
                          return (
                            <div
                              key={extraId}
                              className={`p-3.5 rounded-leaf-sm border transition-all flex items-center justify-between gap-3 ${
                                count > 0
                                  ? "border-espresso bg-marble-rose/60"
                                  : "border-gold/35 bg-white/85"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                                    {extra.name}
                                  </span>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold/20 text-espresso font-medium">
                                    S/ {extra.pricePerNail.toFixed(2)} / uña
                                  </span>
                                </div>
                                <p className="text-[11px] text-espresso-muted mt-0.5">
                                  {extra.description}
                                </p>
                              </div>

                              {/* Contador de uñas */}
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => updateExtraCount(extraId, -1)}
                                  disabled={count === 0}
                                  className="w-8 h-8 rounded-full border border-gold/60 bg-white flex items-center justify-center disabled:opacity-35 hover:bg-marble-rose"
                                  aria-label={`Disminuir uñas con ${extra.name}`}
                                >
                                  <Minus className="w-3.5 h-3.5 text-espresso" />
                                </button>
                                <span className="w-8 text-center font-playfair font-bold text-base text-espresso">
                                  {count}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateExtraCount(extraId, 1)}
                                  disabled={count === 10}
                                  className="w-8 h-8 rounded-full border border-gold/60 bg-white flex items-center justify-center disabled:opacity-35 hover:bg-marble-rose"
                                  aria-label={`Aumentar uñas con ${extra.name}`}
                                >
                                  <Plus className="w-3.5 h-3.5 text-espresso" />
                                </button>
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Columna Derecha: Motor Determinista de Precios y Tiempos (5 columnas en desktop) */}
        <div className="lg:col-span-5 luxury-card rounded-leaf p-6 sm:p-7 lg:sticky lg:top-24 space-y-5">
          <div className="flex items-center justify-between border-b border-gold/30 pb-4">
            <div>
              <span className="font-montserrat text-[10px] uppercase tracking-[0.22em] text-gold-dark font-bold inline-flex items-baseline gap-1.5">
                <span>Motor Determinista</span>
                <AkNailsWordmark size="xs" />
              </span>
              <h3 className="font-playfair text-2xl font-semibold text-espresso">
                Tu Cotización Exacta
              </h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-marble-rose flex items-center justify-center border border-gold/40">
              <Wand2 className="w-5 h-5 text-rosegold-dark" />
            </div>
          </div>

          {/* Vista previa compacta de la mano en la tarjeta de resumen */}
          <div className="bg-marble-warm/90 rounded-leaf-sm p-3 border border-gold/30">
            <InteractiveNailHandSvg
              shapeId={selection.shapeId}
              lengthLevel={selection.lengthLevel}
              extrasCount={selection.extrasCount}
              allowsExtension={currentTechnique.allowsExtension}
            />
          </div>

          {/* Desglose línea por línea */}
          <div className="space-y-2.5 text-xs sm:text-sm">
            {quote.lineItems.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 py-1.5 border-b border-gold/20 last:border-none"
              >
                <div>
                  <p className="font-medium text-espresso">{item.label}</p>
                  <p className="text-[11px] text-espresso-muted">
                    Tiempo dedicado: {item.minutes} min
                  </p>
                </div>
                <span className="font-semibold text-espresso shrink-0">
                  {matrix.currencySymbol} {item.price.toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Total de Cotización y Tiempo Estimado */}
          <div className="p-4 rounded-leaf-sm bg-gradient-to-br from-marble-rose/80 via-marble to-rosegold-light/35 border border-gold/50 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="font-montserrat text-xs uppercase tracking-[0.18em] text-espresso-soft font-semibold">
                Diseño Estimado
              </span>
              <span className="font-playfair text-3xl sm:text-4xl font-bold text-espresso">
                {matrix.currencySymbol} {quote.totalPrice.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-espresso-soft pt-1 border-t border-gold/30">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-rosegold-dark" />
                Tiempo en salón:
              </span>
              <span className="font-semibold text-espresso">
                {quote.formattedDuration} ({quote.totalMinutes} min)
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-espresso-soft pt-1 border-t border-gold/25">
              <span className="font-medium">
                Adelanto para reservar ({matrix.depositPercentage}%):
              </span>
              <span className="font-semibold text-rosegold-dark">
                {matrix.currencySymbol} {quote.depositAmount.toFixed(2)} (Yape / Plin)
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenBooking}
            className="w-full btn-leaf-cta py-4 px-6 font-montserrat text-xs sm:text-sm uppercase tracking-[0.16em] font-bold flex items-center justify-center gap-2.5"
          >
            <CalendarCheck className="w-5 h-5" />
            <span>Ver Horarios para {quote.formattedDuration}</span>
          </button>

          <p className="text-[11px] text-center text-espresso-muted flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-gold-dark shrink-0" />
            Precio garantizado sin sorpresas. Se bloquean exactamente{" "}
            {quote.totalMinutes} min en Google Calendar.
          </p>
        </div>
      </div>
    </section>
  );
}
