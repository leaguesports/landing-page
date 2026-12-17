import {
  generateIntentMetadata,
  IntentSeoPage,
} from "@/components/intent/IntentSeoPage";
import type { Metadata } from "next";

/** Sanity venue edits go live without a redeploy. */
export const revalidate = 300;

// /play is a venue finder: pick a sport, then a city. The old Social, Golf
// and Padel scoring app in components/play is hidden, not deleted.
export async function generateMetadata(): Promise<Metadata> {
  return generateIntentMetadata("play", []);
}

export default async function PlayPage() {
  return <IntentSeoPage intent="play" route={[]} />;
}
