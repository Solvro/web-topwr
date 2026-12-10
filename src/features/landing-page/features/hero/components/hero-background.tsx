"use client";

import { useTheme } from "next-themes";

import { Grainient } from "@/components/fancy/grainient";

/** Hard-coded because WebGL cannot read CSS variables, possible workaround using getComputedStyle is just ugly */
const LIGHT_COLORS = ["#ffffff", "#fffaf7", "#ffece3", "#ffcdb8", "#feae93"];
const DARK_COLORS = ["#121212", "#1d0f0b", "#6e2212", "#df381c", "#f47147"];
const GRADIENT_ANGLE = 180;
const LIGHT_GRAIN_AMOUNT = 0.05;
const DARK_GRAIN_AMOUNT = 0.08;

export function HeroBackground() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Grainient
      aria-hidden
      colors={isDark ? DARK_COLORS : LIGHT_COLORS}
      grainAmount={isDark ? DARK_GRAIN_AMOUNT : LIGHT_GRAIN_AMOUNT}
      angle={GRADIENT_ANGLE}
      interactive={false}
      clickSwirl={false}
      className="pointer-events-none absolute inset-0 -z-10"
    />
  );
}
