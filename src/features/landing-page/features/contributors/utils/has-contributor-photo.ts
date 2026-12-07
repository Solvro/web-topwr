import type { Contributor } from "../types";

export const hasContributorPhoto = (contributor: Contributor) =>
  contributor.photoKey != null && contributor.photoKey !== "";
