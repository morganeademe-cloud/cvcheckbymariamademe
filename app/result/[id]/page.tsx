import { redirect } from "next/navigation";
import { getAnalysis } from "@/lib/db";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScoreDashboard from "@/components/ScoreDashboard";

export const dynamic = "force-dynamic";

export default function ResultPage({ params }: { params: { id: string } }) {
  const analysis = getAnalysis(params.id);
  if (!analysis) redirect("/");
  if (analysis.paid) redirect(`/optimized/${params.id}`);

  return (
    <main className="min-h-screen bg-cream">
      <Navbar />
      <ScoreDashboard analysis={analysis} />
      <Footer />
    </main>
  );
}
