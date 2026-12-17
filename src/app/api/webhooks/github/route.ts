import { NextResponse } from "next/server";
import { processGithubWebhook } from "@/lib/github/webhook";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rawBody = await request.text();

  const result = await processGithubWebhook({
    rawBody,
    signatureHeader: request.headers.get("X-Hub-Signature-256"),
    eventType: request.headers.get("X-GitHub-Event"),
    deliveryId: request.headers.get("X-GitHub-Delivery"),
    webhookSecret: process.env.GITHUB_WEBHOOK_SECRET,
  });

  return NextResponse.json(result.body, { status: result.status });
}