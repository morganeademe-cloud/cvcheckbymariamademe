import { NextRequest, NextResponse } from "next/server";
import { getAnalysis, updateAnalysis } from "@/lib/db";
import { optimizeCv } from "@/lib/optimize";

// Webhook Stripe minimal, utile en production pour confirmer le paiement
// même si l'utilisateur ferme l'onglet avant la redirection de succès.
// NB : pour une vraie vérification de signature, ajoute `stripe.webhooks.constructEvent`
// (nécessite le SDK Stripe) avec STRIPE_WEBHOOK_SECRET. Ici on lit directement le
// payload JSON pour rester sans dépendance — à durcir avant un usage en production.

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const event = await req.json();

    if (event.type === "checkout.session.completed") {
      const session = event.data?.object;
      const analysisId = session?.metadata?.analysisId;
      if (analysisId) {
        const analysis = getAnalysis(analysisId);
        if (analysis && !analysis.paid) {
          const optimizedCv = await optimizeCv(analysis.cvText, analysis.jobText);
          updateAnalysis(analysisId, { paid: true, optimizedCv });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error", err);
    return NextResponse.json({ error: "Webhook invalide." }, { status: 400 });
  }
}
