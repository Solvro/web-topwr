import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { SubmitHandler, UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { feedbackCategories } from "./feedback-form-schema";
import type { FeedbackFormValues } from "./feedback-form-schema";

interface FeedbackFormFieldsProps {
  form: UseFormReturn<FeedbackFormValues>;
  onSubmit: SubmitHandler<FeedbackFormValues>;
}

export function FeedbackFormFields({
  form,
  onSubmit,
}: FeedbackFormFieldsProps) {
  const t = useTranslations("Feedback");

  return (
    <>
      <h2 className="text-foreground text-3xl leading-tight font-normal sm:text-4xl">
        {t("heading")}
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">{t("prompt")}</p>

      <Form {...form}>
        <form
          className="mt-5 space-y-3"
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
        >
          <FormField
            name="email"
            control={form.control}
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className="text-xs">{t("emailLabel")}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    placeholder={t("emailPlaceholder")}
                    autoComplete="email"
                    className="border-border bg-background placeholder:text-muted-foreground/80 h-9 rounded-md px-3 text-sm"
                  />
                </FormControl>
                <FormDescription className="text-xs">
                  {t("emailDescription")}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="category"
            control={form.control}
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className="text-xs">{t("categoryLabel")}</FormLabel>
                <div
                  aria-label={t("categoryLabel")}
                  className="flex flex-wrap gap-1.5"
                  role="radiogroup"
                >
                  {feedbackCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      role="radio"
                      aria-checked={field.value === category}
                      onClick={() => {
                        field.onChange(category);
                      }}
                      className={`focus-visible:ring-primary cursor-pointer rounded-lg px-3 py-1.5 text-[11px] leading-none text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 ${
                        field.value === category
                          ? "bg-gradient-1"
                          : "bg-gradient-1/50 hover:bg-gradient-1/75"
                      }`}
                    >
                      {t(`categories.${category}`)}
                    </button>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="message"
            control={form.control}
            render={({ field }) => (
              <FormItem className="gap-1">
                <FormLabel className="text-xs">{t("messageLabel")}</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder={t("messagePlaceholder")}
                    className="border-border bg-background placeholder:text-muted-foreground/80 field-sizing-fixed h-24 resize-none overflow-y-auto rounded-md px-3 py-2 text-sm sm:h-28"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {form.formState.errors.root?.server !== undefined && (
            <p className="text-destructive text-sm" role="alert">
              {form.formState.errors.root.server.message}
            </p>
          )}

          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="shadow-primary/20 h-10 rounded-full px-5 text-sm shadow-lg"
          >
            {form.formState.isSubmitting ? t("sending") : t("submit")}
            <ArrowRight aria-hidden="true" />
          </Button>
        </form>
      </Form>
    </>
  );
}
