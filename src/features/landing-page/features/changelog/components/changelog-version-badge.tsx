import { cn } from "@/lib/utils";

export function ChangelogVersionBadge({
  versionName,
  isLatest,
}: {
  versionName: string;
  isLatest: boolean;
}) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 font-mono text-xs font-semibold",
        isLatest
          ? "bg-primary text-primary-foreground"
          : "bg-primary/10 text-primary",
      )}
    >
      v{versionName}
    </span>
  );
}
