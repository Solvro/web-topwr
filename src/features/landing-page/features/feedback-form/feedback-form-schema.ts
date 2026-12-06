import * as z from "zod";

export const feedbackCategories = ["feature", "praise", "bug"] as const;

export function createFeedbackFormSchema(messages: {
  invalidEmail: string;
  emailMax: string;
  categoryRequired: string;
  messageRequired: string;
  messageMax: string;
}) {
  return z.object({
    email: z
      .string()
      .trim()
      .email(messages.invalidEmail)
      .max(254, messages.emailMax)
      .or(z.literal("")),
    category: z.enum([...feedbackCategories], {
      errorMap: () => ({ message: messages.categoryRequired }),
    }),
    message: z
      .string()
      .trim()
      .min(1, messages.messageRequired)
      .max(1000, messages.messageMax),
  });
}

export type FeedbackFormValues = z.infer<
  ReturnType<typeof createFeedbackFormSchema>
>;
