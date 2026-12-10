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
  "animate-in fade-in slide-in-from-bottom-4 fill-mode-both animation-duration-1000 delay-700",
  "motion-reduce:animate-none",
);

export function Hero() {
  return (
    <section className="border-border relative isolate h-[calc(100dvh-(--spacing(17)))] min-h-160 w-full overflow-x-clip border-b">
      <HeroBackground />
      <div
        className={cn(
          "container mx-auto grid h-full grid-rows-[auto_1fr_auto_auto] justify-items-center gap-5 px-4 pt-8 pb-4 text-center md:px-6 md:pb-6",
          "lg:grid-cols-[1fr_22rem_1fr] lg:grid-rows-[auto_1fr_auto] lg:pt-10 lg:pb-14",
        )}
      >
        <HeroHeadline />

        <HeroFeaturePills
          className={cn(
            FADE_IN_CLASS_NAME,
            "max-lg:hidden lg:col-start-1 lg:row-start-2 lg:mt-16 lg:self-start lg:justify-self-end",
          )}
        />

        <HeroFloatingCard
          className={cn(
            FADE_IN_CLASS_NAME,
            "glass rounded-2xl px-5 py-4 dark:inset-shadow-white/45",
            "row-start-3 lg:col-start-3 lg:row-start-2 lg:mb-24 lg:self-end lg:justify-self-start",
          )}
        >
          <HeroRating />
        </HeroFloatingCard>

        <div
          className={cn(
            FADE_IN_CLASS_NAME,
            "row-start-4 flex gap-3 max-lg:-mt-2 max-sm:w-full max-sm:flex-col lg:col-span-full lg:row-start-3",
          )}
        >
          <HeroDownloadButton />
          <Button
            size="lg"
            variant="outline"
            className={cn(
              "h-12 rounded-full max-sm:self-center",
              "border-border bg-white/40 backdrop-blur-sm hover:bg-white/55",
              "dark:bg-black/30 dark:hover:bg-black/35",
            )}
            asChild
          >
            <Link href="https://topwr.solvro.pl/" target="_blank">
              Zobacz, jak działa <ArrowUpRightIcon />
            </Link>
          </Button>
        </div>

        <PhoneModel className="relative row-start-2 w-full self-stretch max-lg:-my-8 lg:absolute lg:inset-0" />
      </div>
    </section>
  );
}
