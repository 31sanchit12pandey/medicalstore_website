import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { getAdminSession } from "@/lib/auth";
import { isProductionUrlValid, normalizeSiteUrl } from "@/lib/compliance";
import { getOrCreatePharmacyProfile } from "@/lib/pharmacy-service";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") || "png";
  const allowPreview = searchParams.get("preview") === "true";

  const profile = await getOrCreatePharmacyProfile();
  const configuredUrl = normalizeSiteUrl(
    profile.publicSiteUrl || process.env.NEXT_PUBLIC_SITE_URL
  );
  const productionReady = isProductionUrlValid(configuredUrl);

  if (!productionReady && !allowPreview) {
    return NextResponse.json(
      {
        error:
          "Production website URL is not configured (or points to localhost). Enter your real HTTPS domain in QR / SEO settings before exporting a production QR code.",
      },
      { status: 400 }
    );
  }

  const targetUrl = productionReady
    ? configuredUrl
    : new URL(request.url).origin;

  if (format === "svg") {
    const svg = await QRCode.toString(targetUrl, {
      type: "svg",
      width: 512,
      margin: 2,
      color: {
        dark: "#064E3B",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "H",
    });

    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "no-store",
      },
    });
  }

  const pngBuffer = await QRCode.toBuffer(targetUrl, {
    type: "png",
    width: 800,
    margin: 2,
    color: {
      dark: "#064E3B",
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "H",
  });

  if (format === "png") {
    return new NextResponse(new Uint8Array(pngBuffer), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="pharmacy-qr-code.png"`,
        "Cache-Control": "no-store",
      },
    });
  }

  if (format === "pdf") {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // A4
    const { width, height } = page.getSize();

    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const emerald = rgb(0.02, 0.59, 0.41);
    const darkGreen = rgb(0.02, 0.31, 0.23);
    const slate = rgb(0.2, 0.25, 0.33);
    const muted = rgb(0.42, 0.47, 0.55);
    const lightBg = rgb(0.93, 0.99, 0.96);

    // Header Band
    page.drawRectangle({
      x: 0,
      y: height - 140,
      width,
      height: 140,
      color: darkGreen,
    });

    const storeTitle = (
      profile.pharmacyName || "Registered Medical Store"
    ).slice(0, 48);
    page.drawText(storeTitle, {
      x: 48,
      y: height - 62,
      size: 24,
      font: fontBold,
      color: rgb(1, 1, 1),
    });

    const subtitle =
      "Official Public Pharmacy Portal & Medicine Availability Disclosure";
    page.drawText(subtitle, {
      x: 48,
      y: height - 92,
      size: 12,
      font: fontRegular,
      color: rgb(0.82, 0.98, 0.9),
    });

    if (!productionReady || profile.isDemoMode) {
      page.drawRectangle({
        x: 48,
        y: height - 182,
        width: width - 96,
        height: 28,
        color: rgb(1, 0.95, 0.8),
      });
      page.drawText(
        !productionReady
          ? "PREVIEW ONLY — Local/temporary URL. Set real HTTPS domain before counter printing."
          : "DEMO MODE — Synthetic sample details. Replace with verified pharmacy records.",
        {
          x: 58,
          y: height - 172,
          size: 9.5,
          font: fontBold,
          color: rgb(0.57, 0.25, 0.05),
        }
      );
    }

    // Center QR Card
    const qrBoxSize = 270;
    const qrX = (width - qrBoxSize) / 2;
    const qrY = height - 495;

    page.drawRectangle({
      x: qrX - 24,
      y: qrY - 24,
      width: qrBoxSize + 48,
      height: qrBoxSize + 48,
      color: lightBg,
      borderColor: emerald,
      borderWidth: 2,
    });

    const qrImage = await pdfDoc.embedPng(pngBuffer);
    page.drawImage(qrImage, {
      x: qrX,
      y: qrY,
      width: qrBoxSize,
      height: qrBoxSize,
    });

    page.drawText("SCAN WITH YOUR PHONE CAMERA", {
      x: 185,
      y: qrY - 56,
      size: 13,
      font: fontBold,
      color: darkGreen,
    });

    const urlDisplay = targetUrl.slice(0, 68);
    page.drawText(urlDisplay, {
      x: 48,
      y: qrY - 82,
      size: 11,
      font: fontBold,
      color: emerald,
    });

    // Pharmacy & Regulatory Footer Details
    let infoY = qrY - 125;
    const addressParts = [
      profile.addressLine1,
      profile.addressLine2,
      profile.city,
      profile.state,
      profile.pincode,
    ]
      .filter(Boolean)
      .join(", ");

    const lines: Array<[string, string]> = [
      ["Address:", addressParts || "Not yet configured"],
      [
        "Drug Licence:",
        profile.licenceVerified && profile.drugLicenceNumber
          ? `${profile.drugLicenceNumber}${profile.licenceCategory ? ` (${profile.licenceCategory})` : ""}`
          : "Pending verification",
      ],
      [
        "Registered Pharmacist:",
        profile.pharmacistVerified && profile.pharmacistName
          ? `${profile.pharmacistName} (Reg: ${profile.pharmacistRegistrationNo})`
          : "Pending verification",
      ],
      ["Contact Phone:", profile.phone || "Not configured"],
    ];

    for (const [label, value] of lines) {
      page.drawText(label, {
        x: 48,
        y: infoY,
        size: 10.5,
        font: fontBold,
        color: slate,
      });
      page.drawText(value.slice(0, 72), {
        x: 180,
        y: infoY,
        size: 10.5,
        font: fontRegular,
        color: muted,
      });
      infoY -= 22;
    }

    page.drawText(
      "View pharmacy licence details, registered pharmacist profile, and latest medicine stock availability.",
      {
        x: 48,
        y: 60,
        size: 9.5,
        font: fontRegular,
        color: muted,
      }
    );

    const pdfBytes = await pdfDoc.save();
    return new NextResponse(new Uint8Array(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="pharmacy-counter-qr-poster.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json({ error: "Unsupported format." }, { status: 400 });
}
