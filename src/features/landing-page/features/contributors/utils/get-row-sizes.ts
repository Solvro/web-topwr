import { MIN_ITEMS_PER_ROW } from "../constants";

const ROW_SHRINK_PASSES = [
  [3, 1],
  [-1, 1],
];

function getBalancedRowSizes(itemCount: number, rowCount: number) {
  const baseRowSize = Math.floor(itemCount / rowCount);
  const extraItems = itemCount % rowCount;
  return Array.from(
    { length: rowCount },
    (_, rowIndex) => baseRowSize + (rowIndex < extraItems ? 1 : 0),
  );
}

function findStaggeredRowSizes(
  itemCount: number,
  rowCount: number,
  maxPerRow: number,
  shrinks: number[],
) {
  const isRowSizeAllowed = (rowSize: number) =>
    rowSize >= MIN_ITEMS_PER_ROW && rowSize <= maxPerRow;

  const canFillRows = (items: number, rows: number) =>
    items >= rows * MIN_ITEMS_PER_ROW && items <= rows * maxPerRow;

  function findRowSizesBelow(
    previousRowSize: number,
    remainingItems: number,
    remainingRows: number,
  ): number[] | null {
    if (remainingRows === 0) {
      return remainingItems === 0 ? [] : null;
    }
    if (!canFillRows(remainingItems, remainingRows)) {
      return null;
    }
    for (const shrink of shrinks) {
      const rowSize = previousRowSize - shrink;
      if (!isRowSizeAllowed(rowSize)) {
        continue;
      }
      const rowSizesBelow = findRowSizesBelow(
        rowSize,
        remainingItems - rowSize,
        remainingRows - 1,
      );
      if (rowSizesBelow != null) {
        return [rowSize, ...rowSizesBelow];
      }
    }
    return null;
  }

  for (
    let firstRowSize = maxPerRow;
    firstRowSize >= MIN_ITEMS_PER_ROW;
    firstRowSize--
  ) {
    const rowSizesBelow = findRowSizesBelow(
      firstRowSize,
      itemCount - firstRowSize,
      rowCount - 1,
    );
    if (rowSizesBelow != null) {
      return [firstRowSize, ...rowSizesBelow];
    }
  }
  return null;
}

export function getRowSizes(itemCount: number, maxPerRow: number) {
  if (itemCount <= maxPerRow) {
    return [itemCount];
  }
  const minRowCount = Math.ceil(itemCount / maxPerRow);
  const maxRowCount = Math.floor(itemCount / MIN_ITEMS_PER_ROW);

  for (let rowCount = minRowCount; rowCount <= maxRowCount; rowCount++) {
    for (const shrinks of ROW_SHRINK_PASSES) {
      const rowSizes = findStaggeredRowSizes(
        itemCount,
        rowCount,
        maxPerRow,
        shrinks,
      );
      if (rowSizes != null) {
        return rowSizes;
      }
    }
  }
  return getBalancedRowSizes(itemCount, minRowCount);
}
