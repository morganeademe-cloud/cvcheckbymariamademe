import { NextRequest, NextResponse } from "next/server";
import { getAnalysis } from "@/lib/db";
import { generateOptimizedCvPdf } from "@/lib/generatePdf";

export const runtime = "nodejs";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const analysis = getAnalysis(params.id);
  if (!analysis || !analysis.paid || !analysis.optimizedCv) {
    return NextResponse.json({ error: "CV optimisé non disponible." }, { status: 404 });
  }

  const pdfBytes = await generateOptimizedCvPdf(analysis.optimizedCv);

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="CV-optimise-${analysis.optimizedCv.fullName.replace(/\s+/g, "-")}.pdf"`,
    },
  });
}
