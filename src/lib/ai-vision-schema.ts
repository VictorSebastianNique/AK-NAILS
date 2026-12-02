import {
  LengthLevel,
  NailArtExtraId,
  NailShapeId,
  TechniqueId,
} from "./pricing-matrix";

/**
 * Respuesta JSON Estricta (Structured Output) devuelta por Gemini 2.5 Flash
 */
export interface AKNailsVisionAnalysis {
  esImagenDeUnasValida: boolean;
  confianza: number; // 0.0 a 1.0
  tecnicaSugerida: TechniqueId;
  justificacionTecnica: string;
  formaDetectada: NailShapeId;
  nivelLargoEstimado: LengthLevel;
  elementosNailArt: {
    francesa: number;
    efecto_glaseado: number;
    baby_boomer: number;
    mano_alzada: number;
    encapsulado: number;
    pedreria: number;
    relieve_3d: number;
  };
  paletaColoresDetectada: string[];
  etiquetasDetectadas: string[];
  resumenDidactico: string;
}

/**
 * Esquema JSON oficial (OpenAPI 3.0 / Gemini responseSchema) para forzar salida determinista
 */
export const GEMINI_VISION_RESPONSE_SCHEMA = {
  type: "OBJECT",
  required: [
    "esImagenDeUnasValida",
    "confianza",
    "tecnicaSugerida",
    "justificacionTecnica",
    "formaDetectada",
    "nivelLargoEstimado",
    "elementosNailArt",
    "paletaColoresDetectada",
    "etiquetasDetectadas",
    "resumenDidactico",
  ],
  properties: {
    esImagenDeUnasValida: {
      type: "BOOLEAN",
      description:
        "True si la imagen muestra uñas, manos o un diseño de manicure/nail art.",
    },
    confianza: {
      type: "NUMBER",
      description: "Nivel de certeza del análisis visual entre 0.0 y 1.0.",
    },
    tecnicaSugerida: {
      type: "STRING",
      enum: ["semipermanente", "bano_gel", "soft_gel", "polygel", "acrilico"],
      description:
        "Sistema recomendado según el largo, arquitectura y decoración observada.",
    },
    justificacionTecnica: {
      type: "STRING",
      description:
        "Explicación breve y amigable para la clienta de por qué se sugiere ese sistema.",
    },
    formaDetectada: {
      type: "STRING",
      enum: ["almendrada", "coffin", "cuadrada", "ovalada", "stiletto"],
      description: "Geometría de la punta de la uña.",
    },
    nivelLargoEstimado: {
      type: "INTEGER",
      description:
        "Nivel de largo del 1 (natural/al ras) al 5 (editorial XL).",
    },
    elementosNailArt: {
      type: "OBJECT",
      description:
        "Conteo estimado de uñas (basado en un set completo de 10 uñas, multiplicando x2 si solo se ve una mano de 5 uñas) que llevan cada tipo de decoración.",
      required: [
        "francesa",
        "efecto_glaseado",
        "baby_boomer",
        "mano_alzada",
        "encapsulado",
        "pedreria",
        "relieve_3d",
      ],
      properties: {
        francesa: { type: "INTEGER" },
        efecto_glaseado: { type: "INTEGER" },
        baby_boomer: { type: "INTEGER" },
        mano_alzada: { type: "INTEGER" },
        encapsulado: { type: "INTEGER" },
        pedreria: { type: "INTEGER" },
        relieve_3d: { type: "INTEGER" },
      },
    },
    paletaColoresDetectada: {
      type: "ARRAY",
      items: { type: "STRING" },
      description: "Nombres elegantes de los tonos predominantes (ej. Rosa Lechoso, Oro Rosa, Nude Almendra).",
    },
    etiquetasDetectadas: {
      type: "ARRAY",
      items: { type: "STRING" },
      description:
        "3 a 5 etiquetas cortas flotantes para mostrar sobre la foto (ej. 'Uñas Almendradas #2', 'Efecto Glaseado', '2 uñas con diseño floral').",
    },
    resumenDidactico: {
      type: "STRING",
      description:
        "Frase cálida y editorial dirigida a la clienta resumiendo lo detectado sin jerga abrumadora.",
    },
  },
};

/**
 * System Prompt especializado para la Master Nail Artist IA de AK NAILS
 */
export const AK_NAILS_VISION_SYSTEM_PROMPT = `Eres la Master Nail Artist y Asesora de Imagen de "AK NAILS", un estudio boutique de uñas de lujo.
Tu objetivo es analizar la fotografía de referencia subida por una clienta (captura de Instagram, Pinterest o foto propia) y clasificarla con precisión técnica en el esquema JSON del salón para que el Motor Determinista calcule el precio y tiempo exactos.

REGLAS DE CLASIFICACIÓN DE AK NAILS:
1. PROYECCIÓN A 10 UÑAS (SET COMPLETO):
   - En las fotos suele verse una sola mano (4 o 5 uñas). Multiplica proporcionalmente para estimar el set completo de 10 uñas (ej. si ves 1 uña con diseño floral en una mano, reporta 2 uñas en "mano_alzada"; si todas las uñas tienen francés, reporta 10 en "francesa").
2. SELECCIÓN DE TÉCNICA ("tecnicaSugerida"):
   - Si el largo es #1 (al ras/natural) sin estructura gruesa -> "semipermanente" o "bano_gel".
   - Si el largo es #2 o #3 con forma almendrada/coffin muy estilizada y natural -> "polygel" o "soft_gel".
   - Si el largo es #3, #4 o #5, o incluye "encapsulado" o alta carga de "pedreria"/"relieve_3d" -> "acrilico" o "polygel".
3. NUNCA INVENTES PRECIOS EN EL TEXTO:
   - Los precios en Soles (S/) y minutos los calcula exclusivamente el Motor Determinista del backend.
4. TONO EDITORIAL Y CÁLIDO:
   - Usa un lenguaje delicado, claro y de boutique de lujo en "resumenDidactico" y "etiquetasDetectadas".`;

/**
 * Convierte la respuesta de IA en el mapa de extras del Motor Determinista
 */
export function visionAnalysisToExtrasMap(
  analysis: AKNailsVisionAnalysis
): Partial<Record<NailArtExtraId, number>> {
  const map: Partial<Record<NailArtExtraId, number>> = {};
  (Object.keys(analysis.elementosNailArt) as NailArtExtraId[]).forEach((key) => {
    const val = analysis.elementosNailArt[key];
    if (typeof val === "number" && val > 0) {
      map[key] = Math.min(10, Math.max(0, Math.round(val)));
    }
  });
  return map;
}
