import {NextResponse } from "next/server";
import { subscriptions } from "@/lib/subscriptions";

export async function POST(request: Request) {
  const subscription: any = await request.json();

  const exists = subscriptions.some(
    (item:any) => item.endpoint === subscription.endpoint
  );

  if (!exists) {
    // @ts-ignore
    subscriptions.push(subscription);
  }

  return NextResponse.json({
    success: true,
    count: subscriptions.length,
  });
}