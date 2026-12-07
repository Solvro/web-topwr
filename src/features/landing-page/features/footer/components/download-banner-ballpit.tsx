"use client";

import { useInView } from "motion/react";
import type { StaticImageData } from "next/image";
import { useRef } from "react";

import SolvroLogoColor from "@/assets/logos/solvro-color.svg";
import ToPWRLogoWhite from "@/assets/logos/topwr-white.svg";
import { Ballpit } from "@/components/fancy/ballpit";
import type { BallpitDecal } from "@/components/fancy/ballpit";
import { VIEWPORT_OFFSET } from "@/features/landing-page/constants";

const BALLPIT_COLORS = [
  "var(--primary)",
  "var(--color-gradient-1)",
  "var(--color-gradient-2)",
  "var(--sidebar-primary)",
  "var(--foreground)",
  "var(--primary-foreground)",
];

const BALLPIT_DECALS = [
  { src: (ToPWRLogoWhite as StaticImageData).src, target: "dark" },
  {
    src: (SolvroLogoColor as StaticImageData).src,
    target: "light",
    hasOwnColors: true,
  },
] satisfies BallpitDecal[];

export function DownloadBannerBallpit() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, {
    once: true,
    margin: VIEWPORT_OFFSET,
  });

  return (
    <div ref={containerRef} className="absolute inset-0">
      {isInView ? (
        <Ballpit
          count={120}
          colors={BALLPIT_COLORS}
          decals={BALLPIT_DECALS}
          decalSize={0.6}
          material="satin"
          minSize={0.55}
          maxSize={1.05}
          gravity={0.7}
          wallBounce={0.8}
          cursorSize={1.3}
          lightIntensity={0.8}
        />
      ) : null}
    </div>
  );
}
