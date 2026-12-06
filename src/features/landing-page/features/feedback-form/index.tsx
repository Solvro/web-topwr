"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { sendFeedback } from "./actions/send-feedback";
import { FeedbackFormBaner } from "./feedback-form-baner";
import { FeedbackFormFields } from "./feedback-form-fields";
import { createFeedbackFormSchema } from "./feedback-form-schema";
import type { FeedbackFormValues } from "./feedback-form-schema";
import { FeedbackFormSuccess } from "./feedback-form-success";

export function FeedbackForm() {
  const t = useTranslations("Feedback");
  const [submitted, setSubmitted] = useState(false);
  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(
      createFeedbackFormSchema({
        invalidEmail: t("validation.invalidEmail"),
        emailMax: t("validation.emailMax"),
        categoryRequired: t("validation.categoryRequired"),
        messageRequired: t("validation.messageRequired"),
        messageMax: t("validation.messageMax"),
      }),
    ),
    defaultValues: {
      email: "",
      category: undefined,
      message: "",
    },
    mode: "onChange",
  });

  async function handleSubmit(values: FeedbackFormValues) {
    try {
      const result = await sendFeedback(values);

      if (result !== "success") {
        toast.error(
          result === "rate-limited" ? t("rateLimitError") : t("submitError"),
        );
        return;
      }

      setSubmitted(true);
    } catch {
      toast.error(t("submitError"));
    }
  }

  function handleBackToForm() {
    form.reset();
    setSubmitted(false);
  }

  return (
    <section className="w-full">
      <div className="container mx-auto px-2 md:px-6">
        <div className="border-border/60 bg-background grid w-full grid-cols-1 overflow-hidden rounded-3xl border shadow-sm md:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.4fr)]">
          <FeedbackFormBaner />

          <div className="flex min-h-150 w-full flex-col justify-center px-5 py-6 sm:px-7 md:min-h-156 md:px-8 md:py-8">
            {submitted ? (
              <FeedbackFormSuccess onBackToForm={handleBackToForm} />
            ) : (
              <FeedbackFormFields form={form} onSubmit={handleSubmit} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
