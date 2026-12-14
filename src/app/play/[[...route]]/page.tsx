import {
  generateIntentMetadata,
  IntentSeoPage,
} from "@/components/intent/IntentSeoPage";
import { playAppRedirectPath } from "@/lib/play/mode";
import { isHubPlayDashboardSport } from "@/lib/sports/hub-ia";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

type PlayRouteParams = { route?: string[] };
type PlaySearchParams = {
  mode?: string | string[];
  feed?: string | string[];
  action?: string | string[];
  [key: string]: string | string[] | undefined;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<PlayRouteParams>;
}): Promise<Metadata> {
  const { route } = await params;
  if (route?.length === 1 && isHubPlayDashboardSport(route[0] ?? "")) {
    return { title: "Play", robots: { index: false, follow: false } };
  }
  return generateIntentMetadata("play", route);
}

export default async function PlaySeoRoutePage({
  params,
  searchParams,
}: {
  params: Promise<PlayRouteParams>;
  searchParams?: Promise<PlaySearchParams>;
}) {
  const { route } = await params;
  const query = searchParams ? await searchParams : {};
  const segments = route ?? [];

  if (segments.length === 0) {
    const appHref = playAppRedirectPath(query);
    if (appHref) redirect(appHref);
  }

  // Dedicated /play/{padel,golf,darts} pages own those dashboards.
  if (segments.length === 1 && isHubPlayDashboardSport(segments[0] ?? "")) {
    notFound();
  }
  return <IntentSeoPage intent="play" route={route} />;
}