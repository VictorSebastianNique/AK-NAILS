import { NextRequest, NextResponse } from "next/server";
import { readDatabase } from "@/lib/server-db";

export interface TimeSlot {
  startTime: string; // "10:00"
  endTime: string; // "11:45"
  label: string; // "10:00 AM – 11:45 AM"
  period: "Mañana" | "Tarde" | "Noche";
  available: boolean;
  reason?: string;
}

interface BusyInterval {
  startMinutes: number;
  endMinutes: number;
  title: string;
}

function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function minutesToHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function format12Hour(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function getSimulatedBusyIntervalsForDate(dateStr: string): BusyInterval[] {
  const hash = dateStr
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const mod = hash % 3;
  if (mod === 0) {
    return [
      {
        startMinutes: parseTimeToMinutes("16:00"),
        endMinutes: parseTimeToMinutes("17:30"),
        title: "Cita Google Calendar · Baño de Gel",
      },
    ];
  }
  if (mod === 1) {
    return [
      {
        startMinutes: parseTimeToMinutes("09:30"),
        endMinutes: parseTimeToMinutes("11:00"),
        title: "Cita Google Calendar · Semipermanente",
      },
      {
        startMinutes: parseTimeToMinutes("15:00"),
        endMinutes: parseTimeToMinutes("16:45"),
        title: "Cita Google Calendar · Acrílico Esculpido",
      },
    ];
  }
  return [
    {
      startMinutes: parseTimeToMinutes("12:00"),
      endMinutes: parseTimeToMinutes("13:30"),
      title: "Cita Google Calendar · Soft Gel",
    },
  ];
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date =
    searchParams.get("date") || new Date().toISOString().split("T")[0];
  const durationMinutes = Math.max(
    30,
    Math.min(240, Number(searchParams.get("durationMinutes") || 105))
  );
  const extraBlockedJson = searchParams.get("blockedSlots");

  const db = readDatabase();
  const closeMinutes = parseTimeToMinutes("20:30");

  const lunchBreak: BusyInterval = {
    startMinutes: parseTimeToMinutes("13:30"),
    endMinutes: parseTimeToMinutes("14:30"),
    title: "Horario de Refrigerio & Esterilización",
  };

  // 1. Citas reales guardadas en la base de datos para esta fecha (que no estén canceladas)
  const realBookedIntervals: BusyInterval[] = db.bookings
    .filter((b) => b.date === date && b.status !== "cancelada")
    .map((b) => ({
      startMinutes: parseTimeToMinutes(b.startTime),
      endMinutes: parseTimeToMinutes(b.endTime),
      title: `Reservado: ${b.clientName} (${b.startTime}–${b.endTime})`,
    }));

  const busyIntervals: BusyInterval[] = [
    lunchBreak,
    ...getSimulatedBusyIntervalsForDate(date),
    ...realBookedIntervals,
  ];

  // 2. Horarios bloqueados desde el Panel Administrativo
  const mergedBlocked = new Set<string>(db.blockedSlots);
  if (extraBlockedJson) {
    try {
      const parsed: string[] = JSON.parse(extraBlockedJson);
      parsed.forEach((h) => mergedBlocked.add(h));
    } catch {
      // ignore
    }
  }

  mergedBlocked.forEach((hhmm) => {
    const s = parseTimeToMinutes(hhmm);
    busyIntervals.push({
      startMinutes: s,
      endMinutes: s + 60,
      title: "Bloqueado por Administración",
    });
  });

  const candidateStarts: string[] = [
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
    "17:30",
    "18:00",
    "18:30",
  ];

  const slots: TimeSlot[] = candidateStarts.map((startHHMM) => {
    const startMins = parseTimeToMinutes(startHHMM);
    const endMins = startMins + durationMinutes;
    const endHHMM = minutesToHHMM(endMins);

    const exceedsClosing = endMins > closeMinutes;
    const overlappingBusy = busyIntervals.find(
      (b) => startMins < b.endMinutes && endMins > b.startMinutes
    );

    const hour = Math.floor(startMins / 60);
    const period: "Mañana" | "Tarde" | "Noche" =
      hour < 12 ? "Mañana" : hour < 18 ? "Tarde" : "Noche";

    return {
      startTime: startHHMM,
      endTime: endHHMM,
      label: `${format12Hour(startHHMM)} – ${format12Hour(endHHMM)}`,
      period,
      available: !exceedsClosing && !overlappingBusy,
      reason: exceedsClosing
        ? "Excede la hora de cierre por la duración del diseño"
        : overlappingBusy?.title,
    };
  });

  return NextResponse.json({
    ok: true,
    date,
    durationMinutes,
    salonHours: "09:30 AM – 08:30 PM",
    slots,
    availableCount: slots.filter((s) => s.available).length,
  });
}
