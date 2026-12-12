export function applyPoint(state, winner) {
  const next = { ...state };
  if (winner === "a") next.current_a = state.current_a + 1;
  else next.current_b = state.current_b + 1;

  const { current_a, current_b } = next;
  const target = state.points_target;
  const totalPoints = current_a + current_b;
  const deuce = current_a >= target - 1 && current_b >= target - 1;
  const switchEvery = deuce ? 1 : 2;
  const serverIndex = Math.floor(totalPoints / switchEvery) % 2;
  next.server = serverIndex === 0 ? "a" : "b";

  const gameWon =
    (current_a >= target && current_a - current_b >= 2) ||
    (current_b >= target && current_b - current_a >= 2);

  if (gameWon) {
    if (current_a > current_b) next.games_a = state.games_a + 1;
    else next.games_b = state.games_b + 1;
    next.current_a = 0;
    next.current_b = 0;
    next.server = state.server === "a" ? "b" : "a";
  }

  if (next.games_a >= state.games_to_win || next.games_b >= state.games_to_win) {
    next.status = "finished";
  }

  return next;
}
