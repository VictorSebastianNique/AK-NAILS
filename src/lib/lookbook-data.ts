import { QuoteSelection } from "./pricing-matrix";

export interface LookbookItem {
  id: string;
  title: string;
  subtitle: string;
  category: "Glazed & Clean Girl" | "Bridal & Clásico" | "Coquette & 3D" | "Full Glam";
  badge: string;
  gradientPreview: string;
  accentColor: string;
  nailColors: string[];
  presetSelection: QuoteSelection;
}

export const LOOKBOOK_ITEMS: LookbookItem[] = [
  {
    id: "glazed-almond-pearl",
    title: "Glazed Almond Rose",
    subtitle: "El favorito viral: base rosa lechoso con velo perlado aurora y 2 detalles florales.",
    category: "Glazed & Clean Girl",
    badge: "Más Pedido",
    gradientPreview:
      "radial-gradient(circle at 30% 25%, #FFFDFC 0%, #F7E5E0 48%, #DFB9AE 100%)",
    accentColor: "#C88D7C",
    nailColors: ["#F9ECE8", "#F3E3DF", "#E8C3B8", "#FFF9F6"],
    presetSelection: {
      techniqueId: "polygel",
      shapeId: "almendrada",
      lengthLevel: 2,
      removalId: "ninguno",
      extrasCount: {
        efecto_glaseado: 10,
        mano_alzada: 2,
      },
      aiSummary:
        "Detectamos: Extensión en Polygel Almendrada Largo #2 + Efecto Glaseado en 10 uñas + 2 uñas con micro diseño floral.",
      detectedTags: [
        "Uñas Almendradas Largo #2",
        "Efecto Glaseado (10 uñas)",
        "2 uñas con diseño floral",
        "Tono Milky Rose",
      ],
    },
  },
  {
    id: "micro-french-gold-leaf",
    title: "French Champagne & Gold Leaf",
    subtitle: "Sonrisa francesa con línea dorada metálica y encapsulado sutil de hoja de oro.",
    category: "Bridal & Clásico",
    badge: "Edición Novias",
    gradientPreview:
      "radial-gradient(circle at 30% 25%, #FFFBF7 0%, #F2E2D2 50%, #C5A06D 100%)",
    accentColor: "#C5A06D",
    nailColors: ["#FCF5EE", "#E8D1B5", "#C5A06D", "#F3E3DF"],
    presetSelection: {
      techniqueId: "soft_gel",
      shapeId: "almendrada",
      lengthLevel: 2,
      removalId: "ninguno",
      extrasCount: {
        francesa: 8,
        encapsulado: 2,
      },
      aiSummary:
        "Detectamos: Sistema Soft Gel Almendrada Largo #2 + 8 uñas Micro French + 2 uñas con Hoja de Oro encapsulada.",
      detectedTags: [
        "Soft Gel Almendrada #2",
        "8 uñas Micro French",
        "2 uñas Encapsulado Oro",
        "Acabado Bridal",
      ],
    },
  },
  {
    id: "coquette-3d-chrome",
    title: "Coquette Ballet & Relieve 3D",
    subtitle: "Difuminado Baby Boomer en Coffin estilizado con lazos 3D y micro perlas.",
    category: "Coquette & 3D",
    badge: "Tendencia TikTok",
    gradientPreview:
      "radial-gradient(circle at 30% 25%, #FFF7F8 0%, #F4D8DC 55%, #C9939B 100%)",
    accentColor: "#C88D7C",
    nailColors: ["#FCEEF0", "#F3D5D9", "#E8C3B8", "#FFFFFF"],
    presetSelection: {
      techniqueId: "acrilico",
      shapeId: "coffin",
      lengthLevel: 3,
      removalId: "ninguno",
      extrasCount: {
        baby_boomer: 10,
        relieve_3d: 2,
        pedreria: 4,
      },
      aiSummary:
        "Detectamos: Acrílico Esculpido Coffin Largo #3 + Baby Boomer completo + 2 uñas con relieve 3D Coquette + 4 uñas con perlas.",
      detectedTags: [
        "Acrílico Coffin Largo #3",
        "Baby Boomer (10 uñas)",
        "2 uñas Relieve 3D",
        "4 uñas con Perlas",
      ],
    },
  },
  {
    id: "clean-kapping-espresso",
    title: "Clean Girl Nude & Micro Art",
    subtitle: "Refuerzo en Baño de Gel sobre tu uña natural con destellos minimalistas en oro.",
    category: "Glazed & Clean Girl",
    badge: "Natural & Fuerte",
    gradientPreview:
      "radial-gradient(circle at 30% 25%, #FCF9F7 0%, #EEDBD5 55%, #B88B7D 100%)",
    accentColor: "#846C66",
    nailColors: ["#F6E6E0", "#E5C8BE", "#C5A06D", "#2B1B18"],
    presetSelection: {
      techniqueId: "bano_gel",
      shapeId: "ovalada",
      lengthLevel: 1,
      removalId: "ninguno",
      extrasCount: {
        mano_alzada: 2,
      },
      aiSummary:
        "Detectamos: Baño de Gel (Kapping) sobre largo natural #1 + 2 uñas con trazos minimalistas dorados a mano alzada.",
      detectedTags: [
        "Baño de Gel (Kapping)",
        "Largo Natural #1",
        "2 uñas Arte Minimalista",
        "Cuidado Estructural",
      ],
    },
  },
];
