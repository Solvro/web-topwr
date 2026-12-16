import { getTranslations } from "next-intl/server";

import { fetchQuery } from "@/features/backend";
import {
  LandingSection,
  LandingSectionDescription,
  LandingSectionHeader,
  LandingSectionTitle,
} from "@/features/landing-page/components";
import { Resource } from "@/features/resources";
import { cn } from "@/lib/utils";

import type { Contributor } from "../types";
import { getSortedContributors } from "../utils/get-sorted-contributors";
import { AnimatedContributorList } from "./animated-contributor-list";
import { ContributorsActions } from "./contributors-actions";

export async function Contributors() {
  const t = await getTranslations("Contributors");
  const { data: contributors } = await fetchQuery<{ data: Contributor[] }>(
    "?roles=true",
    { resource: Resource.Contributors, includeRelations: true },
  );
  const sortedContributors = getSortedContributors(contributors);

  return (
    <LandingSection className="border-border border-b py-28 md:py-44">
      <div
        className={cn(
          "grid items-center justify-items-center gap-y-10 text-center",
          "lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:justify-items-start lg:gap-x-16 lg:gap-y-0 lg:text-left",
        )}
      >
        <LandingSectionHeader className="mb-0 items-center lg:col-start-1 lg:row-start-2 lg:mb-10 lg:items-start">
          <LandingSectionTitle text={t("title")} hook={t("hook")} />
          <LandingSectionDescription>
            {t("description")}
          </LandingSectionDescription>
        </LandingSectionHeader>

        <AnimatedContributorList
          contributors={sortedContributors}
          className="lg:col-start-2 lg:row-span-full"
        />

        <ContributorsActions className="lg:col-start-1 lg:row-start-3" />
      </div>
    </LandingSection>
  );
}
