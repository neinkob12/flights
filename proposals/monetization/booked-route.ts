// POST /api/watches/[id]/booked  { t, depart, return?, reminders? }
// Marks a trip as booked: pauses price alerts for the watch and stores the
// dates so runReminders() can send the checklist and the claim prompt.
// Copy to app/api/watches/[id]/booked/route.ts.
// POST only, so link scanners in mail clients cannot trigger it.
import { NextResponse } from "next/server";
import { db, T } from "@/lib/db";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as { t?: string; depart?: string; return?: string | null; reminders?: boolean };
  if (!body.t || !body.depart || !DATE.test(body.depart) || (body.return && !DATE.test(body.return))) {
    return NextResponse.json({ error: "Choose your travel dates." }, { status: 400 });
  }
  if (body.return && body.return < body.depart) return NextResponse.json({ error: "Return is before departure." }, { status: 400 });
  const { data, error } = await db().from(T.watches)
    .update({
      booked_depart_at: body.depart,
      booked_return_at: body.return || null,
      trip_reminders: body.reminders !== false,
      reminder_sent_at: null,
      claim_prompt_sent_at: null,
      active: false,
    })
    .eq("id", id).eq("manage_token", body.t).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: "Could not save." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Watch not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
