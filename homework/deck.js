export const actions = ['like', 'pass', 'skip'];

export function nextProfile(profiles, history) {
  return profiles[history.length] || null;
}

export function score(history) {
  return history.reduce(
    (total, entry) => total + (entry.action === 'like' ? 10 : -5),
    0,
  );
}

export function direction(dx, dy) {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 50) return null;
  if (Math.abs(dy) > Math.abs(dx)) return dy < 0 ? 'skip' : null;
  return dx > 0 ? 'like' : 'pass';
}
