export function getOccupancyPercent(occupied, capacity) {
  if (!capacity) {
    return 0;
  }

  return Math.min(100, Math.round((occupied / capacity) * 100));
}
