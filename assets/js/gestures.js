export function countExtendedFingers(lms) {
  const wrist = lms[0];
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let count = 0;
  for (const [tip, pip] of [[8, 6], [12, 10], [16, 14], [20, 18]]) {
    if (d(lms[tip], wrist) > d(lms[pip], wrist) * 1.15) count++;
  }
  // Thumb is extended when its tip is far from the index-finger base.
  if (d(lms[4], lms[5]) > d(lms[0], lms[5]) * 0.55) count++;
  return count;
}
