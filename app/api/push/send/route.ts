import { NextResponse } from "next/server";
import { webpush } from "@/lib/webPush";
import { subscriptions } from "@/lib/subscriptions";

export const runtime = "nodejs";

export async function POST() {
  const payload = JSON.stringify({
    title: "Test Web Push",
    body: "Powiadomienie działa z Next.js 🎉",
    url: "/",
  });

  const results = await Promise.allSettled(
    subscriptions.map((subscription) =>
      webpush.sendNotification(subscription, payload)
    )
  );

  return NextResponse.json({
    success: true,
    sent: results.filter((r) => r.status === "fulfilled").length,
    failed: results.filter((r) => r.status === "rejected").length,
  });
}