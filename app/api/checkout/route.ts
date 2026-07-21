import { NextRequest, NextResponse } from "next/server";
import { getAnalysis } from "@/lib/db";
import { createCheckoutSession } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { analysisId } = await req.json();
    const analysis = getAnalysis(analysisId);
    if (!analysis) {
      return NextResponse.json({ error: "Analyse introuvable." }, { status: 404 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin;
    const url = await createCheckoutSession(analysisId, baseUrl);
    return NextResponse.json({ url });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Impossible de démarrer le paiement." }, { status: 500 });
  }
}
