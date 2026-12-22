import { indexNowKey } from "@/lib/indexnow/key";

export const dynamic = "force-dynamic";

/** The IndexNow key file. 404 until INDEXNOW_KEY is set. */
export function GET() {
  const key = indexNowKey(process.env.INDEXNOW_KEY);
  if (!key) return new Response("Not found", { status: 404 });
  return new Response(key, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
