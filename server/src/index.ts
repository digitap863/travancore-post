import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { startAdScheduler } from "./jobs/adScheduler.js";
import { startArticleScheduler } from "./jobs/articleScheduler.js";

async function startServer(): Promise<void> {
  await connectDatabase();
  startArticleScheduler();
  startAdScheduler();

  app.listen(env.PORT, () => {
    console.log(`API server listening on http://localhost:${env.PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
