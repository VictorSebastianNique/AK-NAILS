export type TechniqueId =
  | "semipermanente"
  | "bano_gel"
  | "soft_gel"
  | "polygel"
  | "acrilico";

export type NailShapeId =
  | "almendrada"
  | "coffin"
  | "cuadrada"
  | "ovalada"
  | "stiletto";

export type LengthLevel = 1 | 2 | 3 | 4 | 5;

export type NailArtExtraId =
  | "francesa"
  | "baby_boomer"
  | "efecto_glaseado"
  | "mano_alzada"
  | "encapsulado"
  | "pedreria"
  | "relieve_3d";

export type RemovalId =
  | "ninguno"
  | "semipermanente_previo"
  | "sistema_previo";

export interface TechniqueOption {
  id: TechniqueId;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  basePrice: number; // Soles (S/)
  baseMinutes: number; // Minutos
  allowsExtension: boolean;
  recommendedFor: string;
}

export interface ShapeOption {
  id: NailShapeId;
  name: string;
  description: string;
  priceAdd: number;
  minutesAdd: number;
  svgPath: string; // Curva superior de la uña para el visualizador interactivo
}

export interface LengthOption {
  level: LengthLevel;
  label: string;
  shortLabel: string;
  mmApprox: string;
  priceAdd: number;
  minutesAdd: number;
}

export interface NailArtExtraOption {
  id: NailArtExtraId;
  name: string;
  description: string;
  pricePerNail: number; // Precio unitario por uña (S/)
  minutesPerNail: number; // Tiempo adicional por uña (min)
  badge: string;
  tier: "basico" | "intermedio" | "full_glam";
}

export interface RemovalOption {
  id: RemovalId;
  name: string;
  subtitle: string;
  priceAdd: number;
  minutesAdd: number;
}

export interface PricingMatrix {
  currencySymbol: string;
  depositPercentage: number; // Porcentaje de adelanto vía Yape/Plin para confirmar (por defecto 50%)
  techniques: Record<TechniqueId, TechniqueOption>;
  shapes: Record<NailShapeId, ShapeOption>;
  lengths: Record<LengthLevel, LengthOption>;
  extras: Record<NailArtExtraId, NailArtExtraOption>;
  removals: Record<RemovalId, RemovalOption>;
}

export interface QuoteSelection {
  techniqueId: TechniqueId;
  shapeId: NailShapeId;
  lengthLevel: LengthLevel;
  removalId: RemovalId;
  extrasCount: Partial<Record<NailArtExtraId, number>>; // N° de uñas (0 - 10) por cada extra
  inspirationImageUrl?: string;
  aiSummary?: string;
  detectedTags?: string[];
}

export interface QuoteLineItem {
  label: string;
  category: "base" | "largo_forma" | "arte" | "retiro";
  price: number;
  minutes: number;
}

export interface DeterministicQuoteResult {
  totalPrice: number;
  depositAmount: number;
  totalMinutes: number;
  formattedDuration: string;
  technicalSummary: string;
  lineItems: QuoteLineItem[];
}

