import type { PhonePose } from "./types";

/**
 * Application store rating details displayed in the hero section.
 */
export const APP_RATING = {
  score: 4.8,
  reviewsCount: 2500,
} as const;

export const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";

export const DESKTOP_PHONE_POSE: PhonePose = {
  x: 0,
  y: 0.04,
  height: 0.66,
  rotationX: -0.04,
  rotationY: -0.38,
};

export const MOBILE_PHONE_POSE: PhonePose = {
  x: 0,
  y: 0,
  height: 0.39,
  rotationX: -0.04,
  rotationY: -0.3,
};
