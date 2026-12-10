import { CalendarDaysIcon, CompassIcon, MapIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { HeroFloatingCard } from "./hero-floating-card";

const FEATURES = [
  {
    icon: MapIcon,
    label: "Mapa budynków",
    offsetClassName: "lg:-translate-x-8",
  },
  {
    icon: CalendarDaysIcon,
    label: "Wydarzenia",
    offsetClassName: "lg:translate-x-2",
  },
  {
    icon: CompassIcon,
    label: "Przewodnik po kampusie",
    offsetClassName: "lg:-translate-x-5",
  },
];

export function HeroFeaturePills({ className }: { className?: string }) {
  return (
    <ul
      className={cn(
        "flex flex-wrap justify-center gap-x-4 gap-y-2 lg:flex-col lg:items-end lg:gap-4",
        className,
      )}
    >
      {FEATURES.map(({ icon: Icon, label, offsetClassName }) => (
        <HeroFloatingCard
          key={label}
          asChild
          className={cn(
            "flex items-center gap-2 lg:rounded-full lg:px-4 lg:py-2.5",
            "text-muted-foreground lg:text-foreground lg:font-medium",
            offsetClassName,
          )}
        >
          <li>
            <Icon className="text-primary size-4 lg:size-5" />
            {label}
          </li>
        </HeroFloatingCard>
      ))}
    </ul>
  );
}
