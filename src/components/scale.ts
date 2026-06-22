export function computeScale(containerWidth: number, designWidth: number): number {
  if (containerWidth <= 0 || designWidth <= 0) return 1;
  return Math.min(1, containerWidth / designWidth);
}
