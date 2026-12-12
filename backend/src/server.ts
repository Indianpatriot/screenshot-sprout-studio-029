import "dotenv/config";
import path from "node:path";
import { createApp } from "./app.js";
import { openDatabase, seedDatabase } from "./db/database.js";

const port = Number(process.env.PORT ?? 5000);
const dbPath = path.resolve(process.env.DATABASE_PATH ?? "./data/events.sqlite");

const db = openDatabase(dbPath);
seedDatabase(db);

const app = createApp(db);

app.listen(port, () => {
  console.log(`Passage API listening on http://localhost:${port}`);
});
