
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { protectAPI } from "@/lib/rate-limit";

const allowedServices = [
  "AI Learning Centre",
  "AI Development Centre",
  "AI Solution Provider",
  "General Inquiry",
];

export async function POST(request: Request) {
  const blocked = await protectAPI(request, "contact");

  if (blocked) return blocked;

  try {
    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim()
        : "";

    const service =
      typeof body.service === "string"
        ? body.service.trim()
        : "";

    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    if (
      !name ||
      !email ||
      !service ||
      !message
    ) {
      return NextResponse.json(
        { error: "Please complete all fields." },
        { status: 400 }
      );
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailPattern.test(email) ||
      email.length > 254
    ) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (
      name.length > 100 ||
      message.length > 3000 ||
      !allowedServices.includes(service)
    ) {
      return NextResponse.json(
        { error: "Invalid inquiry details." },
        { status: 400 }
      );
    }

    const smtpEmail = process.env.SMTP_EMAIL;
    const smtpPassword = process.env.SMTP_APP_PASSWORD;

    if (!smtpEmail || !smtpPassword) {
      return NextResponse.json(
        { error: "Email service is not configured." },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",

      auth: {
        user: smtpEmail,
        pass: smtpPassword,
      },

      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
    });

    await transporter.sendMail({
      from: {
        name: "Empowerix AI Website",
        address: smtpEmail,
      },

      to:
        process.env.CONTACT_EMAIL ||
        "ranasaifryk@gmail.com",

      replyTo: email,

      subject: `New Empowerix AI Inquiry | ${service}`,

      text: `
NEW WEBSITE INQUIRY

Organization: Empowerix AI

Name: ${name}
Email: ${email}
Interested In: ${service}

Message:
${message}

------------------------------
Submitted through the Empowerix AI website.
      `,
    });

    return NextResponse.json({
      success: true,
      message: "Your inquiry has been sent successfully.",
    });

  } catch (error) {
    console.error("Contact API error:", error);

    return NextResponse.json(
      {
        error: "Unable to send your inquiry. Please try again.",
      },
      { status: 500 }
    );
  }
}