export const DEFAULT_PRICING_MATRIX: PricingMatrix = {
  currencySymbol: "S/",
  depositPercentage: 50,
  techniques: {
    semipermanente: {
      id: "semipermanente",
      name: "Manicure Rusa + Esmaltado Semipermanente",
      shortName: "Semipermanente",
      subtitle: "Sobre el largo de tu uña natural",
      description:
        "Limpieza profunda de cutícula en seco, nivelación ligera y color de larga duración (21 días de brillo espejo).",
      basePrice: 45,
      baseMinutes: 60,
      allowsExtension: false,
      recommendedFor: "Uñas naturales cortas o medias que buscan acabado impecable",
    },
    bano_gel: {
      id: "bano_gel",
      name: "Baño de Gel / Builder Gel (Kapping)",
      shortName: "Baño de Gel",
      subtitle: "Refuerzo estructural sobre uña natural",
      description:
        "Capa protectora de gel constructor que aporta dureza y evita quiebres sobre el largo de tu propia uña.",
      basePrice: 65,
      baseMinutes: 75,
      allowsExtension: false,
      recommendedFor: "Uñas quebradizas o clientas que quieren dejar crecer su uña",
    },
    soft_gel: {
      id: "soft_gel",
      name: "Sistema Soft Gel (Gel X)",
      shortName: "Soft Gel",
      subtitle: "Extensión ultraligera de aspecto natural",
      description:
        "Tips compuestos 100% de gel orgánico adheridos con base niveladora. Acabado delgado, flexible y sin olor.",
      basePrice: 80,
      baseMinutes: 90,
      allowsExtension: true,
      recommendedFor: "Extensiones rápidas, ligeras y simétricas hasta largo #3",
    },
    polygel: {
      id: "polygel",
      name: "Extensión Esculpida en Polygel",
      shortName: "Polygel Esculpido",
      subtitle: "Lo mejor del acrílico y el gel sin monómero",
      description:
        "Estructura híbrida esculpida a medida: resistente como el acrílico pero ligera y flexible como el gel.",
      basePrice: 90,
      baseMinutes: 105,
      allowsExtension: true,
      recommendedFor: "Almendradas y Coffin elegantes con alta durabilidad",
    },
    acrilico: {
      id: "acrilico",
      name: "Sistema en Acrílico Esculpido",
      shortName: "Acrílico Esculpido",
      subtitle: "Máxima resistencia y arquitectura de salón",
      description:
        "Esculpido profesional de alta precisión, ideal para largos superiores, encapsulados o diseños estructurales.",
      basePrice: 85,
      baseMinutes: 115,
      allowsExtension: true,
      recommendedFor: "Largos #3 a #5, encapsulados y máxima resistencia diaria",
    },
  },
  shapes: {
    almendrada: {
      id: "almendrada",
      name: "Almendrada",
      description: "Estiliza los dedos con una punta suave y orgánica.",
      priceAdd: 0,
      minutesAdd: 5,
      svgPath: "M22,90 C22,42 35,8 50,6 C65,8 78,42 78,90 Z",
    },
    coffin: {
      id: "coffin",
      name: "Coffin / Ballerina",
      description: "Laterales estilizados en diagonal con punta recta moderna.",
      priceAdd: 5,
      minutesAdd: 5,
      svgPath: "M22,90 L33,10 L67,10 L78,90 Z",
    },
    cuadrada: {
      id: "cuadrada",
      name: "Cuadrada / Squoval",
      description: "Líneas rectas paralelas con bordes ligeramente suavizados.",
      priceAdd: 0,
      minutesAdd: 0,
      svgPath: "M22,90 L24,12 Q50,9 76,12 L78,90 Z",
    },
    ovalada: {
      id: "ovalada",
      name: "Natural / Ovalada",
      description: "Curvatura clásica y cómoda que sigue la forma natural.",
      priceAdd: 0,
      minutesAdd: 0,
      svgPath: "M22,90 C22,38 30,12 50,12 C70,12 78,38 78,90 Z",
    },
    stiletto: {
      id: "stiletto",
      name: "Stiletto Editorial",
      description: "Punta dramática y definida de alta costura.",
      priceAdd: 10,
      minutesAdd: 10,
      svgPath: "M22,90 C26,48 42,16 50,4 C58,16 74,48 78,90 Z",
    },
  },
  lengths: {
    1: {
      level: 1,
      label: "Largo #1 · Natural / Corto",
      shortLabel: "Largo #1",
      mmApprox: "Al ras / +2mm",
      priceAdd: 0,
      minutesAdd: 0,
    },
    2: {
      level: 2,
      label: "Largo #2 · Medio Sutil (El favorito)",
      shortLabel: "Largo #2",
      mmApprox: "+5mm",
      priceAdd: 10,
      minutesAdd: 10,
    },
    3: {
      level: 3,
      label: "Largo #3 · Salón Estilizado",
      shortLabel: "Largo #3",
      mmApprox: "+9mm",
      priceAdd: 20,
      minutesAdd: 15,
    },
    4: {
      level: 4,
      label: "Largo #4 · Glam Largo",
      shortLabel: "Largo #4",
      mmApprox: "+13mm",
      priceAdd: 35,
      minutesAdd: 25,
    },
    5: {
      level: 5,
      label: "Largo #5 · Editorial XL",
      shortLabel: "Largo #5",
      mmApprox: "+18mm",
      priceAdd: 50,
      minutesAdd: 35,
    },
  },
  extras: {
    francesa: {
      id: "francesa",
      name: "Francesa / Micro French",
      description: "Sonrisa clásica, doble línea o francesa invertida.",
      pricePerNail: 3.5,
      minutesPerNail: 3,
      badge: "Clásico",
      tier: "basico",
    },
    efecto_glaseado: {
      id: "efecto_glaseado",
      name: "Efecto Glaseado / Aurora / Chrome",
      description: "Polvo perlado tipo Hailey Bieber, espejo oro rosa o aurora.",
      pricePerNail: 2.5,
      minutesPerNail: 2,
      badge: "Tendencia",
      tier: "basico",
    },
    baby_boomer: {
      id: "baby_boomer",
      name: "Difuminado Baby Boomer / Aura",
      description: "Degradado suave entre nude/rosa o efecto aura central.",
      pricePerNail: 4.0,
      minutesPerNail: 3,
      badge: "Delicado",
      tier: "intermedio",
    },
    mano_alzada: {
      id: "mano_alzada",
      name: "Arte a Mano Alzada (Floral / Líneas / Swirls)",
      description: "Trazos artísticos finos, micro flores, corazones o líneas doradas.",
      pricePerNail: 6.0,
      minutesPerNail: 5,
      badge: "Artístico",
      tier: "intermedio",
    },
    encapsulado: {
      id: "encapsulado",
      name: "Encapsulado (Hoja de Oro / Glitter / Flores)",
      description: "Elementos decorativos sellados en transparencia cristalina.",
      pricePerNail: 7.0,
      minutesPerNail: 5,
      badge: "Luxury",
      tier: "full_glam",
    },
    pedreria: {
      id: "pedreria",
      name: "Pedrería / Cristales & Balines",
      description: "Aplicaciones de cristales facetados, perlas o caviar dorado.",
      pricePerNail: 5.0,
      minutesPerNail: 4,
      badge: "Brillo",
      tier: "full_glam",
    },
    relieve_3d: {
      id: "relieve_3d",
      name: "Relieve 3D / Gel Sólido / Coquette",
      description: "Lazos, gotas de agua, conchas marinas o flores en alto relieve.",
      pricePerNail: 8.0,
      minutesPerNail: 7,
      badge: "Editorial 3D",
      tier: "full_glam",
    },
  },
  removals: {
    ninguno: {
      id: "ninguno",
      name: "Mis uñas están al natural",
      subtitle: "Lista para empezar directamente",
      priceAdd: 0,
      minutesAdd: 0,
    },
    semipermanente_previo: {
      id: "semipermanente_previo",
      name: "Retiro de Semipermanente",
      subtitle: "Remoción cuidadosa sin dañar tu lámina natural",
      priceAdd: 15,
      minutesAdd: 15,
    },
    sistema_previo: {
      id: "sistema_previo",
      name: "Retiro de Acrílico / Polygel / Gel",
      subtitle: "Desbaste seguro con extractor de polvo + hidratación",
      priceAdd: 25,
      minutesAdd: 25,
    },
  },
};

