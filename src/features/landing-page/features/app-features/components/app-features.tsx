"use client";

import { useTranslations } from "next-intl";

import {
  LandingSection,
  LandingSectionDescription,
  LandingSectionHeader,
  LandingSectionTitle,
} from "@/features/landing-page/components";
import { cn } from "@/lib/utils";

import { APP_FEATURES } from "../constants";
import { useFeatureAutoSwitch } from "../hooks/use-feature-auto-switch";
import { AppFeatureListItem } from "./app-feature-list-item";
import { AppFeaturePreview } from "./app-feature-preview";

export function AppFeatures() {
  const t = useTranslations("AppFeatures");
  const { containerRef, activeIndex, selectFeature } = useFeatureAutoSwitch(
    APP_FEATURES.length,
  );

  return (
    <LandingSection ref={containerRef}>
      <div
        className={cn(
          "grid items-center gap-6 md:grid-cols-[3fr_2fr] md:gap-x-12",
          "lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-16 lg:gap-y-0",
        )}
      >
        <LandingSectionHeader className="mb-6 md:col-span-full lg:col-span-1 lg:col-start-1 lg:row-start-2 lg:mb-10">
          <LandingSectionTitle text={t("title")} />
          <LandingSectionDescription>
            {t("description")}
          </LandingSectionDescription>
        </LandingSectionHeader>

        <AppFeaturePreview
          feature={APP_FEATURES[activeIndex]}
          className="lg:col-start-2 lg:row-span-full"
        />

        <ul className="border-border flex flex-col border-l lg:col-start-1 lg:row-start-3">
          {APP_FEATURES.map((feature, index) => (
            <AppFeatureListItem
              key={feature.id}
              feature={feature}
              isActive={index === activeIndex}
              onSelect={() => {
                selectFeature(index);
              }}
            />
          ))}
        </ul>
      </div>
    </LandingSection>
  );
}
