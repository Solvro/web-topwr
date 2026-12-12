"use client";

import { motion } from "motion/react";
import { useFormatter } from "next-intl";

import {
  REVEAL_TRANSITION,
  VIEWPORT_OFFSET,
} from "@/features/landing-page/constants";
import { cn } from "@/lib/utils";

import { TIMELINE_ITEM_WIDTH } from "../constants";
import type { ChangelogEntry } from "../types";

export function ChangelogTimelineItem({
  entry,
  index,
}: {
  entry: ChangelogEntry;
  index: number;
}) {
  const format = useFormatter();
  const releaseDate = format.dateTime(new Date(entry.releaseDate), {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <motion.li
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: VIEWPORT_OFFSET }}
      transition={{ ...REVEAL_TRANSITION, delay: index * 0.05 }}
      style={{ width: TIMELINE_ITEM_WIDTH }}
      className="flex shrink-0 snap-start flex-col"
    >
      <div className="flex items-center">
        <span className="border-primary flex size-4 shrink-0 items-center justify-center rounded-full border">
          <span className="bg-primary size-1.5 rounded-full" />
        </span>
        <span className="bg-primary/50 h-px flex-1" />
      </div>
      <div
        className={cn(
          "glass relative mt-6 mr-8 mb-2 flex flex-1 flex-col rounded-2xl px-5 pt-8 pb-12",
          "dark:inset-shadow-white/45",
        )}
      >
        <span className="m-auto text-center text-lg font-semibold text-balance">
          {entry.name}
        </span>
        <span className="text-muted-foreground absolute inset-x-0 bottom-4 text-center text-[0.625rem]">
          {releaseDate}
        </span>
      </div>
    </motion.li>
  );
}
