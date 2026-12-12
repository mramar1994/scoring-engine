import { Router } from "express";
import { db } from "./db.js";
import { applyBall, VALID_EXTRAS } from "./scorer.js";

const router = Router();

router.post("/matches", (req, res) => {
  const { team_a, team_b, overs_per_innings = 20 } = req.body || {};
  if (!team_a || !team_b) return res.status(400).json({ error: "team_a and team_b required" });
  const info = db.prepare(
    "INSERT INTO matches (team_a, team_b, overs_per_innings) VALUES (?, ?, ?)"
  ).run(team_a, team_b, overs_per_innings);
  res.json({ id: info.lastInsertRowid });
});

router.get("/matches", (req, res) => {
  res.json(db.prepare("SELECT * FROM matches ORDER BY id DESC").all());
});

router.get("/matches/:id", (req, res) => {
  const match = db.prepare("SELECT * FROM matches WHERE id = ?").get(req.params.id);
  if (!match) return res.status(404).json({ error: "not found" });
  const balls = db.prepare("SELECT * FROM balls WHERE match_id = ? ORDER BY id").all(req.params.id);
  res.json({ ...match, balls });
});

router.post("/matches/:id/ball", (req, res) => {
  const match = db.prepare("SELECT * FROM matches WHERE id = ?").get(req.params.id);
  if (!match) return res.status(404).json({ error: "not found" });
  if (match.status === "finished") return res.status(400).json({ error: "match finished" });

  const { runs = 0, extra = null, wicket = false } = req.body || {};
  if (extra && !VALID_EXTRAS.includes(extra)) return res.status(400).json({ error: "bad extra" });

  const next = applyBall(match, { runs, extra, wicket });
  const over_no = Math.floor(match.balls / 6);
  const ball_in_over = (match.balls % 6) + 1;

  const tx = db.transaction(() => {
    db.prepare(
      "INSERT INTO balls (match_id, innings, over_no, ball_in_over, runs, extra, wicket) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(req.params.id, match.innings, over_no, ball_in_over, runs, extra, wicket ? 1 : 0);
    db.prepare(
      "UPDATE matches SET innings=?, runs=?, wickets=?, balls=?, target=?, status=? WHERE id=?"
    ).run(next.innings, next.runs, next.wickets, next.balls, next.target, next.status, req.params.id);
  });
  tx();

  res.json(db.prepare("SELECT * FROM matches WHERE id = ?").get(req.params.id));
});

export default router;
