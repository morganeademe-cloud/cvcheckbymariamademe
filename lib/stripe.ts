// Wrapper minimal autour de l'API REST de Stripe (pas besoin du SDK officiel).
// Si STRIPE_SECRET_KEY n'est pas configurée, on renvoie une URL de "mock checkout"
// interne qui simule un paiement réussi instantanément — pratique pour tester
// tout le parcours (score → paiement → CV optimisé) sans compte Stripe.

export function hasStripeKey(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

export function getUnlockPriceCents(): number {
  return Number(process.env.UNLOCK_PRICE_CENTS || 2700);
}

export async function createCheckoutSession(analysisId: string, baseUrl: string): Promise<string> {
  const priceCents = getUnlockPriceCents();

  if (!hasStripeKey()) {
    // Mode démo : redirige directement vers une page de succès mock.
    return `${baseUrl}/checkout/success?analysis=${analysisId}&mock=1`;
  }

  const params = new URLSearchParams();
  params.append("mode", "payment");
  params.append("success_url", `${baseUrl}/checkout/success?analysis=${analysisId}&session_id={CHECKOUT_SESSION_ID}`);
  params.append("cancel_url", `${baseUrl}/result/${analysisId}`);
  params.append("line_items[0][price_data][currency]", "eur");
  params.append("line_items[0][price_data][product_data][name]", "Déblocage CV optimisé — CVcheckbyMariam");
  params.append("line_items[0][price_data][unit_amount]", String(priceCents));
  params.append("line_items[0][quantity]", "1");
  params.append("metadata[analysisId]", analysisId);

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!res.ok) {
    console.error("Stripe error", res.status, await res.text());
    throw new Error("Impossible de créer la session de paiement Stripe.");
  }

  const data = await res.json();
  return data.url as string;
}

export async function retrieveCheckoutSession(sessionId: string) {
  const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}`, {
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
  });
  if (!res.ok) return null;
  return res.json();
}
