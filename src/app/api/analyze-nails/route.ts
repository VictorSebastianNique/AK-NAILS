import { NextRequest, NextResponse } from "next/server";
import {
  AK_NAILS_VISION_SYSTEM_PROMPT,
  AKNailsVisionAnalysis,
  GEMINI_VISION_RESPONSE_SCHEMA,
  visionAnalysisToExtrasMap,
} from "@/lib/ai-vision-schema";
import {
  calculateDeterministicQuote,
  QuoteSelection,
} from "@/lib/pricing-matrix";
import { readDatabase } from "@/lib/server-db";

const SMART_DEMO_PRESETS: Record<string, AKNailsVisionAnalysis> = {
  glazed: {
    esImagenDeUnasValida: true,
    confianza: 0.96,
    tecnicaSugerida: "polygel",
    justificacionTecnica:
      "Por la curvatura estilizada, punta almendrada de largo medio (#2) y acabado translúcido lechoso, Polygel ofrece la estructura más ligera y natural.",
    formaDetectada: "almendrada",
    nivelLargoEstimado: 2,
    elementosNailArt: {
      francesa: 0,
      efecto_glaseado: 10,
      baby_boomer: 0,
      mano_alzada: 2,
      encapsulado: 0,
      pedreria: 0,
      relieve_3d: 0,
    },
    paletaColoresDetectada: ["Blanco Lechoso", "Rosa Palo Perlado", "Destello Aurora"],
    etiquetasDetectadas: [
      "Uñas Almendradas Largo #2",
      "Efecto Glaseado (10 uñas)",
      "2 uñas con diseño floral",
      "Sistema sugerido: Polygel",
    ],
    resumenDidactico:
      "Detectamos: Uñas Almendradas Largo #2 + Efecto Glaseado + 2 uñas con diseño floral a mano alzada.",
  },
  french_glam: {
    esImagenDeUnasValida: true,
    confianza: 0.94,
    tecnicaSugerida: "acrilico",
    justificacionTecnica:
      "El largo #3 con punta Coffin definida y aplicaciones de pedrería requiere la arquitectura firme del Acrílico Esculpido.",
    formaDetectada: "coffin",
    nivelLargoEstimado: 3,
    elementosNailArt: {
      francesa: 8,
      efecto_glaseado: 0,
      baby_boomer: 2,
      mano_alzada: 0,
      encapsulado: 2,
      pedreria: 2,
      relieve_3d: 0,
    },
    paletaColoresDetectada: ["Nude Rosado", "Blanco Puro", "Oro Champagne"],
    etiquetasDetectadas: [
      "Forma Coffin Largo #3",
      "8 uñas Micro French",
      "2 uñas Encapsulado Oro",
      "2 uñas con Cristales",
    ],
    resumenDidactico:
      "Detectamos: Uñas Coffin Largo #3 en Acrílico + 8 uñas Francesas + 2 uñas con encapsulado y pedrería.",
  },
  coquette_3d: {
    esImagenDeUnasValida: true,
    confianza: 0.95,
    tecnicaSugerida: "polygel",
    justificacionTecnica:
      "Estructura Almendrada #3 ideal para soportar difuminado Baby Boomer y detalles en relieve 3D.",
    formaDetectada: "almendrada",
    nivelLargoEstimado: 3,
    elementosNailArt: {
      francesa: 0,
      efecto_glaseado: 4,
      baby_boomer: 10,
      mano_alzada: 0,
      encapsulado: 0,
      pedreria: 4,
      relieve_3d: 2,
    },
    paletaColoresDetectada: ["Rosa Ballet", "Blanco Nube", "Perla"],
    etiquetasDetectadas: [
      "Uñas Almendradas Largo #3",
      "Difuminado Baby Boomer",
      "2 uñas con Relieve 3D",
      "4 uñas con Perlas",
    ],
    resumenDidactico:
      "Detectamos: Uñas Almendradas Largo #3 + Baby Boomer + 2 uñas en Relieve 3D Coquette y perlas.",
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      imageBase64,
      mimeType = "image/jpeg",
      fileName = "",
      presetKey = "",
    } = body as {
      imageBase64?: string;
      mimeType?: string;
      fileName?: string;
      presetKey?: string;
    };

    const apiKey = process.env.GEMINI_API_KEY;
    let analysis: AKNailsVisionAnalysis | null = null;
    let provider: "gemini-2.5-flash" | "ak-nails-vision-simulator" =
      "ak-nails-vision-simulator";

    // 1. Si hay GEMINI_API_KEY y se envió imagen en base64, llamamos a Gemini 2.5 Flash con Structured Outputs
    if (apiKey && imageBase64) {
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

      const geminiResponse = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: AK_NAILS_VISION_SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: "Analiza esta foto de inspiración de uñas y devuelve el JSON estructurado según el esquema de AK NAILS.",
                },
                {
                  inlineData: {
                    mimeType,
                    data: cleanBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.15,
            responseMimeType: "application/json",
            responseSchema: GEMINI_VISION_RESPONSE_SCHEMA,
          },
        }),
      });

      if (geminiResponse.ok) {
        const data = await geminiResponse.json();
        const rawText =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
        if (rawText) {
          analysis = JSON.parse(rawText) as AKNailsVisionAnalysis;
          provider = "gemini-2.5-flash";
        }
      }
    }

    // 2. Fallback inteligente (cuando aún no se configura GEMINI_API_KEY o se usa un preset de demostración)
    if (!analysis) {
      const hint = `${presetKey} ${fileName}`.toLowerCase();
      if (hint.includes("coffin") || hint.includes("french") || hint.includes("francesa")) {
        analysis = SMART_DEMO_PRESETS.french_glam;
      } else if (hint.includes("3d") || hint.includes("coquette") || hint.includes("perla")) {
        analysis = SMART_DEMO_PRESETS.coquette_3d;
      } else {
        analysis = SMART_DEMO_PRESETS.glazed;
      }
    }

    // 3. Convertimos la clasificación de IA en una selección válida para el Motor Determinista
    const suggestedSelection: QuoteSelection = {
      techniqueId: analysis.tecnicaSugerida,
      shapeId: analysis.formaDetectada,
      lengthLevel: analysis.nivelLargoEstimado,
      removalId: "ninguno",
      extrasCount: visionAnalysisToExtrasMap(analysis),
      aiSummary: analysis.resumenDidactico,
      detectedTags: analysis.etiquetasDetectadas,
    };

    const db = readDatabase();
    const deterministicQuote = calculateDeterministicQuote(
      suggestedSelection,
      db.pricingMatrix
    );

    return NextResponse.json({
      ok: true,
      provider,
      analysis,
      suggestedSelection,
      deterministicQuote,
    });
  } catch (error) {
    console.error("Error en /api/analyze-nails:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "No se pudo analizar la imagen en este momento.",
      },
      { status: 500 }
    );
  }
}
