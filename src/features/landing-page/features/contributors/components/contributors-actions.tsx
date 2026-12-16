import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { MOBILE_REPOSITORY_URL } from "@/config/constants";
import { GITHUB_LOGOS } from "@/data/github-logos";
import { cn } from "@/lib/utils";

export function ContributorsActions({ className }: { className?: string }) {
  const t = useTranslations("Contributors");

  return (
    <div className={cn("flex gap-3 max-sm:w-full max-sm:flex-col", className)}>
      <Button
        size="lg"
        variant="outline"
        className={cn(
          "h-12 rounded-full",
          "border-border bg-white/40 backdrop-blur-sm hover:bg-white/55",
          "dark:bg-black/30 dark:hover:bg-black/35",
        )}
        asChild
      >
        <Link
          href={MOBILE_REPOSITORY_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            src={GITHUB_LOGOS[0].src}
            alt={GITHUB_LOGOS[0].alt}
            className="size-5 rounded-full dark:hidden"
          />
          <Image
            src={GITHUB_LOGOS[1].src}
            alt={GITHUB_LOGOS[1].alt}
            className="size-5 rounded-full not-dark:hidden"
          />
          {t("starOnGithub")}
        </Link>
      </Button>
    </div>
  );
}
