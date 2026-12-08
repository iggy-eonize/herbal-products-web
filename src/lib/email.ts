import nodemailer from "nodemailer";
import type { AdminOrder } from "@/lib/admin-orders";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://herbal-products-web.vercel.app";

export function emailConfigured(): boolean {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS && process.env.SMTP_HOST);
}

function transporter() {
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER!,
      pass: process.env.SMTP_PASS!,
    },
  });
}

const disclaimer =
  '<p style="color:#6b7280;font-size:12px;margin-top:24px"><strong>NO APPROVED THERAPEUTIC CLAIMS.</strong> ' +
  "These products are food supplements and are not intended to diagnose, treat, cure, or prevent any disease.</p>";

const shell = (title: string, inner: string) => `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden">
    <div style="background:linear-gradient(135deg,#1f6b3d,#3f7d2c);padding:20px 24px">
      <span style="color:#fff;font-size:20px;font-weight:bold">🌿 Orominda Herbal Wellness</span>
    </div>
    <div style="padding:24px">
      <h2 style="color:#14532d;margin:0 0 16px;font-size:20px">${title}</h2>
      ${inner}
      ${disclaimer}
    </div>
  </div>`;

const itemsTable = (order: AdminOrder) => {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${i.productName} × ${i.quantity}</td>` +
        `<td style="padding:6px 0;text-align:right">₱${i.totalPrice.toLocaleString("en-PH")}</td></tr>`
    )
    .join("");
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">
    ${rows}
    <tr><td style="padding:6px 0;color:#6b7280">Shipping (${order.courier.name})</td>
        <td style="padding:6px 0;text-align:right;color:#6b7280">${order.courier.fee === 0 ? "FREE" : `₱${order.courier.fee.toLocaleString("en-PH")}`}</td></tr>
    <tr><td style="padding:10px 0;border-top:1px solid #e5e7eb;font-weight:bold">Total</td>
        <td style="padding:10px 0;border-top:1px solid #e5e7eb;text-align:right;font-weight:bold;font-size:16px">₱${order.total.toLocaleString("en-PH")}</td></tr>
  </table>`;
};

const line = (label: string, value: string) =>
  `<p style="margin:4px 0;font-size:14px"><span style="color:#6b7280">${label}:</span> <strong>${value}</strong></p>`;

const EMAIL_NO_THERAPEUTIC = "No approved therapeutic claims.";

function statusHeadline(order: AdminOrder): { subject: string; title: string; note: string } {
  switch (order.status) {
    case "confirmed":
      return {
        subject: "Payment confirmed — order in preparation",
        title: "Payment confirmed 🎉",
        note: "We received your payment and your order is being prepared.",
      };
    case "processing":
      return { subject: "Your order is being processed", title: "Order processing", note: "Your items are being packed." };
    case "shipped":
      return {
        subject: "Your order is on its way 🚚",
        title: "Shipped via " + order.courier.name,
        note: "Your parcel is with the courier. Keep your phone handy for delivery updates.",
      };
    case "delivered":
      return {
        subject: "Delivered — thank you!",
        title: "Delivered ✅",
        note: "Your order has been delivered. We hope it serves you well!",
      };
    case "cancelled":
      return {
        subject: "Your order was cancelled",
        title: "Order cancelled",
        note: "This order has been cancelled. If you paid online, your refund will be processed within 3–5 business days.",
      };
    default:
      return { subject: "Order update", title: "Order update", note: "" };
  }
}

export async function sendOrderConfirmation(order: AdminOrder): Promise<{ sent: boolean; reason?: string }> {
  if (!emailConfigured()) return { sent: false, reason: "email_not_configured" };
  const paymentLabel = order.paymentMethod.replace("_", " ");
  const inner =
    `<p style="font-size:14px">Hi ${order.customerName || "there"}, thank you for your order!</p>` +
    line("Order reference", order.reference) +
    line("Payment", paymentLabel + " — awaiting your payment" + (order.paymentMethod === "cod" ? " on delivery" : "")) +
    line("Delivery", order.courier.name) +
    itemsTable(order) +
    `<p style="font-size:14px;margin-top:16px">We'll email you again once your payment is verified and your order ships.</p>` +
    `<p style="font-size:12px;color:#6b7280">Questions? Reply to this email or reach us at the store.</p>`;
  await transporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER!,
    to: order.customerEmail,
    subject: `Order ${order.reference} received — Orominda Herbal Wellness`,
    html: shell("Order received 🌿", inner),
  });
  return { sent: true };
}

export async function sendAdminNewOrderAlert(order: AdminOrder): Promise<{ sent: boolean; reason?: string }> {
  if (!emailConfigured()) return { sent: false, reason: "email_not_configured" };
  const to = process.env.ADMIN_ALERT_EMAIL || process.env.SMTP_USER!;
  const inner =
    `<p style="font-size:14px">New order placed on the store:</p>` +
    line("Order", order.reference) +
    line("Customer", `${order.customerName} · ${order.customerPhone}`) +
    line("Payment", order.paymentMethod.replace("_", " ")) +
    line("Total", `₱${order.total.toLocaleString("en-PH")}`) +
    itemsTable(order) +
    `<p style="margin-top:16px"><a href="${SITE_URL}/admin/orders/${order.reference}" style="background:#1f6b3d;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-size:14px">Open in Admin</a></p>`;
  await transporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER!,
    to,
    subject: `🛒 New order ${order.reference} — ₱${order.total.toLocaleString("en-PH")}`,
    html: shell("New order alert", inner),
  });
  return { sent: true };
}

export async function sendOrderStatusUpdate(order: AdminOrder): Promise<{ sent: boolean; reason?: string }> {
  if (!emailConfigured()) return { sent: false, reason: "email_not_configured" };
  const { subject, title, note } = statusHeadline(order);
  const inner =
    `<p style="font-size:14px">Hi ${order.customerName || "there"},</p>` +
    `<p style="font-size:14px">${note}</p>` +
    line("Order reference", order.reference) +
    (order.status === "shipped" ? line("Courier", order.courier.name) : "") +
    itemsTable(order);
  await transporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER!,
    to: order.customerEmail,
    subject: `${subject} — Orominda Herbal Wellness`,
    html: shell(title, inner),
  });
  return { sent: true };
}

export { EMAIL_NO_THERAPEUTIC };
