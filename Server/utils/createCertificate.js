import PDFDocument from "pdfkit";
import { fileURLToPath } from "node:url";

const logo = fileURLToPath(new URL("./certificate-logo.png", import.meta.url));
const ink = "#271c45", violet = "#5534be", gold = "#b6863e", muted = "#625b72";

export function createCertificate(name, title, score, date = new Date()) {
  const doc = new PDFDocument({
    layout: "landscape", size: "A4", margin: 0,
    info: { Title: "Certificate of Completion - " + title, Author: "SkillBites" }
  });
  const { width, height } = doc.page;
  const mid = width / 2;
  doc.rect(0, 0, width, height).fill("#fffcf6");
  for (const angle of [0, 180]) {
    doc.save().rotate(angle, { origin: [mid, height / 2] });
    doc.path("M0 0 H235 C80 24 75 136 0 192 Z").fill(violet);
    doc.path("M0 0 H176 C60 42 92 121 0 164 Z").fill(ink);
    for (let i = 0; i < 9; i++) {
      doc.moveTo(0, 100 + i * 9).bezierCurveTo(79, 70 + i * 5, 46 + i * 11, 18, 116 + i * 12, 0)
        .lineWidth(0.6).stroke("#edcc88");
    }
    doc.restore();
  }
  for (const inset of [23, 28]) {
    doc.rect(inset, inset, width - inset * 2, height - inset * 2).lineWidth(inset === 23 ? 1.2 : .4).stroke(gold);
  }

  function center(value, y, size, font = "Helvetica", color = ink, x = mid, spacing = 0) {
    doc.font(font).fontSize(size).fillColor(color);
    const options = { characterSpacing: spacing, lineBreak: false };
    doc.text(value, x - doc.widthOfString(value, options) / 2, y, options);
  }
  function fit(value, y, maxSize, font, color) {
    const text = value.trim().replace(/\s+/g, " ");
    const options = { width: 620, align: "center", lineGap: 2 };
    doc.font(font).fontSize(maxSize).fillColor(color);
    for (let size = maxSize; size > 5 && doc.heightOfString(text, options) > 68; size--) {
      doc.fontSize(size - 1);
    }
    doc.text(text, mid - 310, y - doc.heightOfString(text, options) / 2, options);
  }

  doc.image(logo, mid - 69, 52, { width: 34 });
  center("SkillBites", 61, 20, "Helvetica-Bold", ink, mid + 20);
  center("Certificate of Completion", 111, 46, "Times-Roman");
  center("PRESENTED TO", 190, 10, "Helvetica-Bold", muted, mid, 2.5);
  fit(name, 251, 50, "Times-BoldItalic", violet);
  doc.moveTo(mid - 185, 291).lineTo(mid + 185, 291).lineWidth(.7).stroke(gold);
  center("for successfully completing the course", 313, 15, "Helvetica", muted);
  fit(title, 376, 28, "Helvetica-Bold", ink);

  const bottom = 484;
  for (const [x, label, value] of [
    [mid - 201, "DATE ISSUED", date.toLocaleDateString("en-GB", { dateStyle: "long" })],
    [mid + 201, "FINAL SCORE", score.toFixed(2) + "%"]
  ]) {
    center(value, bottom - 20, 17, "Times-Bold", ink, x);
    doc.moveTo(x - 76, bottom + 6).lineTo(x + 76, bottom + 6).stroke(gold);
    center(label, bottom + 18, 9, "Helvetica-Bold", muted, x, 1.6);
  }

  // Draw the award as vectors so the seal stays sharp in print.
  doc.save().translate(mid, bottom);
  for (const sign of [-1, 1]) {
    doc.save().scale(sign, 1).path("M2 24 L13 65 L24 52 L40 54 L27 18 Z").fill(violet).restore();
  }
  for (let i = 0; i < 24; i++) {
    doc.rotate(15).circle(0, -36, 6).fill(gold);
  }
  doc.circle(0, 0, 37).fill("#ffe6ac").circle(0, 0, 33).fill(ink);
  doc.circle(0, 0, 29).lineWidth(.8).stroke("#ffe6ac");
  doc.moveTo(-13, 0).lineTo(-4, 9).lineTo(14, -10).lineWidth(4)
    .lineJoin("round").lineCap("round").stroke("#ffe6ac").restore();
  return doc;
}
