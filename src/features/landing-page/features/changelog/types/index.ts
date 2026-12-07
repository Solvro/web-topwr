export interface ChangelogEntry {
  id: string | number;
  name: string;
  versionName: string;
  releaseDate: string;
}

export interface ChangelogVersion {
  name: string;
  entries: ChangelogEntry[];
}
