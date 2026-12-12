const API = "/api/tabletennis";
let matchId = null;

const $ = id => document.getElementById(id);

$("startBtn").addEventListener("click", async () => {
  const player_a = $("playerA").value.trim();
  const player_b = $("playerB").value.trim();
  const games_to_win = parseInt($("gamesToWin").value) || 3;
  const points_target = parseInt($("target").value) || 11;
  if (!player_a || !player_b) return alert("Enter both player names");
  const res = await fetch(`${API}/matches`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ player_a, player_b, games_to_win, points_target })
  });
  const data = await res.json();
  matchId = data.id;
  $("nameA").textContent = player_a;
  $("nameB").textContent = player_b;
  await refresh();
  $("setup").classList.add("hidden");
  $("live").classList.remove("hidden");
});

document.querySelectorAll(".point").forEach(btn => {
  btn.addEventListener("click", () => sendPoint(btn.dataset.winner));
});

async function sendPoint(winner) {
  if (!matchId) return;
  const res = await fetch(`${API}/matches/${matchId}/point`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ winner })
  });
  if (!res.ok) { alert((await res.json()).error); return; }
  await refresh();
}

async function refresh() {
  const res = await fetch(`${API}/matches/${matchId}`);
  const m = await res.json();
  $("scoreA").textContent = m.current_a;
  $("scoreB").textContent = m.current_b;
  $("gamesA").textContent = m.games_a;
  $("gamesB").textContent = m.games_b;
  $("serveA").classList.toggle("hidden", m.server !== "a");
  $("serveB").classList.toggle("hidden", m.server !== "b");
  $("status").textContent = m.status === "finished"
    ? `Finished: ${m.games_a > m.games_b ? m.player_a : m.player_b} won ${m.games_a}-${m.games_b}`
    : "live";
}
