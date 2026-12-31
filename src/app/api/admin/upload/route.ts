import { v2 as cloudinary } from "cloudinary";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  isDatabaseConfigured,
  prisma,
  READ_ONLY_DEMO_MESSAGE,
} from "@/lib/prisma";

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function hasValidImageSignature(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 12) return false;
  if (mime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: READ_ONLY_DEMO_MESSAGE },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const folder = String(formData.get("purpose") || "general").replace(
    /[^a-zA-Z0-9_-]/g,
    ""
  );

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: "Only JPG, PNG, and WebP images are permitted." },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Image must be 4 MB or smaller." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!hasValidImageSignature(buffer, file.type)) {
    return NextResponse.json(
      { error: "Uploaded file content does not match its image format." },
      { status: 400 }
    );
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    const uploadResult = await new Promise<{ secure_url: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `pharmacy-portal/${folder}`,
            resource_type: "image",
          },
          (err, result) => {
            if (err || !result?.secure_url) {
              reject(err || new Error("Cloudinary upload failed."));
              return;
            }
            resolve({ secure_url: result.secure_url });
          }
        );
        stream.end(buffer);
      }
    );

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.name,
        action: "IMAGE_UPLOADED",
        section: folder,
        summary: `Uploaded ${folder} image to Cloudinary.`,
      },
    });

    return NextResponse.json({
      url: uploadResult.secure_url,
      storage: "cloudinary",
    });
  }

  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    const filename = `${folder}-${crypto.randomUUID()}.${ext}`;
    const targetPath = path.join(uploadDir, filename);
    await fs.writeFile(targetPath, buffer);

    const url = `/uploads/${filename}`;
    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorName: session.name,
        action: "IMAGE_UPLOADED",
        section: folder,
        summary: `Uploaded ${folder} image to local storage (${url}).`,
      },
    });

    return NextResponse.json({ url, storage: "local" });
  } catch {
    return NextResponse.json(
      {
        error:
          "Serverless deployment has a read-only filesystem. Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment variables for image uploads.",
      },
      { status: 400 }
    );
  }
}
