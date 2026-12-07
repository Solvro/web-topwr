import { GradientText } from "@/components/fancy/gradient-text";
import { cn } from "@/lib/utils";

const HALF_CLASS_NAME = "block overflow-clip pb-[0.12em] -mb-[0.12em]";
const HALF_REVEAL_CLASS_NAME =
  "animate-hero-line-in block motion-reduce:animate-none";

export function HeroHeadline() {
  return (
    <h1
      className={cn(
        "pointer-events-none flex flex-col text-center lg:col-span-full lg:flex-row lg:gap-4 lg:whitespace-nowrap",
        "text-4xl leading-none font-semibold tracking-tighter sm:text-6xl xl:text-7xl 2xl:text-8xl",
      )}
    >
      <span className={HALF_CLASS_NAME}>
        <span className={HALF_REVEAL_CLASS_NAME}>Cały kampus PWr</span>
      </span>
      <span className={HALF_CLASS_NAME}>
        <span className={HALF_REVEAL_CLASS_NAME}>
          <GradientText className="*:*:-mb-[0.15em] *:*:pb-[0.15em]">
            w&nbsp;twojej kieszeni.
          </GradientText>
        </span>
      </span>
    </h1>
  );
}
