import type { LucideIcon } from "lucide-react";
import type { Messages } from "next-intl";

export interface AppFeature {
  id: Extract<keyof Messages["AppFeatures"]["features"], string>;
  icon: LucideIcon;
  hue: number;
}
