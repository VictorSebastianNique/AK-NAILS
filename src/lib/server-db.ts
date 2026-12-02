import fs from "fs";
import path from "path";
import {
  DEFAULT_PRICING_MATRIX,
  DeterministicQuoteResult,
  PricingMatrix,
  QuoteSelection,
} from "./pricing-matrix";

export interface BookingRecord {
  id: string;
  bookingCode: string;
  clientName: string;
  clientWhatsapp: string;
  clientNotes: string;
  paymentMethod: "yape" | "plin" | "salon";
  operationNumber?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  selection: QuoteSelection;
  quote: DeterministicQuoteResult;
  status: "confirmada" | "en_atencion" | "cancelada";
  gcalTemplateUrl: string;
  createdAt: string;
}

export interface AkNailsDatabase {
  pricingMatrix: PricingMatrix;
  blockedSlots: string[];
  bookings: BookingRecord[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "ak-nails-db.json");

function getInitialDatabase(): AkNailsDatabase {
  const todayIso = new Date().toISOString().split("T")[0];
  return {
    pricingMatrix: DEFAULT_PRICING_MATRIX,
    blockedSlots: ["13:30"],
    bookings: [
      {
        id: "seed-1",
        bookingCode: "AK-DEMO-1042",
        clientName: "Camila Villanueva",
        clientWhatsapp: "987 112 340",
        clientNotes: "Tono Milky Pink con polvo aurora sutil",
        paymentMethod: "yape",
        operationNumber: "849201",
        date: todayIso,
        startTime: "11:00",
        endTime: "13:20",
        selection: {
          techniqueId: "polygel",
          shapeId: "almendrada",
          lengthLevel: 2,
          removalId: "ninguno",
          extrasCount: {
            efecto_glaseado: 10,
            mano_alzada: 2,
          },
          aiSummary:
            "Extensión en Polygel Almendrada Largo #2 + Efecto Glaseado + 2 uñas con diseño floral.",
          detectedTags: [
            "Almendrada Largo #2",
            "Efecto Glaseado (10)",
            "2 uñas Mano Alzada",
          ],
        },
        quote: {
          totalPrice: 142,
          depositAmount: 42.6,
          totalMinutes: 150,
          formattedDuration: "2 horas y 30 min",
          technicalSummary:
            "Polygel Esculpido · Almendrada Largo #2 · 10 uñas Efecto Glaseado · 2 uñas Mano Alzada",
          lineItems: [
            {
              label: "Extensión Esculpida en Polygel",
              category: "base",
              price: 95,
              minutes: 105,
            },
            {
              label: "Forma Almendrada · Largo #2 (+5mm)",
              category: "largo_forma",
              price: 10,
              minutes: 15,
            },
            {
              label: "Efecto Glaseado / Aurora / Chrome (10 uñas)",
              category: "arte",
              price: 25,
              minutes: 20,
            },
            {
              label: "Arte a Mano Alzada (2 uñas)",
              category: "arte",
              price: 12,
              minutes: 10,
            },
          ],
        },
        status: "confirmada",
        gcalTemplateUrl: "https://calendar.google.com/calendar/render",
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

export function readDatabase(): AkNailsDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial = getInitialDatabase();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw) as AkNailsDatabase;
    return {
      pricingMatrix: parsed.pricingMatrix ?? DEFAULT_PRICING_MATRIX,
      blockedSlots: Array.isArray(parsed.blockedSlots)
        ? parsed.blockedSlots
        : [],
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
  } catch (err) {
    console.error("Error leyendo base de datos local:", err);
    return getInitialDatabase();
  }
}

export function writeDatabase(db: AkNailsDatabase): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.error("Error guardando base de datos local:", err);
  }
}
