import { NextRequest, NextResponse } from "next/server";
import { extractCvText } from "@/lib/parseCv";
import { scoreCv } from "@/lib/scoring";
import { createAnalysis } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("cv") as File | null;
    const jobText = (formData.get("jobText") as string) || "";

    if (!file) {
      return NextResponse.json({ error: "Aucun CV fourni." }, { status: 400 });
    }

    const maxBytes = 4 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json({ error: "Le fichier dépasse 4 Mo." }, { status: 400 });
    }

    const cvText = await extractCvText(file);

    if (!cvText || cvText.length < 30) {
      return NextResponse.json(
        {
          error:
            "Impossible de lire ce fichier. Pour la démo, utilise un CV au format PDF ou Word (.docx) contenant du texte (pas une image scannée).",
        },
        { status: 422 }
      );
    }

    const result = await scoreCv(cvText, jobText);

    const analysis = createAnalysis({
      fileName: file.name,
      cvText,
      jobText,
      overallScore: result.overallScore,
      potentialScore: result.potentialScore,
      axes: result.axes,
      strengths: result.strengths,
      improvements: result.improvements,
    });

    return NextResponse.json({ id: analysis.id });
  } catch (err) {
    console.error("Erreur /api/analyze:", err);
    const detail = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `Une erreur est survenue pendant l'analyse. (${detail})` },
      { status: 500 }
    );
  }
}
