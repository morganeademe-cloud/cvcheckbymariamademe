import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { OptimizedCv } from "./optimize";

const MARGIN = 50;
const PAGE_WIDTH = 595.28; // A4
const PAGE_HEIGHT = 841.89;

function wrapText(text: string, font: any, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(test, size) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateOptimizedCvPdf(cv: OptimizedCv): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const navy = rgb(0.09, 0.09, 0.12);
  const gold = rgb(0.85, 0.65, 0.18);
  const gray = rgb(0.3, 0.3, 0.32);

  let y = PAGE_HEIGHT - MARGIN;
  const contentWidth = PAGE_WIDTH - MARGIN * 2;

  function ensureSpace(lineHeight: number) {
    if (y < MARGIN + lineHeight) {
      page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - MARGIN;
    }
  }

  function drawText(text: string, opts: { size?: number; font?: any; color?: any; gap?: number } = {}) {
    const size = opts.size ?? 11;
    const f = opts.font ?? font;
    const color = opts.color ?? navy;
    const lines = wrapText(text, f, size, contentWidth);
    for (const line of lines) {
      ensureSpace(size + 6);
      page.drawText(line, { x: MARGIN, y, size, font: f, color });
      y -= size + 6;
    }
    y -= opts.gap ?? 4;
  }

  function drawRule() {
    ensureSpace(10);
    page.drawLine({
      start: { x: MARGIN, y },
      end: { x: PAGE_WIDTH - MARGIN, y },
      thickness: 1,
      color: gold,
    });
    y -= 14;
  }

  // En-tête
  drawText(cv.fullName || "Nom du candidat", { size: 22, font: bold, color: navy, gap: 2 });
  drawText(cv.title || "Intitulé de poste", { size: 13, font: font, color: gold, gap: 10 });
  drawRule();

  // Résumé
  drawText("PROFIL", { size: 12, font: bold, color: navy, gap: 4 });
  drawText(cv.summary || "", { size: 10.5, color: gray, gap: 14 });

  // Expérience
  drawText("EXPÉRIENCE PROFESSIONNELLE", { size: 12, font: bold, color: navy, gap: 6 });
  for (const exp of cv.experience || []) {
    drawText(`${exp.role} — ${exp.company}`, { size: 11, font: bold, color: navy, gap: 1 });
    drawText(exp.period || "", { size: 9.5, color: gold, gap: 4 });
    for (const bullet of exp.bullets || []) {
      drawText(`•  ${bullet}`, { size: 10, color: gray, gap: 2 });
    }
    y -= 8;
  }

  // Compétences
  if (cv.skills?.length) {
    drawText("COMPÉTENCES", { size: 12, font: bold, color: navy, gap: 4 });
    drawText(cv.skills.join("  ·  "), { size: 10, color: gray, gap: 14 });
  }

  // Langues
  if (cv.languages?.length) {
    drawText("LANGUES", { size: 12, font: bold, color: navy, gap: 4 });
    drawText(cv.languages.join("  ·  "), { size: 10, color: gray, gap: 4 });
  }

  return pdf.save();
}
