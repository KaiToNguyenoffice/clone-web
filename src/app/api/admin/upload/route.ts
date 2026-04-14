import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { requireAdmin } from "@/lib/api-auth";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

/**
 * Detect image type from the first bytes of the buffer (magic number check).
 * Relying on the MIME type the client sends is insecure — attackers can
 * upload an HTML/SVG/exe payload with `Content-Type: image/png`. The signed
 * prefix of an image file is stable and not user-controlled.
 *
 * Returns the matched extension (".jpg", ".png", ".webp", ".gif") or null.
 */
function detectImageExt(buf: Buffer): ".jpg" | ".png" | ".webp" | ".gif" | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ".jpg";

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return ".png";
  }

  // GIF: "GIF87a" or "GIF89a"
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38 &&
    (buf[4] === 0x37 || buf[4] === 0x39) &&
    buf[5] === 0x61
  ) {
    return ".gif";
  }

  // WebP: "RIFF" ???? "WEBP"
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return ".webp";
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Không có file được tải lên" },
        { status: 400 }
      );
    }

    // Cheap MIME sanity check first — rejects obvious non-image uploads
    // before we buffer the body. SVG is excluded (can embed <script>).
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Chỉ chấp nhận file ảnh (JPEG, PNG, WebP, GIF)" },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB) before reading the whole thing into memory
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File quá lớn. Kích thước tối đa là 5MB" },
        { status: 400 }
      );
    }

    // Buffer the body once, then verify magic bytes. The MIME type alone is
    // controlled by the client and trivially spoofable, so we ignore the
    // declared extension and derive the real one from the signature.
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const detectedExt = detectImageExt(buffer);
    if (!detectedExt) {
      return NextResponse.json(
        { error: "Nội dung file không khớp với định dạng ảnh" },
        { status: 400 }
      );
    }

    // Ensure upload directory exists
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }

    // Filename is purely generated — no component comes from the user.
    // Using the detected ext (not file.name) prevents path traversal and
    // extension-mismatch tricks (e.g. upload.png that's really HTML).
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const fileName = `${timestamp}-${randomSuffix}${detectedExt}`;

    fs.writeFileSync(path.join(UPLOAD_DIR, fileName), buffer);

    const url = `/uploads/${fileName}`;

    return NextResponse.json({ url, fileName }, { status: 201 });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Không thể tải file lên" },
      { status: 500 }
    );
  }
}
