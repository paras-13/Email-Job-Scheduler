import 'dotenv/config'
import nodemailer from "nodemailer";
import type { SendEmailPayload } from "../types/email.js";
let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporter) {
    return transporter;
  }

  const host = process.env.ETHEREAL_HOST;
  const port = parseInt(process.env.ETHEREAL_PORT || "587");
  const user = process.env.ETHEREAL_USER;
  const pass = process.env.ETHEREAL_PASS;
  if (!user || !pass) {
    throw new Error("ETHEREAL_USER and ETHEREAL_PASS must be configured");
  }

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  return transporter;
}

export async function sendEmail(payload: SendEmailPayload) {
  const activeTransporter = getTransporter();

  const info = await activeTransporter.sendMail({
    from: `${payload.fromName} <${payload.fromEmail}>`,
    to: payload.recipient,
    subject: payload.subject,
    html: payload.bodyHtml,
    replyTo: payload.fromEmail,
  });

  const previewUrl = nodemailer.getTestMessageUrl(info) ?? "";
  return { messageId: info.messageId, previewUrl };
}