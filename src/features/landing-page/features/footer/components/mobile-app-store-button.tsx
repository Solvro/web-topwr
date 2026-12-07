import { useTranslations } from "next-intl";
import Image from "next/image";

import { Button } from "@/components/ui/button";

import type { MobileAppStoreLink } from "../types";
import { FooterLink } from "./footer-link";

export function MobileAppStoreButton({
  mobileAppStore,
}: {
  mobileAppStore: MobileAppStoreLink;
}) {
  const t = useTranslations("Footer");

  return (
    <Button
      className="border-border bg-background/80 text-foreground hover:bg-background/90 h-auto justify-start gap-3 rounded-xl border py-2.5 shadow-[0_16px_32px_-12px] shadow-black/20 backdrop-blur-md"
      asChild
    >
      <FooterLink href={mobileAppStore.href}>
        <Image src={mobileAppStore.logo} alt="" className="size-5 shrink-0" />
        <span className="flex flex-col text-left leading-tight">
          <span className="text-muted-foreground text-xs">
            {t("downloadFrom")}
          </span>
          <span className="font-semibold">{mobileAppStore.name}</span>
        </span>
      </FooterLink>
    </Button>
  );
}