export function formatMinutesToHuman(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return hrs === 1 ? "1 hora" : `${hrs} horas`;
  return `${hrs} ${hrs === 1 ? "hora" : "horas"} y ${mins} min`;
}

/**
 * Motor Determinista de Precios y Tiempos AK NAILS
 * Cotización Total = Precio Base Técnica + Suplemento Largo/Forma + Sum(Extras Nail Art * N° Uñas) + Retiro
 * Tiempo Estimado (min) = Tiempo Base + Tiempo Extras
 */
export function calculateDeterministicQuote(
  selection: QuoteSelection,
  matrix: PricingMatrix = DEFAULT_PRICING_MATRIX
): DeterministicQuoteResult {
  const lineItems: QuoteLineItem[] = [];

  const technique =
    matrix.techniques[selection.techniqueId] ??
    matrix.techniques.polygel;
  const shape =
    matrix.shapes[selection.shapeId] ?? matrix.shapes.almendrada;

  // Si la técnica no lleva extensión (ej. Semipermanente o Baño de Gel), el largo efectivo es #1
  const effectiveLengthLevel: LengthLevel = technique.allowsExtension
    ? selection.lengthLevel
    : 1;
  const lengthObj =
    matrix.lengths[effectiveLengthLevel] ?? matrix.lengths[1];
  const removal =
    matrix.removals[selection.removalId] ?? matrix.removals.ninguno;

  // 1. Precio y Tiempo Base Técnica
  lineItems.push({
    label: technique.name,
    category: "base",
    price: technique.basePrice,
    minutes: technique.baseMinutes,
  });

  // 2. Suplemento de Forma y Largo
  if (technique.allowsExtension) {
    const shapeAndLengthPrice = shape.priceAdd + lengthObj.priceAdd;
    const shapeAndLengthMins = shape.minutesAdd + lengthObj.minutesAdd;
    lineItems.push({
      label: `Forma ${shape.name} · ${lengthObj.shortLabel} (${lengthObj.mmApprox})`,
      category: "largo_forma",
      price: shapeAndLengthPrice,
      minutes: shapeAndLengthMins,
    });
  } else {
    lineItems.push({
      label: `Acabado ${shape.name} sobre largo natural`,
      category: "largo_forma",
      price: 0,
      minutes: 0,
    });
  }

  // 3. Sumatoria de Extras Nail Art x N° de Uñas
  const extraSummaries: string[] = [];
  (Object.keys(selection.extrasCount) as NailArtExtraId[]).forEach((extraId) => {
    const rawCount = selection.extrasCount[extraId] ?? 0;
    const count = Math.max(0, Math.min(10, Math.round(rawCount)));
    if (count > 0 && matrix.extras[extraId]) {
      const extraInfo = matrix.extras[extraId];
      const itemPrice = Number((extraInfo.pricePerNail * count).toFixed(2));
      const itemMinutes = extraInfo.minutesPerNail * count;
      lineItems.push({
        label: `${extraInfo.name} (${count} ${count === 1 ? "uña" : "uñas"})`,
        category: "arte",
        price: itemPrice,
        minutes: itemMinutes,
      });
      extraSummaries.push(
        `${count} ${count === 1 ? "uña" : "uñas"} ${extraInfo.name}`
      );
    }
  });

  // 4. Retiro Opcional
  if (removal.id !== "ninguno") {
    lineItems.push({
      label: removal.name,
      category: "retiro",
      price: removal.priceAdd,
      minutes: removal.minutesAdd,
    });
  }

  const totalPrice = Number(
    lineItems.reduce((acc, item) => acc + item.price, 0).toFixed(2)
  );
  const totalMinutes = lineItems.reduce((acc, item) => acc + item.minutes, 0);
  const depositAmount = Number(
    ((totalPrice * matrix.depositPercentage) / 100).toFixed(2)
  );

  const summaryParts = [
    technique.shortName,
    technique.allowsExtension
      ? `${shape.name} ${lengthObj.shortLabel}`
      : `Forma ${shape.name} Natural`,
    ...extraSummaries,
    removal.id !== "ninguno" ? `+ ${removal.name}` : "",
  ].filter(Boolean);

  return {
    totalPrice,
    depositAmount,
    totalMinutes,
    formattedDuration: formatMinutesToHuman(totalMinutes),
    technicalSummary: summaryParts.join(" · "),
    lineItems,
  };
}
