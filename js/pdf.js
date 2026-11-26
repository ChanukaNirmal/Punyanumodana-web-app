/** Minimal one-page A4 PDF writer with an embedded JPEG. No external library. */

import { canvasToJpegBlob } from "./render.js";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 16;

function ascii(value) {
  return new TextEncoder().encode(value);
}

function concat(parts) {
  const length = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function pdfNumber(value) {
  return (Math.round(value * 1000) / 1000).toString();
}

function object(number, body) {
  return concat([ascii(number + " 0 obj\n"), body, ascii("\nendobj\n")]);
}

export function buildPdfBytes(jpeg, imageWidth, imageHeight) {
  const maxWidth = PAGE_WIDTH - MARGIN * 2;
  const maxHeight = PAGE_HEIGHT - MARGIN * 2;
  const scale = Math.min(maxWidth / imageWidth, maxHeight / imageHeight);
  const drawWidth = imageWidth * scale;
  const drawHeight = imageHeight * scale;
  const x = (PAGE_WIDTH - drawWidth) / 2;
  const y = (PAGE_HEIGHT - drawHeight) / 2;
  const content = [
    "q",
    pdfNumber(drawWidth) + " 0 0 " + pdfNumber(drawHeight) + " " + pdfNumber(x) + " " + pdfNumber(y) + " cm",
    "/Im0 Do",
    "Q",
    ""
  ].join("\n");

  const objects = [];
  objects[1] = object(1, ascii("<< /Type /Catalog /Pages 2 0 R >>"));
  objects[2] = object(2, ascii("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
  objects[3] = object(3, ascii(
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pdfNumber(PAGE_WIDTH) + " " + pdfNumber(PAGE_HEIGHT) +
    "] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>"
  ));
  const imageHeader = ascii(
    "4 0 obj\n<< /Type /XObject /Subtype /Image /Width " + imageWidth + " /Height " + imageHeight +
    " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpeg.length + " >>\nstream\n"
  );
  objects[4] = concat([imageHeader, jpeg, ascii("\nendstream\nendobj\n")]);
  const contentBytes = ascii(content);
  objects[5] = concat([
    ascii("5 0 obj\n<< /Length " + contentBytes.length + " >>\nstream\n"),
    contentBytes,
    ascii("endstream\nendobj\n")
  ]);

  const header = ascii("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const parts = [header];
  let offset = header.length;
  const offsets = [];
  for (let number = 1; number <= 5; number += 1) {
    offsets[number] = offset;
    parts.push(objects[number]);
    offset += objects[number].length;
  }
  const xrefOffset = offset;
  const xref = ["xref", "0 6", "0000000000 65535 f "];
  for (let number = 1; number <= 5; number += 1) {
    xref.push(String(offsets[number]).padStart(10, "0") + " 00000 n ");
  }
  xref.push("trailer", "<< /Size 6 /Root 1 0 R >>", "startxref", String(xrefOffset), "%%EOF", "");
  parts.push(ascii(xref.join("\n")));
  return concat(parts);
}

export async function createPdfBlob(canvas, quality = 0.95) {
  const jpegBlob = await canvasToJpegBlob(canvas, quality);
  const jpeg = new Uint8Array(await jpegBlob.arrayBuffer());
  const bytes = buildPdfBytes(jpeg, canvas.width, canvas.height);
  return new Blob([bytes], { type: "application/pdf" });
}