import { Router } from "express";
import { db } from "./db.js";
import { applyPoint } from "./scorer.js";

const router = Router();

router.post("/matches", (req, res) => {
  const { player_a, player_b, games_to_win = 2, points_target = 21, points_cap = 30 } = req.body || {};
  if (!player_a || !player_b) return res.status(400).json({ error: "player_a and player_b required" });
  const info = db.prepare(
    "INSERT INTO matches (player_a, player_b, games_to_win, points_target, points_cap) VALUES (?, ?, ?, ?, ?)"
  ).run(player_a, player_b, games_to_win, points_target, points_cap);
  res.json({ id: info.lastInsertRowid });
});

router.get("/matches", (req, res) => {
  res.json(db.prepare("SELECT * FROM matches ORDER BY id DESC").all());
});

router.get("/matches/:id", (req, res) => {
  const match = db.prepare("SELECT * FROM matches WHERE id = ?").get(req.params.id);
  if (!match) return res.status(404).json({ error: "not found" });
  const points = db.prepare("SELECT * FROM points WHERE match_id = ? ORDER BY id").all(req.params.id);
  res.json({ ...match, points });
});

router.post("/matches/:id/point", (req, res) => {
  const match = db.prepare("SELECT * FROM matches WHERE id = ?").get(req.params.id);
  if (!match) return res.status(404).json({ error: "not found" });
  if (match.status === "finished") return res.status(400).json({ error: "match finished" });

  const winner = req.body?.winner;
  if (!["a", "b"].includes(winner)) return res.status(400).json({ error: "winner must be a or b" });

  const next = applyPoint(match, winner);
  const game_no = match.games_a + match.games_b + 1;

  const tx = db.transaction(() => {
    db.prepare(
      "INSERT INTO points (match_id, winner, game_no, score_a, score_b) VALUES (?, ?, ?, ?, ?)"
    ).run(req.params.id, winner, game_no, next.current_a || match.current_a, next.current_b || match.current_b);
    db.prepare(
      "UPDATE matches SET games_a=?, games_b=?, current_a=?, current_b=?, server=?, status=? WHERE id=?"
    ).run(next.games_a, next.games_b, next.current_a, next.current_b, next.server, next.status, req.params.id);
  });
  tx();

  res.json(db.prepare("SELECT * FROM matches WHERE id = ?").get(req.params.id));
});

export default router;
