import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";

import { kritikSchema } from "@/validator/kritik";

const DEFAULT_FROM_EMAIL = "Puskesmas Kertasemaya <onboarding@resend.dev>";
const DEFAULT_TO_EMAIL = "puskes.kertasemaya@gmail.com";

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeHeaderValue(input: string): string {
  return input.replaceAll(/[\r\n]+/g, " ").trim();
}

function buildKritikHtml(data: {
  username: string;
  email: string;
  number: string;
  message: string;
}): string {
  const safeName = escapeHtml(data.username);
  const safeEmail = escapeHtml(data.email);
  const safeNumber = escapeHtml(data.number);
  const safeMessage = escapeHtml(data.message).replaceAll("\n", "<br />");

  return `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 600px; margin: 0 auto; color: #1f2937;">
      <div style="background-color: #b91c1c; color: #ffffff; padding: 16px 24px; border-radius: 8px 8px 0 0;">
        <h2 style="margin: 0; font-size: 20px;">Kritik &amp; Saran Baru</h2>
        <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Website Puskesmas Kertasemaya</p>
      </div>
      <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px; background-color: #ffffff;">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; width: 110px; color: #6b7280; font-weight: 600;">Nama</td>
            <td style="padding: 6px 0;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Email</td>
            <td style="padding: 6px 0;"><a href="mailto:${safeEmail}" style="color: #b91c1c;">${safeEmail}</a></td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">No. Telp</td>
            <td style="padding: 6px 0;">${safeNumber}</td>
          </tr>
        </table>
        <div style="border-top: 1px solid #e5e7eb; padding-top: 16px;">
          <p style="margin: 0 0 8px; font-size: 13px; font-weight: 600; color: #6b7280; text-transform: uppercase;">Ulasan dan Masukan</p>
          <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 14px; font-size: 14px; line-height: 1.6;">
            ${safeMessage}
          </div>
        </div>
      </div>
    </div>
  `.trim();
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Layanan email belum dikonfigurasi." }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Format request tidak valid." }, { status: 400 });
  }

  const parsed = kritikSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data formulir tidak valid.", details: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  }

  const { username, email, number, message } = parsed.data;
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const toEmails = (process.env.RESEND_TO_EMAIL ?? DEFAULT_TO_EMAIL)
    .split(",")
    .map((addr) => addr.trim())
    .filter(Boolean);

  if (toEmails.length === 0) {
    return NextResponse.json(
      { error: "Alamat email tujuan belum dikonfigurasi." },
      { status: 500 },
    );
  }

  const resend = new Resend(apiKey);

  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: toEmails,
    replyTo: email,
    subject: `Kritik & Saran dari ${sanitizeHeaderValue(username)}`,
    html: buildKritikHtml({ username, email, number, message }),
    text: [
      "Kritik & Saran Baru - Puskesmas Kertasemaya",
      "",
      `Nama: ${username}`,
      `Email: ${email}`,
      `No. Telp: ${number}`,
      "",
      "Ulasan dan Masukan:",
      message,
    ].join("\n"),
  });

  if (error) {
    console.error("Resend error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pesan. Silakan coba lagi nanti." },
      { status: 502 },
    );
  }

  return NextResponse.json({ id: data?.id, message: "Pesan terkirim" }, { status: 200 });
}
