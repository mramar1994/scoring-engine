export function applyPoint(state, winner) {
  const next = { ...state };
  if (winner === "a") next.current_a = state.current_a + 1;
  else next.current_b = state.current_b + 1;
  next.server = winner;

  const { current_a, current_b } = next;
  const target = state.points_target;
  const cap = state.points_cap;

  const gameWon =
    (current_a >= target && current_a - current_b >= 2) ||
    (current_b >= target && current_b - current_a >= 2) ||
    current_a === cap || current_b === cap;

  if (gameWon) {
    if (current_a > current_b) next.games_a = state.games_a + 1;
    else next.games_b = state.games_b + 1;
    next.current_a = 0;
    next.current_b = 0;
    next.server = next.games_a + next.games_b > state.games_a + state.games_b
      ? (current_a > current_b ? "a" : "b")
      : state.server;
  }

  if (next.games_a >= state.games_to_win || next.games_b >= state.games_to_win) {
    next.status = "finished";
  }

  return next;
}
