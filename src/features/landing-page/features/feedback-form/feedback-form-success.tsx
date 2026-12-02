"use client";

import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

interface FeedbackFormSuccessProps {
  onBackToForm: () => void;
}

export function FeedbackFormSuccess({
  onBackToForm,
}: FeedbackFormSuccessProps) {
  const t = useTranslations("Feedback");

  return (
    <div className="flex flex-col items-start">
      <h2 className="text-foreground text-3xl leading-tight font-normal sm:text-4xl">
        {t("successTitle")}
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        {t("successDescription")}
      </p>
      <Button
        type="button"
        onClick={onBackToForm}
        className="shadow-primary/20 mt-5 h-11 rounded-full px-5 shadow-lg"
      >
        <ArrowLeft aria-hidden="true" />
        {t("back")}
      </Button>
    </div>
  );
}
