"use server";

import { getTranslations } from "next-intl/server";

import { env } from "@/config/env";
import { serverLogger } from "@/features/logging/server";

import { DISCORD_WEBHOOK_TIMEOUT_MS } from "../constants";
import { createFeedbackFormSchema } from "../feedback-form-schema";
import type { FeedbackFormValues } from "../feedback-form-schema";
import {
  isFeedbackRateLimited,
  registerFeedbackSubmission,
} from "../lib/feedback-rate-limit";
import { getClientIpAddress } from "../utils/get-client-ip-address.server";

type SendFeedbackResult = "success" | "rate-limited" | "error";

async function getFeedbackSchema() {
  const t = await getTranslations("Feedback");
  return createFeedbackFormSchema({
    invalidEmail: t("validation.invalidEmail"),
    emailMax: t("validation.emailMax"),
    categoryRequired: t("validation.categoryRequired"),
    messageRequired: t("validation.messageRequired"),
    messageMax: t("validation.messageMax"),
  });
}

async function postFeedbackToDiscord(
  webhookUrl: string,
  { email, category, message }: FeedbackFormValues,
) {
  return fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      allowed_mentions: { parse: [] },
      embeds: [
        {
          title: "Feedback",
          fields: [
            { name: "Category", value: category, inline: true },
            { name: "Email", value: email || "Not provided", inline: true },
            { name: "Message", value: message },
          ],
          timestamp: new Date().toISOString(),
        },
      ],
    }),
    signal: AbortSignal.timeout(DISCORD_WEBHOOK_TIMEOUT_MS),
  });
}

export async function sendFeedback(
  values: FeedbackFormValues,
): Promise<SendFeedbackResult> {
  if (env.DISCORD_FEEDBACK_WEBHOOK_URL === undefined) {
    serverLogger.error("Feedback webhook is not configured");
    return "error";
  }

  const ipAddress = await getClientIpAddress();
  if (ipAddress === null) {
    serverLogger.warn("Client IP address unavailable, skipping rate limit");
  } else if (isFeedbackRateLimited(ipAddress)) {
    return "rate-limited";
  } else {
    registerFeedbackSubmission(ipAddress);
  }

  const feedbackSchema = await getFeedbackSchema();
  const parsedFeedback = feedbackSchema.safeParse(values);
  if (!parsedFeedback.success) {
    return "error";
  }

  try {
    const discordResponse = await postFeedbackToDiscord(
      env.DISCORD_FEEDBACK_WEBHOOK_URL,
      parsedFeedback.data,
    );
    if (!discordResponse.ok) {
      serverLogger.error(
        { status: discordResponse.status },
        "Discord rejected feedback submission",
      );
      return "error";
    }
  } catch (error) {
    serverLogger.error({ err: error }, "Failed to deliver feedback to Discord");
    return "error";
  }

  return "success";
}
