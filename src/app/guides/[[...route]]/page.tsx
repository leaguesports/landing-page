import { guideHref } from "@/lib/guides/slugs";
import { metadataTitle } from "@/lib/seo/document-title";
import { safeSanityImageUrl } from "@/lib/sanity-image";
import { notFound, permanentRedirect } from "next/navigation";
import { GuideDetail } from "./_components/GuideDetail";
import { GuidesIndex } from "./_components/GuidesIndex";
import { getGuideBySlug, listGuides } from "./actions";

/** Sanity guide edits go live without a redeploy. */
export const revalidate = 300;

type GuidesPageParams = { route?: string[] };

const INDEX_DESCRIPTION =
  "Local tips for fans and players across South Africa.";

export async function generateMetadata({
  params,
}: {
  params: Promise<GuidesPageParams>;
}) {
  const guideSlug = (await params).route?.[0];

  if (!guideSlug) {
    return {
      title: "Guides",
      description: INDEX_DESCRIPTION,
      openGraph: {
        title: "Guides",
        description: INDEX_DESCRIPTION,
      },
      twitter: {
        card: "summary",
        title: "Guides",
        description: INDEX_DESCRIPTION,
      },
      alternates: {
        canonical: "/guides",
      },
      robots: {
        index: true,
        follow: true,
      },
      keywords: ["guides", "LeagueSports", "sports", "South Africa"],
    };
  }

  const guide = await getGuideBySlug(guideSlug);

  if (!guide) {
    return notFound();
  }

  const imageUrl = safeSanityImageUrl(guide.mainImage);
  const images = imageUrl ? [imageUrl] : [];

  return {
    title: metadataTitle(guide.title),
    description: guide.description,
    openGraph: {
      title: guide.title,
      description: guide.description,
      images,
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title: guide.title,
      description: guide.description,
      images,
    },
    alternates: {
      canonical: guideHref(guide.slug),
    },
    robots: {
      index: true,
      follow: true,
    },
    keywords: [guide.title, ...(guide.keywords ?? []), "LeagueSports"],
  };
}

export async function generateStaticParams() {
  const guides = await listGuides();
  return [
    { route: [] as string[] },
    ...guides.map((guide) => ({ route: [guide.slug] })),
  ];
}

export default async function GuidesPage({
  params,
}: {
  params: Promise<GuidesPageParams>;
}) {
  const guideSlug = (await params).route?.[0];

  if (!guideSlug) {
    return <GuidesIndex guides={await listGuides()} />;
  }

  const guide = await getGuideBySlug(guideSlug);

  if (!guide) {
    return notFound();
  }

  if (guide.slug !== guideSlug) {
    permanentRedirect(guideHref(guide.slug));
  }

  return <GuideDetail guide={guide} />;
}
