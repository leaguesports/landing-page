import {
  generateIntentMetadata,
  IntentSeoPage,
} from "@/components/intent/IntentSeoPage";
import type { Metadata } from "next";

/** Sanity venue edits go live without a redeploy. */
export const revalidate = 300;

type PlayRouteParams = { route: string[] };

export async function generateMetadata({
  params,
}: {
  params: Promise<PlayRouteParams>;
}): Promise<Metadata> {
  const { route } = await params;
  return generateIntentMetadata("play", route);
}

export default async function PlaySeoRoutePage({
  params,
}: {
  params: Promise<PlayRouteParams>;
}) {
  const { route } = await params;
  return <IntentSeoPage intent="play" route={route} />;
}
