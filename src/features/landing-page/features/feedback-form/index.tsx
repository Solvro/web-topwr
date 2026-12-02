"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";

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
    form.clearErrors("root");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        form.setError("root.server", { message: t("submitError") });
        return;
      }

      setSubmitted(true);
    } catch {
      form.setError("root.server", {
        message: t("submitError"),
      });
    }
  }

  function handleBackToForm() {
    form.reset();
    setSubmitted(false);
  }

  return (
    <section className="bg-background relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-8 sm:px-8 sm:py-12">
      <div className="border-border/60 bg-background grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border shadow-sm md:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.4fr)]">
        <FeedbackFormBaner />

        <div className="flex min-h-[480px] w-full flex-col justify-center px-5 py-6 sm:px-7 md:min-h-[520px] md:px-8 md:py-8">
          {submitted ? (
            <FeedbackFormSuccess onBackToForm={handleBackToForm} />
          ) : (
            <FeedbackFormFields form={form} onSubmit={handleSubmit} />
          )}
        </div>
      </div>
    </section>
  );
}
