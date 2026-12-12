import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "..", "data");
fs.mkdirSync(dataDir, { recursive: true });

export const db = new Database(path.join(dataDir, "badminton.sqlite"));
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_a TEXT NOT NULL,
    player_b TEXT NOT NULL,
    games_to_win INTEGER NOT NULL DEFAULT 2,
    points_target INTEGER NOT NULL DEFAULT 21,
    points_cap INTEGER NOT NULL DEFAULT 30,
    status TEXT NOT NULL DEFAULT 'live',
    games_a INTEGER NOT NULL DEFAULT 0,
    games_b INTEGER NOT NULL DEFAULT 0,
    current_a INTEGER NOT NULL DEFAULT 0,
    current_b INTEGER NOT NULL DEFAULT 0,
    server TEXT NOT NULL DEFAULT 'a',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS points (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    match_id INTEGER NOT NULL,
    winner TEXT NOT NULL,
    game_no INTEGER NOT NULL,
    score_a INTEGER NOT NULL,
    score_b INTEGER NOT NULL,
    FOREIGN KEY (match_id) REFERENCES matches (id)
  );
`);
