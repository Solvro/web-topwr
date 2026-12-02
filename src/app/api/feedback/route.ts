import { NextResponse } from "next/server";

import { env } from "@/config/env";
import { createFeedbackFormSchema } from "@/features/landing-page";
import { serverLogger } from "@/features/logging/server";

const feedbackSchema = createFeedbackFormSchema({
  invalidEmail: "Invalid email address",
  emailMax: "Email address is too long",
  categoryRequired: "Choose a feedback category",
  messageRequired: "Message is required",
  messageMax: "Message is too long",
});

export async function POST(request: Request) {
  if (env.DISCORD_FEEDBACK_WEBHOOK_URL === undefined) {
    serverLogger.error("Feedback webhook is not configured");
    return NextResponse.json(
      { error: "Feedback submission failed" },
      { status: 503 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsedFeedback = feedbackSchema.safeParse(payload);
  if (!parsedFeedback.success) {
    return NextResponse.json(
      { error: "Invalid feedback data" },
      { status: 400 },
    );
  }

  const { email, category, message } = parsedFeedback.data;

  try {
    const discordResponse = await fetch(env.DISCORD_FEEDBACK_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: "New ToPWR feedback",
            description: message,
            fields: [
              { name: "Category", value: category, inline: true },
              { name: "Email", value: email || "Not provided", inline: true },
            ],
            timestamp: new Date().toISOString(),
          },
        ],
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!discordResponse.ok) {
      serverLogger.error(
        { status: discordResponse.status },
        "Discord rejected feedback submission",
      );
      return NextResponse.json(
        { error: "Feedback submission failed" },
        { status: 502 },
      );
    }
  } catch (error) {
    serverLogger.error({ err: error }, "Failed to deliver feedback to Discord");
    return NextResponse.json(
      { error: "Feedback submission failed" },
      { status: 502 },
    );
  }

  return NextResponse.json({ success: true });
}
