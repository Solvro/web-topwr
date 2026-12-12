"use client";

import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import Image from "next/image";

import { cn } from "@/lib/utils";

import type { AppFeature } from "../types";

const FADE_IN_TRANSITION = { duration: 0.5, ease: "easeOut" } as const;
const REMOVE_AFTER_FADE_IN_TRANSITION = {
  delay: FADE_IN_TRANSITION.duration,
  duration: 0,
};

export function AppFeaturePreview({
  feature,
  className,
}: {
  feature: AppFeature;
  className?: string;
}) {
  const t = useTranslations("AppFeatures.features");

  return (
    <div
      className={cn(
        "relative isolate aspect-video w-full overflow-hidden rounded-3xl md:aspect-10/9",
        className,
      )}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={feature.id}
          initial={{ opacity: 0, filter: "blur(4px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, transition: REMOVE_AFTER_FADE_IN_TRANSITION }}
          transition={FADE_IN_TRANSITION}
          className="absolute inset-0"
        >
          <Image
            src={feature.preview}
            alt={t(`${feature.id}.title`)}
            fill
            placeholder="blur"
            sizes="auto, (min-width: 1024px) 50vw, (min-width: 768px) 60vw, 100vw"
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-white/10 ring-inset"
      />
    </div>
  );
}
