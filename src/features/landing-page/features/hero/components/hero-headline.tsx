"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { GradientText } from "@/components/fancy/gradient-text";
import { REVEAL_TRANSITION } from "@/features/landing-page/constants";
import { cn } from "@/lib/utils";

const LINE_REVEAL_TRANSITION = { ...REVEAL_TRANSITION, duration: 1.1 };

function HeadlineLine({ children }: { children: ReactNode }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <span className="block overflow-clip">
      <motion.span
        className="block"
        initial={shouldReduceMotion === true ? false : { y: "105%" }}
        animate={{ y: 0 }}
        transition={LINE_REVEAL_TRANSITION}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function HeroHeadline() {
  return (
    <h1
      className={cn(
        "pointer-events-none flex flex-col text-center lg:col-span-full lg:flex-row lg:gap-4 lg:whitespace-nowrap",
        "text-4xl leading-tight font-semibold tracking-tighter sm:text-6xl xl:text-7xl 2xl:text-8xl",
      )}
    >
      <HeadlineLine>Cały kampus PWr</HeadlineLine>
      <HeadlineLine>
        <GradientText>w&nbsp;twojej kieszeni.</GradientText>
      </HeadlineLine>
    </h1>
  );
}
