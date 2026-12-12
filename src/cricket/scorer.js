export const VALID_EXTRAS = ["wide", "noball", "bye", "legbye"];

export function applyBall(state, ball) {
  const next = { ...state };
  const runs = Number(ball.runs) || 0;
  const extra = ball.extra || null;
  const isWicket = !!ball.wicket;
  const legal = extra !== "wide" && extra !== "noball";

  let added = runs;
  if (extra === "wide" || extra === "noball") added += 1;
  next.runs = state.runs + added;
  if (legal) next.balls = state.balls + 1;
  if (isWicket) next.wickets = state.wickets + 1;

  const maxBalls = state.overs_per_innings * 6;
  const allOut = next.wickets >= 10;
  const inningsOver = next.balls >= maxBalls || allOut;

  if (state.innings === 1 && inningsOver) {
    next.innings = 2;
    next.target = next.runs + 1;
    next.runs = 0;
    next.wickets = 0;
    next.balls = 0;
  } else if (state.innings === 2 && (inningsOver || (state.target && next.runs >= state.target))) {
    next.status = "finished";
  }

  return next;
}

export function describeOver(balls) {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}
