// Plain connectivity check with zero spinner/animation — run before drizzle-kit
// so that if the connection fails, the *actual* error prints in full instead
// of being swallowed by drizzle-kit's terminal spinner (which behaves oddly
// in non-interactive log viewers like Railway's).
const { Client } = require("pg");

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DB CHECK FAILED: DATABASE_URL is not set.");
    process.exit(1);
  }

  // Never print the password — just confirm host/port/db so we can spot a
  // wrong hostname without leaking the credential.
  let safeDescription = url;
  try {
    const u = new URL(url);
    safeDescription = `${u.protocol}//${u.username}:***@${u.hostname}:${u.port}${u.pathname}`;
  } catch {
    // leave safeDescription as-is if URL parsing fails
  }
  console.log(`DB CHECK: attempting to connect to ${safeDescription}`);

  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    const result = await client.query("SELECT 1 as ok");
    console.log("DB CHECK: connected successfully, query result:", result.rows);
    await client.end();
    process.exit(0);
  } catch (err) {
    console.error("DB CHECK FAILED with error:");
    console.error(err);
    process.exit(1);
  }
}

main();
