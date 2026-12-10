import { useTranslations } from "next-intl";
import Image from "next/image";
import type { StaticImageData } from "next/image";

import DownloadQr from "@/assets/images/download-qr.svg";
import { SplitText } from "@/components/fancy/split-text";
import { LandingCard } from "@/features/landing-page/components";
import {
  DOWNLOAD_SECTION_ID,
  REVEAL_TRANSITION,
  VIEWPORT_OFFSET,
} from "@/features/landing-page/constants";

import { MOBILE_APP_STORE_LINKS } from "../constants";
import { DownloadBannerBallpit } from "./download-banner-ballpit";
import { MobileAppStoreButton } from "./mobile-app-store-button";

export function DownloadBannerCta() {
  const t = useTranslations("Footer");

  return (
    <LandingCard asChild className="bg-background h-120 select-none md:h-196">
      <section id={DOWNLOAD_SECTION_ID} className="scroll-mt-24">
        <DownloadBannerBallpit />
        <div className="from-background via-background/80 pointer-events-none absolute inset-x-0 top-0 h-3/5 bg-linear-to-b to-transparent" />

        <div className="pointer-events-none relative flex flex-col items-center px-6 pt-12 text-center md:pt-16">
          <SplitText
            tag="h2"
            viewportMargin={VIEWPORT_OFFSET}
            {...REVEAL_TRANSITION}
            text={t("downloadTitle")}
            className="text-foreground mb-4 block max-w-xl text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl md:text-6xl"
          />
          <p className="text-muted-foreground mb-8 max-w-md text-lg text-pretty">
            {t("downloadDescription")}
          </p>
          <div className="pointer-events-auto grid gap-4">
            <div className="border-border bg-background/80 hidden rounded-3xl border p-3 shadow-[0_16px_32px_-12px] shadow-black/20 backdrop-blur-md md:block">
              <Image
                src={DownloadQr as StaticImageData}
                alt={t("scanToDownload")}
                className="aspect-square w-full rounded-2xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {MOBILE_APP_STORE_LINKS.map((mobileAppStore) => (
                <MobileAppStoreButton
                  key={mobileAppStore.name}
                  mobileAppStore={mobileAppStore}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </LandingCard>
  );
}
