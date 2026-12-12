# Scoring Engine

Independent scoring engines for cricket, badminton and table tennis, with a simple HTML UI and a SQLite backend for each sport.

The app has one shared shell: a black and white theme, a lightweight login and a sport picker. Every sport uses the same look and feel so features can be added uniformly. Under the shell, each sport is fully self contained: its own routes, its own scoring logic, its own SQLite file and its own page files. No sport depends on any other.

## User flow

1. Open the app and get the login screen
2. Enter a name (stored in local storage, no password for the POC)
3. Land on the sport picker
4. Pick cricket, badminton or table tennis
5. Start scoring

## Setup

Needs Node 20 or later.

```
npm install
npm start
```

Open `http://localhost:3000` in a browser.

## Project layout

```
src/
  server.js                   Thin server that mounts the three routers
  cricket/
    routes.js                 Cricket API routes
    scorer.js                 Ball by ball scoring rules
    db.js                     Cricket SQLite database
  badminton/
    routes.js                 Badminton API routes
    scorer.js                 Rally scoring rules
    db.js                     Badminton SQLite database
  tabletennis/
    routes.js                 Table tennis API routes
    scorer.js                 Rally scoring rules with serve rotation
    db.js                     Table tennis SQLite database
public/
  login.html                  Login page
  index.html                  Sport picker
  styles.css                  Shared black and white theme
  js/session.js               Login gate and top bar helper
  cricket/
    index.html, cricket.js
  badminton/
    index.html, badminton.js
  tabletennis/
    index.html, tabletennis.js
data/                         SQLite files (created on first run, gitignored)
```

## What each engine does

### Cricket
Ball by ball scoring for overs based matches. Supports runs, extras (wide, no ball, bye, leg bye), wickets, over tracking, two innings, target tracking and match finish.

### Badminton
Rally scoring. Best of three games (configurable), first to twenty one points per game (configurable) with a two point lead, cap at thirty. Server toggles with each winning side.

### Tabletennis
Rally scoring. Best of five or seven games, first to eleven points with a two point lead. Serve switches every two points, and every one point once a deuce is reached.

## API

Each sport exposes its own REST API under `/api/<sport>`:

- `POST /api/<sport>/matches` — create a match
- `GET /api/<sport>/matches` — list matches
- `GET /api/<sport>/matches/:id` — get a match with its event log
- `POST /api/cricket/matches/:id/ball` — add a ball
- `POST /api/badminton/matches/:id/point` — add a point
- `POST /api/tabletennis/matches/:id/point` — add a point

## License

MIT
