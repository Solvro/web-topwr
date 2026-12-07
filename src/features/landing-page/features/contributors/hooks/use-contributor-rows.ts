import { useRef, useSyncExternalStore } from "react";

import {
  ITEM_EFFECTIVE_WIDTH,
  ITEM_OVERLAP,
  MAX_ITEMS_PER_ROW,
} from "../constants";
import type { Contributor } from "../types";
import { getRowSizes } from "../utils/get-row-sizes";

const getMaxItemsPerRow = (containerWidth: number) =>
  Math.min(
    MAX_ITEMS_PER_ROW,
    Math.max(
      1,
      Math.floor((containerWidth - ITEM_OVERLAP) / ITEM_EFFECTIVE_WIDTH),
    ),
  );

function splitIntoRows<T>(items: T[], rowSizes: number[]) {
  let startIndex = 0;
  return rowSizes.map((rowSize) => {
    const row = {
      startIndex,
      items: items.slice(startIndex, startIndex + rowSize),
    };
    startIndex += rowSize;
    return row;
  });
}

function useMaxItemsPerRow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const maxPerRowRef = useRef(MAX_ITEMS_PER_ROW);

  const subscribe = (onStoreChange: () => void) => {
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const maxPerRow = getMaxItemsPerRow(entry.contentRect.width);
        if (maxPerRow !== maxPerRowRef.current) {
          maxPerRowRef.current = maxPerRow;
          onStoreChange();
        }
      }
    });
    if (containerRef.current != null) {
      observer.observe(containerRef.current);
    }
    return () => {
      observer.disconnect();
    };
  };

  const maxPerRow = useSyncExternalStore(
    subscribe,
    () => maxPerRowRef.current,
    () => MAX_ITEMS_PER_ROW,
  );

  return { containerRef, maxPerRow };
}

export function useContributorRows(contributors: Contributor[]) {
  const { containerRef, maxPerRow } = useMaxItemsPerRow();
  const rows = splitIntoRows(
    contributors,
    getRowSizes(contributors.length, maxPerRow),
  );

  return { containerRef, rows };
}
