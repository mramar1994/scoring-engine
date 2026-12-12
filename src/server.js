import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cricketRouter from "./cricket/routes.js";
import badmintonRouter from "./badminton/routes.js";
import tabletennisRouter from "./tabletennis/routes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const publicDir = path.join(__dirname, "..", "public");
app.use(express.static(publicDir));

app.use("/api/cricket", cricketRouter);
app.use("/api/badminton", badmintonRouter);
app.use("/api/tabletennis", tabletennisRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Scoring engine running at http://localhost:${port}`);
});
