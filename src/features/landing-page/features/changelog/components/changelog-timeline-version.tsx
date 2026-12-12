import type { ChangelogVersion } from "../types";
import { ChangelogTimelineItem } from "./changelog-timeline-item";
import { ChangelogVersionBadge } from "./changelog-version-badge";

export function ChangelogTimelineVersion({
  version,
  isLatest,
}: {
  version: ChangelogVersion;
  isLatest: boolean;
}) {
  return (
    <li className="group relative flex shrink-0 flex-col">
      <span
        aria-hidden
        className="border-primary/40 absolute inset-y-0 right-4 border-r border-dashed group-last:hidden"
      />
      <h3 className="sticky left-0 mr-8 h-8 w-fit">
        <ChangelogVersionBadge versionName={version.name} isLatest={isLatest} />
      </h3>
      <ol className="flex flex-1">
        {version.entries.map((entry, index) => (
          <ChangelogTimelineItem key={entry.id} entry={entry} index={index} />
        ))}
      </ol>
    </li>
  );
}
