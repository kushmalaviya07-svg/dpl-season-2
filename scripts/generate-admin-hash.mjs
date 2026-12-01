/**
 * Generates a bcrypt hash for your chosen admin password.
 *
 * Usage:
 *   node scripts/generate-admin-hash.mjs "YourPassword123"
 *
 * Then paste the printed hash into database/schema.sql (section 7)
 * before running the SQL, or use it in an UPDATE query.
 */
import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password || password.length < 8) {
  console.error("Usage: node scripts/generate-admin-hash.mjs \"YourPassword123\"  (min 8 chars)");
  process.exit(1);
}
const hash = bcrypt.hashSync(password, 10);
console.log("\nYour bcrypt hash:\n");
console.log(hash);
console.log("\nUse it in Supabase SQL editor like:\n");
console.log(
  `UPDATE admin_users SET password_hash = '${hash}' WHERE username = 'admin';`
);
console.log("");
