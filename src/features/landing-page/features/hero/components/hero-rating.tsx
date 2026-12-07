import { Star, StarHalf } from "lucide-react";

import { declineNumeric } from "@/features/polish";
import { cn } from "@/lib/utils";

import { APP_RATING } from "../constants";
import { formatRatingCount } from "../utils/format-rating-count";

const STAR_COUNT = 5;
const FILLED_STAR_CLASS_NAME = cn(
  "size-5 lg:size-4",
  "fill-primary text-primary dark:fill-foreground dark:text-foreground",
);

export function HeroRating() {
  const fullStars = Math.floor(APP_RATING.score);
  const remainder = APP_RATING.score - fullStars;
  const hasHalfStar = remainder >= 0.25;

  const formattedScore = APP_RATING.score.toString().replace(".", ",");
  const formattedReviewsCount = formatRatingCount(APP_RATING.reviewsCount);

  const declinedNoun = declineNumeric(
    APP_RATING.reviewsCount,
    "ocena",
    "oceny",
    "ocen",
  )
    .split(" ")
    .slice(1)
    .join(" ");

  /* eslint-disable react/no-array-index-key */
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1.5 max-lg:justify-center",
        "text-sm sm:text-base lg:text-left",
        "lg:grid lg:grid-cols-[auto_auto] lg:gap-x-4 lg:gap-y-1",
      )}
    >
      <div className="flex items-center gap-1 lg:contents">
        <div className="flex gap-1 lg:col-start-2 lg:row-start-1 lg:gap-0.5">
          {Array.from({ length: STAR_COUNT }).map((_, index) => {
            if (index < fullStars) {
              return <Star key={index} className={FILLED_STAR_CLASS_NAME} />;
            }
            if (index === fullStars && hasHalfStar) {
              return (
                <StarHalf key={index} className={FILLED_STAR_CLASS_NAME} />
              );
            }
            return <Star key={index} className="size-5 opacity-0 lg:size-4" />;
          })}
        </div>
        <span
          className={cn(
            "font-bold lg:text-5xl lg:leading-none lg:tracking-tight",
            "lg:col-start-1 lg:row-span-2 lg:row-start-1",
          )}
        >
          {formattedScore}
        </span>
      </div>

      <p className="text-muted-foreground lg:dark:text-foreground/75 text-xs text-pretty sm:text-sm lg:col-start-2">
        <span className="hidden sm:inline lg:hidden" aria-hidden="true">
          •{" "}
        </span>
        ponad {formattedReviewsCount}&nbsp;{declinedNoun} w&nbsp;App&nbsp;Store
        i&nbsp;Google&nbsp;Play
      </p>
    </div>
  );
}
