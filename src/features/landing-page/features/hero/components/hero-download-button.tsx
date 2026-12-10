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
        "h-12 rounded-full px-7 text-base font-semibold",
        "bg-foreground text-background hover:bg-foreground/90 shadow-xs shadow-black/20",
      )}
    >
      <Download className="size-5" />
      Pobierz aplikację
    </Button>
  );
}
