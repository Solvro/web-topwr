import type { Contributor } from "../types";
import { hasContributorPhoto } from "./has-contributor-photo";

const ROLE_PRIORITY = ["product owner", "project manager", "techlead"];

function getRolePriority(roleName: string) {
  const normalizedRoleName = roleName.toLowerCase();
  const priority = ROLE_PRIORITY.findIndex((fragment) =>
    normalizedRoleName.includes(fragment),
  );
  return priority === -1 ? ROLE_PRIORITY.length : priority;
}

const getContributorPriority = (contributor: Contributor) =>
  Math.min(
    ROLE_PRIORITY.length,
    ...contributor.roles.map((role) => getRolePriority(role.name)),
  );

export const getSortedContributors = (contributors: Contributor[]) =>
  contributors.toSorted(
    (first, second) =>
      Number(hasContributorPhoto(second)) -
        Number(hasContributorPhoto(first)) ||
      getContributorPriority(first) - getContributorPriority(second),
  );
