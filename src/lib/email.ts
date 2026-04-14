import nodemailer from "nodemailer";

// Configure transporter — uses SMTP env vars if set, otherwise logs to console
const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : nodemailer.createTransport({
      jsonTransport: true, // logs email as JSON in dev
    });

const FROM = process.env.SMTP_FROM || "Mixivivu <noreply@mixivivu.com>";

/**
 * nodemailer's `jsonTransport: true` dev transport returns a payload with
 * `message: string` (serialized email), while the SMTP transport returns
 * `messageId: string`. The typed `SentMessageInfo` union doesn't expose
 * the dev shape, so we narrow via a local interface and fall back to the
 * messageId when it isn't a JSON transport.
 */
interface MailInfo {
  message?: string;
  messageId?: string;
}

function logDevEmail(label: string, info: MailInfo): void {
  if (info.message) {
    try {
      console.log(`[Email DEV] ${label}:`, JSON.parse(info.message));
      return;
    } catch {
      // fall through to messageId
    }
  }
  console.log(`[Email DEV] ${label}:`, info.messageId);
}

interface BookingEmailData {
  customerName: string;
  customerEmail: string;
  serviceName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPriceDisplay: string;
  type: string;
  bookingId: number;
}

function bookingConfirmationHtml(data: BookingEmailData): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
  <div style="max-width:600px;margin:0 auto;padding:24px">
    <div style="background:#0d9488;padding:24px 32px;border-radius:12px 12px 0 0;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:22px">Mixivivu</h1>
      <p style="color:#ccfbf1;margin:8px 0 0;font-size:14px">Xac nhan dat phong thanh cong</p>
    </div>
    <div style="background:#fff;padding:32px;border-radius:0 0 12px 12px">
      <p style="color:#111;font-size:16px;margin:0 0 16px">Xin chao <strong>${data.customerName}</strong>,</p>
      <p style="color:#374151;font-size:14px;line-height:1.6;margin:0 0 24px">
        Cam on ban da dat phong tai Mixivivu! Don dat phong cua ban da duoc tiep nhan va dang cho xu ly.
      </p>
      <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin-bottom:24px">
        <h3 style="color:#0d9488;margin:0 0 12px;font-size:15px">Thong tin dat phong #${data.bookingId}</h3>
        <table style="width:100%;font-size:14px;color:#374151">
          <tr><td style="padding:4px 0;color:#6b7280">Dich vu:</td><td style="padding:4px 0;font-weight:600">${data.serviceName}</td></tr>
          <tr><td style="padding:4px 0;color:#6b7280">Loai phong:</td><td style="padding:4px 0">${data.roomName}</td></tr>
          <tr><td style="padding:4px 0;color:#6b7280">Ngay nhan:</td><td style="padding:4px 0">${data.checkIn}</td></tr>
          <tr><td style="padding:4px 0;color:#6b7280">Ngay tra:</td><td style="padding:4px 0">${data.checkOut}</td></tr>
          <tr><td style="padding:4px 0;color:#6b7280">So khach:</td><td style="padding:4px 0">${data.guests}</td></tr>
          <tr><td style="padding:4px 0;color:#6b7280">Tong tien:</td><td style="padding:4px 0;font-weight:600;color:#0d9488">${data.totalPriceDisplay}</td></tr>
        </table>
      </div>
      <p style="color:#374151;font-size:14px;line-height:1.6;margin:0 0 8px">
        Nhan vien se lien he xac nhan trong vong 24 gio.
      </p>
      <p style="color:#6b7280;font-size:13px;margin:0">
        Hotline: <strong>0922 222 016</strong> | Email: info@mixivivu.com
      </p>
    </div>
    <p style="text-align:center;color:#9ca3af;font-size:12px;margin:16px 0 0">&copy; 2026 Mixivivu. Moi quyen duoc bao luu.</p>
  </div>
