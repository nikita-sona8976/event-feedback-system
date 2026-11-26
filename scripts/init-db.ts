// Creates the JSON data store and seeds sample events, then prints a summary.
import { ensureDb, getFeedbackStats, listEvents } from "../src/lib/db";

async function main() {
  await ensureDb();
  const events = await listEvents();
  const { total } = await getFeedbackStats();

  console.log(`Database ready. ${events.length} events, ${total} feedback entries.`);
  events.forEach((event) => console.log(`  #${event.id} ${event.title} (${event.date})`));
}

main().catch((error) => {
  console.error("Failed to initialize data store:", error);
  process.exit(1);
});
