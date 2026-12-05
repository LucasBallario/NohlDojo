import "dotenv/config";
import { createDb } from "./client";
import { seedDemoData } from "./seed";

const db = createDb();
await seedDemoData(db);
console.log("Seed complete");
process.exit(0);
