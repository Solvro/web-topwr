import {
  FEEDBACK_RATE_LIMIT_WINDOW_MS,
  MAX_FEEDBACK_SUBMISSIONS_PER_WINDOW,
} from "../constants";

const submissionCountsByIpAddress = new Map<string, number>();

export function isFeedbackRateLimited(ipAddress: string): boolean {
  return (
    (submissionCountsByIpAddress.get(ipAddress) ?? 0) >=
    MAX_FEEDBACK_SUBMISSIONS_PER_WINDOW
  );
}

export function registerFeedbackSubmission(ipAddress: string) {
  const submissionCount = submissionCountsByIpAddress.get(ipAddress);
  if (submissionCount !== undefined) {
    submissionCountsByIpAddress.set(ipAddress, submissionCount + 1);
    return;
  }

  submissionCountsByIpAddress.set(ipAddress, 1);
  setTimeout(() => {
    submissionCountsByIpAddress.delete(ipAddress);
  }, FEEDBACK_RATE_LIMIT_WINDOW_MS);
}
