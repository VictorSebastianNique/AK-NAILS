import { NextRequest, NextResponse } from "next/server";
import { readDatabase, writeDatabase } from "@/lib/server-db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDatabase();
  return NextResponse.json({
    ok: true,
    bookings: db.bookings,
  });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, status } = body as {
      bookingId: string;
      status: "confirmada" | "en_atencion" | "cancelada";
    };

    const db = readDatabase();
    db.bookings = db.bookings.map((b) =>
      b.id === bookingId ? { ...b, status } : b
    );
    writeDatabase(db);

    return NextResponse.json({
      ok: true,
      bookings: db.bookings,
    });
  } catch (err) {
    console.error("Error actualizando cita:", err);
    return NextResponse.json(
      { ok: false, error: "No se pudo actualizar el estado de la cita." },
      { status: 500 }
    );
  }
}
