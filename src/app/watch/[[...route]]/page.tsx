import {
  generateIntentMetadata,
  IntentSeoPage,
} from "@/components/intent/IntentSeoPage";
import type { Metadata } from "next";

/** Sanity venue/fixture edits go live without a redeploy. */
export const revalidate = 300;

type WatchPageParams = { route?: string[] };

export async function generateMetadata({
  params,
}: {
  params: Promise<WatchPageParams>;
}): Promise<Metadata> {
  const { route } = await params;
  return generateIntentMetadata("watch", route);
}

/**
 * Fixture deep-links (`?fixture=` / `?view=fixtures`) are read in the client
 * WatchCityExperience. Reading the request query here would force dynamic
 * rendering and make every soft nav hit Sanity cold (multi-second clicks).
 */
export default async function WatchPage({
  params,
}: {
  params: Promise<WatchPageParams>;
}) {
  const { route } = await params;
  return <IntentSeoPage intent="watch" route={route} />;
}