</body>
</html>`;
}

function statusChangeHtml(
  data: BookingEmailData & { newStatus: string }
): string {
  const statusLabels: Record<string, { label: string; color: string }> = {
    confirmed: { label: "Da xac nhan", color: "#0d9488" },
    cancelled: { label: "Da huy", color: "#dc2626" },
    completed: { label: "Hoan thanh", color: "#2563eb" },
    pending: { label: "Cho xac nhan", color: "#d97706" },
  };

  const s = statusLabels[data.newStatus] || statusLabels.pending;

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
  <div style="max-width:600px;margin:0 auto;padding:24px">
    <div style="background:#0d9488;padding:24px 32px;border-radius:12px 12px 0 0;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:22px">Mixivivu</h1>
      <p style="color:#ccfbf1;margin:8px 0 0;font-size:14px">Cap nhat trang thai dat phong</p>
    </div>
    <div style="background:#fff;padding:32px;border-radius:0 0 12px 12px">
      <p style="color:#111;font-size:16px;margin:0 0 16px">Xin chao <strong>${data.customerName}</strong>,</p>
      <p style="color:#374151;font-size:14px;line-height:1.6;margin:0 0 24px">
        Don dat phong <strong>#${data.bookingId}</strong> cua ban tai <strong>${data.serviceName}</strong> da duoc cap nhat trang thai:
      </p>
      <div style="text-align:center;margin-bottom:24px">
        <span style="display:inline-block;padding:10px 24px;border-radius:999px;background:${s.color}15;color:${s.color};font-weight:700;font-size:16px;border:2px solid ${s.color}">
          ${s.label}
        </span>
      </div>
      <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin-bottom:24px">
        <table style="width:100%;font-size:14px;color:#374151">
          <tr><td style="padding:4px 0;color:#6b7280">Dich vu:</td><td style="padding:4px 0;font-weight:600">${data.serviceName}</td></tr>
          <tr><td style="padding:4px 0;color:#6b7280">Phong:</td><td style="padding:4px 0">${data.roomName}</td></tr>
          <tr><td style="padding:4px 0;color:#6b7280">Ngay:</td><td style="padding:4px 0">${data.checkIn} - ${data.checkOut}</td></tr>
        </table>
      </div>
      <p style="color:#6b7280;font-size:13px;margin:0">
        Neu ban co thac mac, vui long lien he Hotline: <strong>0922 222 016</strong>
      </p>
    </div>
    <p style="text-align:center;color:#9ca3af;font-size:12px;margin:16px 0 0">&copy; 2026 Mixivivu. Moi quyen duoc bao luu.</p>
  </div>
</body>
</html>`;
}

// --- Password Reset Email ---

function passwordResetHtml(resetUrl: string): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
  <div style="max-width:600px;margin:0 auto;padding:24px">
    <div style="background:#0d9488;padding:24px 32px;border-radius:12px 12px 0 0;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:22px">Mixivivu</h1>
      <p style="color:#ccfbf1;margin:8px 0 0;font-size:14px">Dat lai mat khau</p>
    </div>
    <div style="background:#fff;padding:32px;border-radius:0 0 12px 12px">
      <p style="color:#374151;font-size:14px;line-height:1.6;margin:0 0 24px">
        Ban da yeu cau dat lai mat khau. Nhan vao nut ben duoi de tao mat khau moi. Lien ket nay se het han sau 1 gio.
      </p>
      <div style="text-align:center;margin-bottom:24px">
        <a href="${resetUrl}" style="display:inline-block;padding:12px 32px;border-radius:999px;background:#0d9488;color:#fff;font-weight:700;font-size:15px;text-decoration:none">
          Dat lai mat khau
        </a>
      </div>
      <p style="color:#6b7280;font-size:13px;margin:0">
        Neu ban khong yeu cau dat lai mat khau, vui long bo qua email nay.
      </p>
    </div>
    <p style="text-align:center;color:#9ca3af;font-size:12px;margin:16px 0 0">&copy; 2026 Mixivivu</p>
  </div>
</body>
</html>`;
}

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  try {
    const info = await transporter.sendMail({
      from: FROM,
      to: email,
      subject: "[Mixivivu] Dat lai mat khau",
      html: passwordResetHtml(resetUrl),
    });

    if (!process.env.SMTP_HOST) {
      logDevEmail("Password reset", info);
    }
  } catch (err) {
    console.error("Failed to send password reset email:", err);
  }
}

export async function sendBookingConfirmation(data: BookingEmailData) {
  if (!data.customerEmail) return;

  try {
    const info = await transporter.sendMail({
      from: FROM,
      to: data.customerEmail,
      subject: `[Mixivivu] Xac nhan dat phong #${data.bookingId}`,
      html: bookingConfirmationHtml(data),
    });

    if (!process.env.SMTP_HOST) {
      logDevEmail("Booking confirmation", info);
    }
  } catch (err) {
    console.error("Failed to send booking confirmation email:", err);
  }
}

export async function sendStatusChangeNotification(
  data: BookingEmailData & { newStatus: string }
) {
  if (!data.customerEmail) return;

  const statusLabels: Record<string, string> = {
    confirmed: "Da xac nhan",
    cancelled: "Da huy",
    completed: "Hoan thanh",
    pending: "Cho xac nhan",
  };

  try {
    const info = await transporter.sendMail({
      from: FROM,
      to: data.customerEmail,
      subject: `[Mixivivu] Don #${data.bookingId} - ${statusLabels[data.newStatus] || data.newStatus}`,
      html: statusChangeHtml(data),
    });

    if (!process.env.SMTP_HOST) {
      logDevEmail("Status change", info);
    }
  } catch (err) {
    console.error("Failed to send status change email:", err);
  }
}
