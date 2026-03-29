import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

type Body = {
  kind?: string;
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  unit?: string;
};

function buildEmailText(body: Body, kind: "contact" | "booking"): string {
  const lines = [
    kind === "booking" ? "Booking request (Toscana Desert Ridge)" : "General inquiry (Toscana Desert Ridge)",
    "",
    `Name: ${body.name ?? ""}`,
    `Email: ${body.email ?? ""}`,
    `Phone: ${body.phone ?? ""}`,
  ];
  if (kind === "contact") {
    lines.push(`Check-in: ${body.checkIn ?? "(not provided)"}`);
    lines.push(`Check-out: ${body.checkOut ?? "(not provided)"}`);
  }
  if (kind === "booking") {
    lines.push(`Unit: ${body.unit ?? ""}`);
    lines.push(`Check-in: ${body.checkIn ?? "(not provided)"}`);
    lines.push(`Check-out: ${body.checkOut ?? "(not provided)"}`);
    lines.push(`Guests: ${body.guests ?? "(not provided)"}`);
  }
  lines.push("");
  lines.push("Message:");
  lines.push(body.message ?? "(none)");
  return lines.join("\n");
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!name || !email) {
    return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
  }

  const kind = body.kind === "booking" ? "booking" : "contact";
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  if (!resend || !to) {
    return NextResponse.json(
      { error: "Email delivery is not configured on the server." },
      { status: 503 }
    );
  }

  const from = process.env.RESEND_FROM?.trim() || "Toscana Desert Ridge <onboarding@resend.dev>";
  const subject =
    kind === "booking"
      ? `Booking request: ${body.unit ?? "unit unknown"} — ${name}`
      : `Toscana inquiry from ${name}`;

  const text = buildEmailText(body, kind);

  const { error } = await resend.emails.send({
    from,
    to: [to],
    replyTo: email,
    subject,
    text,
  });

  if (error) {
    console.error("Resend error:", error);
    return NextResponse.json({ error: "Could not send message. Try again later." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
