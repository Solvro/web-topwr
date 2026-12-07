"use client";

import { useTheme } from "next-themes";

import { Grainient } from "@/components/fancy/grainient";

const LIGHT_COLORS = ["#ffffff", "#ffffff", "#fff3ee", "#ffdccf", "#fcb79f"];
const DARK_COLORS = ["#121212", "#1d0f0b", "#6e2212", "#df381c", "#f47147"];
const GRADIENT_ANGLE = 180;
const LIGHT_GRAIN_AMOUNT = 0.06;
const DARK_GRAIN_AMOUNT = 0.08;
const LIGHT_SOFTNESS = 0.15;
const DARK_SOFTNESS = 1;
const LIGHT_SPEED = 0.4;
const DARK_SPEED = 1;
const LIGHT_FLOW = 0.6;
const DARK_FLOW = 0.8;

export function HeroBackground() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Grainient
      aria-hidden
      colors={isDark ? DARK_COLORS : LIGHT_COLORS}
      grainAmount={isDark ? DARK_GRAIN_AMOUNT : LIGHT_GRAIN_AMOUNT}
      softness={isDark ? DARK_SOFTNESS : LIGHT_SOFTNESS}
      speed={isDark ? DARK_SPEED : LIGHT_SPEED}
      flow={isDark ? DARK_FLOW : LIGHT_FLOW}
      angle={GRADIENT_ANGLE}
      interactive={false}
      clickSwirl={false}
      className="pointer-events-none absolute inset-0 -z-10"
    />
  );
}
