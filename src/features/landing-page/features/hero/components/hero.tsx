import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { HeroBackground } from "./hero-background";
import { HeroDownloadButton } from "./hero-download-button";
import { HeroFeaturePills } from "./hero-feature-pills";
import { HeroFloatingCard } from "./hero-floating-card";
import { HeroHeadline } from "./hero-headline";
import { HeroRating } from "./hero-rating";
import { PhoneModel } from "./phone-model";

const FADE_IN_CLASS_NAME = cn(
  "animate-in fade-in slide-in-from-bottom-4 fill-mode-both",
  "animation-duration-1000 [--tw-animation-delay:700ms]",
  "motion-reduce:animate-none",
);

export function Hero() {
  return (
    <section
      className={cn(
        "relative isolate h-(--hero-height) w-full overflow-x-clip",
        "border-border border-b",
        "[--hero-height:max(100dvh-(--spacing(17)),--spacing(160))]",
        "[--phone-slot-width:calc(var(--hero-height)*0.31+--spacing(16))]",
      )}
    >
      <HeroBackground />
      <div
        className={cn(
          "container mx-auto h-full px-4 py-8 text-center md:px-6",
          "grid grid-rows-[auto_auto_1fr_auto_auto] justify-items-center gap-5",
          "lg:grid-cols-[1fr_var(--phone-slot-width)_1fr] lg:grid-rows-[auto_1fr_auto] lg:gap-x-0",
          "lg:pt-10 lg:pb-[calc(var(--hero-height)*0.095-(--spacing(6)))]",
        )}
      >
        <HeroHeadline />

        <HeroFeaturePills
          className={cn(
            FADE_IN_CLASS_NAME,
            "row-start-2 lg:col-start-1 lg:row-start-2",
            "lg:mt-[calc(var(--hero-height)*0.08)] lg:-mr-2 lg:self-start lg:justify-self-end",
          )}
        />

        <HeroFloatingCard
          className={cn(
            FADE_IN_CLASS_NAME,
            "row-start-4 lg:col-start-3 lg:row-start-2",
            "lg:mb-[calc(var(--hero-height)*0.12)] lg:-ml-3 lg:self-end lg:justify-self-start",
          )}
        >
          <HeroRating />
        </HeroFloatingCard>

        <div
          className={cn(
            FADE_IN_CLASS_NAME,
            "row-start-5 flex gap-3 max-sm:w-full max-sm:flex-col lg:col-span-full lg:row-start-3",
          )}
        >
          <HeroDownloadButton />
          <Button
            size="lg"
            variant="outline"
            className={cn(
              "bg-background/60 rounded-full py-6 backdrop-blur-md",
              "dark:bg-background/70 dark:border-white/20",
              "dark:hover:bg-background/90 dark:hover:text-foreground dark:hover:border-white/40",
            )}
            asChild
          >
            <Link href="https://topwr.solvro.pl/" target="_blank">
              Zobacz, jak działa <ArrowUpRightIcon />
            </Link>
          </Button>
        </div>
      </div>

      <PhoneModel />
    </section>
  );
}
