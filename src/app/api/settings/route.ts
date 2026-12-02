import { NextRequest, NextResponse } from "next/server";
import { readDatabase, writeDatabase } from "@/lib/server-db";
import { PricingMatrix } from "@/lib/pricing-matrix";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDatabase();
  return NextResponse.json({
    ok: true,
    pricingMatrix: db.pricingMatrix,
    blockedSlots: db.blockedSlots,
    bookings: db.bookings,
  });
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const db = readDatabase();

    if (body.pricingMatrix) {
      db.pricingMatrix = body.pricingMatrix as PricingMatrix;
    }
    if (Array.isArray(body.blockedSlots)) {
      db.blockedSlots = body.blockedSlots as string[];
    }

    writeDatabase(db);

    return NextResponse.json({
      ok: true,
      pricingMatrix: db.pricingMatrix,
      blockedSlots: db.blockedSlots,
    });
  } catch (err) {
    console.error("Error actualizando configuración:", err);
    return NextResponse.json(
      { ok: false, error: "No se pudo guardar la configuración." },
      { status: 500 }
    );
  }
}
