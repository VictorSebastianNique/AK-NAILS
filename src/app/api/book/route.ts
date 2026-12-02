import { NextRequest, NextResponse } from "next/server";
import {
  calculateDeterministicQuote,
  QuoteSelection,
} from "@/lib/pricing-matrix";
import { BookingRecord, readDatabase, writeDatabase } from "@/lib/server-db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      clientName,
      clientWhatsapp,
      clientNotes = "",
      paymentMethod = "yape",
      operationNumber = "",
      date,
      startTime,
      endTime,
      selection,
    } = body as {
      clientName: string;
      clientWhatsapp: string;
      clientNotes?: string;
      paymentMethod?: "yape" | "plin" | "salon";
      operationNumber?: string;
      date: string;
      startTime: string;
      endTime: string;
      selection: QuoteSelection;
    };

    if (!clientName || !clientWhatsapp || !date || !startTime || !selection) {
      return NextResponse.json(
        { ok: false, error: "Faltan datos obligatorios para agendar la cita." },
        { status: 400 }
      );
    }

    const db = readDatabase();

    // Calculamos con la matriz activa del salón guardada en la base de datos
    const verifiedQuote = calculateDeterministicQuote(
      selection,
      db.pricingMatrix
    );

    const bookingCode = `AK-${date.replace(/-/g, "").slice(2)}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const startISO = `${date}T${startTime}:00-05:00`;
    const endISO = `${date}T${endTime}:00-05:00`;

    const breakdownText = verifiedQuote.lineItems
      .map(
        (item) =>
          `• ${item.label}: S/ ${item.price.toFixed(2)} (${item.minutes} min)`
      )
      .join("\n");

    const eventDescription = [
      `✨ RESERVA CONFIRMADA - AK NAILS (${bookingCode}) ✨`,
      `----------------------------------------`,
      `👤 Clienta: ${clientName}`,
      `📱 WhatsApp: ${clientWhatsapp}`,
      `💳 Modalidad de Reserva: ${paymentMethod.toUpperCase()} (Adelanto sugerido: S/ ${verifiedQuote.depositAmount.toFixed(2)})${
        operationNumber ? ` · N° Op: ${operationNumber}` : ""
      }`,
      ``,
      `💅 DESGLOSE TÉCNICO DE LA COTIZACIÓN:`,
      `Resumen: ${verifiedQuote.technicalSummary}`,
      breakdownText,
      ``,
      `💰 MONTO TOTAL ESTIMADO: S/ ${verifiedQuote.totalPrice.toFixed(2)}`,
      `⏱️ DURACIÓN BLOQUEADA: ${verifiedQuote.formattedDuration} (${verifiedQuote.totalMinutes} min)`,
      selection.aiSummary ? `🤖 Diagnóstico IA: ${selection.aiSummary}` : "",
      clientNotes ? `📝 Notas de la clienta: ${clientNotes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const googleCalendarPayload = {
      bookingCode,
      summary: `💅 AK NAILS: ${clientName} (${verifiedQuote.technicalSummary.split(" · ")[0]})`,
      description: eventDescription,
      start: {
        dateTime: startISO,
        timeZone: "America/Lima",
      },
      end: {
        dateTime: endISO,
        timeZone: "America/Lima",
      },
      extendedProperties: {
        private: {
          bookingCode,
          clientWhatsapp,
          totalPricePEN: String(verifiedQuote.totalPrice),
          durationMinutes: String(verifiedQuote.totalMinutes),
        },
      },
    };

    const compactStart = `${date.replace(/-/g, "")}T${startTime.replace(":", "")}00`;
    const compactEnd = `${date.replace(/-/g, "")}T${endTime.replace(":", "")}00`;
    const gcalTemplateUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      `Cita en AK NAILS ✨ (${verifiedQuote.technicalSummary.split(" · ")[0]})`
    )}&dates=${compactStart}/${compactEnd}&details=${encodeURIComponent(
      eventDescription
    )}&location=${encodeURIComponent("AK NAILS Boutique Studio, Lima, Perú")}&ctz=America/Lima`;

    // Guardamos la cita en la base de datos persistente para bloquear el horario en freebusy
    const newRecord: BookingRecord = {
      id: `bk-${Date.now()}`,
      bookingCode,
      clientName,
      clientWhatsapp,
      clientNotes,
      paymentMethod,
      operationNumber,
      date,
      startTime,
      endTime,
      selection,
      quote: verifiedQuote,
      status: "confirmada",
      gcalTemplateUrl,
      createdAt: new Date().toISOString(),
    };

    db.bookings = [newRecord, ...db.bookings];
    writeDatabase(db);

    // Si hay un Webhook de n8n configurado, enviamos la orden en tiempo real
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL;
    let n8nSynced = false;
    if (n8nWebhookUrl) {
      try {
        const webhookRes = await fetch(n8nWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "ak_nails.booking.created",
            bookingCode,
            client: {
              name: clientName,
              whatsapp: clientWhatsapp,
              notes: clientNotes,
            },
            quote: verifiedQuote,
            selection,
            calendarEvent: googleCalendarPayload,
          }),
        });
        n8nSynced = webhookRes.ok;
      } catch (err) {
        console.warn("Webhook n8n no disponible:", err);
      }
    }

    return NextResponse.json({
      ok: true,
      bookingCode,
      n8nSynced,
      verifiedQuote,
      googleCalendarPayload,
      gcalTemplateUrl,
      bookingRecord: newRecord,
      allBookings: db.bookings,
      createdAt: newRecord.createdAt,
    });
  } catch (error) {
    console.error("Error en /api/book:", error);
    return NextResponse.json(
      { ok: false, error: "Error procesando la reserva." },
      { status: 500 }
    );
  }
}
