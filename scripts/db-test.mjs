// Checks that the database can be written and read.
// Run with: npm run db:test
import { getSupabase } from "../lib/supabase.js";

const TEST_ID = "db-test";

function check(step, error) {
  if (error) throw new Error(`${step}: ${error.message}`);
  console.log(`OK  ${step}`);
}

try {
  for (const name of ["SUPABASE_URL", "SUPABASE_SECRET_KEY"]) {
    console.log(`${name} set: ${process.env[name] ? "yes" : "no"}`);
  }
  const db = getSupabase();

  const stories = await db.from("stories").select("id").limit(1);
  check("read the stories table", stories.error);

  // A temporary row in bot_state, so no fake article ever enters "stories".
  const write = await db.from("bot_state").upsert({ id: TEST_ID, last_update_id: 1 });
  check("write a test row", write.error);

  try {
    const read = await db.from("bot_state").select("last_update_id").eq("id", TEST_ID).single();
    check("read the test row", read.error);
    if (Number(read.data.last_update_id) !== 1) throw new Error("the test row has the wrong value");
  } finally {
    const remove = await db.from("bot_state").delete().eq("id", TEST_ID);
    check("delete the test row", remove.error);
  }

  console.log("Database test passed.");
} catch (error) {
  console.error(`Database test failed. ${error.message}`);
  process.exitCode = 1;
}
