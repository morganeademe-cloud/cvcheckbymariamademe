import { redirect } from "next/navigation";
import { getAnalysis, updateAnalysis } from "@/lib/db";
import { optimizeCv } from "@/lib/optimize";
import { retrieveCheckoutSession, hasStripeKey } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { analysis?: string; session_id?: string; mock?: string };
}) {
  const analysisId = searchParams.analysis;
  if (!analysisId) redirect("/");

  const analysis = getAnalysis(analysisId);
  if (!analysis) redirect("/");

  let confirmed = false;

  if (searchParams.mock === "1" || !hasStripeKey()) {
    // Mode démo : on considère le paiement comme réussi.
    confirmed = true;
  } else if (searchParams.session_id) {
    const session = await retrieveCheckoutSession(searchParams.session_id);
    confirmed = session?.payment_status === "paid";
  }

  if (!confirmed) {
    redirect(`/result/${analysisId}`);
  }

  if (!analysis.paid) {
    const optimizedCv = await optimizeCv(analysis.cvText, analysis.jobText);
    updateAnalysis(analysisId, { paid: true, optimizedCv });
  }

  redirect(`/optimized/${analysisId}`);
}
