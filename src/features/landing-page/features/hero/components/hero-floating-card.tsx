import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export function HeroFloatingCard({
  className,
  asChild = false,
  ...props
}: ComponentProps<"div"> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "div";

  return (
    <Component
      className={cn("lg:glass lg:rounded-2xl lg:px-5 lg:py-4", className)}
      {...props}
    />
  );
}
