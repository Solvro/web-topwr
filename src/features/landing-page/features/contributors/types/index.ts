import type { Resource } from "@/features/resources";
import type {
  ResourceDataType,
  ResourceDataWithRelations,
} from "@/features/resources/types";

export type Contributor = Omit<
  ResourceDataWithRelations<Resource.Contributors>,
  "roles"
> & {
  roles: ResourceDataType<Resource.Roles>[];
};

export interface HoveredItemInfo {
  index: number;
  rowStart: number;
  rowEnd: number;
  x: number;
  y: number;
}

export interface AnimationTransforms {
  scale: number;
  translateY: number;
  translateX: number;
  zIndex: number;
}
