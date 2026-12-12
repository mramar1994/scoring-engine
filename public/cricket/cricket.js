const API = "/api/cricket";
let matchId = null;
let match = null;

const $ = id => document.getElementById(id);

$("startBtn").addEventListener("click", async () => {
  const team_a = $("teamA").value.trim();
  const team_b = $("teamB").value.trim();
  const overs_per_innings = parseInt($("overs").value) || 20;
  if (!team_a || !team_b) return alert("Enter both team names");
  const res = await fetch(`${API}/matches`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ team_a, team_b, overs_per_innings })
  });
  const data = await res.json();
  matchId = data.id;
  await refresh();
  $("setup").classList.add("hidden");
  $("live").classList.remove("hidden");
});

document.querySelectorAll("[data-runs]").forEach(btn => {
  btn.addEventListener("click", () => sendBall({ runs: parseInt(btn.dataset.runs) }));
});
document.querySelectorAll("[data-extra]").forEach(btn => {
  btn.addEventListener("click", () => sendBall({ runs: 0, extra: btn.dataset.extra }));
});
$("wicketBtn").addEventListener("click", () => sendBall({ runs: 0, wicket: true }));

async function sendBall(payload) {
  if (!matchId) return;
  const res = await fetch(`${API}/matches/${matchId}/ball`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) { alert((await res.json()).error); return; }
  await refresh();
}

async function refresh() {
  const res = await fetch(`${API}/matches/${matchId}`);
  match = await res.json();
  $("runs").textContent = match.runs;
  $("wickets").textContent = match.wickets;
  $("innings").textContent = match.innings;
  $("oversDisplay").textContent = `${Math.floor(match.balls / 6)}.${match.balls % 6}`;
  $("battingTeam").textContent = match.innings === 1 ? match.team_a : match.team_b;
  $("status").textContent = match.status;
  if (match.target) {
    $("targetBox").classList.remove("hidden");
    $("target").textContent = match.target;
  }
  const log = $("ballLog");
  log.innerHTML = "";
  (match.balls || []).forEach(b => {
    const li = document.createElement("li");
    const parts = [];
    if (b.extra) parts.push(b.extra);
    if (b.wicket) parts.push("W");
    parts.push(`${b.runs} run${b.runs === 1 ? "" : "s"}`);
    li.textContent = `Innings ${b.innings} • Over ${b.over_no}.${b.ball_in_over}: ${parts.join(" + ")}`;
    log.appendChild(li);
  });
}
