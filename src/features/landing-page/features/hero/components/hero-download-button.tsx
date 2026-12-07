"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DOWNLOAD_SECTION_ID } from "@/features/landing-page/constants";
import { cn } from "@/lib/utils";

const REDUCED_MOTION_MEDIA_QUERY = "(prefers-reduced-motion: reduce)";

function scrollToDownloadSection() {
  const isReducedMotion = window.matchMedia(REDUCED_MOTION_MEDIA_QUERY).matches;
  document.querySelector(`#${DOWNLOAD_SECTION_ID}`)?.scrollIntoView({
    behavior: isReducedMotion ? "auto" : "smooth",
    block: "start",
  });
}

export function HeroDownloadButton() {
  return (
    <Button
      size="lg"
      onClick={scrollToDownloadSection}
      className={cn(
        "rounded-full py-6",
        "from-gradient-1 to-gradient-2 bg-linear-to-br",
        "shadow-primary/50 shadow-[0_12px_32px_-12px] transition-shadow hover:shadow-[0_16px_40px_-10px]",
        "dark:bg-foreground dark:text-background dark:bg-none dark:shadow-black/60 dark:hover:bg-neutral-200",
      )}
    >
      <Download className="size-5" />
      Pobierz aplikację
    </Button>
  );
}
