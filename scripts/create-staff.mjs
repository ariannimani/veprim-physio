#!/usr/bin/env node
/*
 * Prints the SQL that creates (or resets) a staff login.
 *
 *   node scripts/create-staff.mjs doctor@example.com > staff.sql
 *   pnpm wrangler d1 execute veprim-physio --remote --file staff.sql   (or --local)
 *   rm staff.sql
 *
 * The password is asked for on the terminal and never written anywhere: only
 * its salted PBKDF2 hash ends up in the SQL.
 */
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { createInterface } from "node:readline";

const ITERATIONS = 100_000; // keep in step with worker/security.ts
const email = (process.argv[2] ?? "").trim().toLowerCase();
if (!/^[^\s@']+@[^\s@']+\.[^\s@']{2,}$/.test(email)) {
  console.error("Usage: node scripts/create-staff.mjs <email>");
  process.exit(1);
}

const password = process.env.STAFF_PASSWORD ?? (await ask("Password (at least 12 characters): "));
if (password.length < 12) {
  console.error("The password needs at least 12 characters.");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, ITERATIONS, 32, "sha256");
console.log(
  `INSERT INTO staff (email, password_hash, salt, iterations) VALUES ('${email}', '${hash.toString("base64")}', '${salt.toString("base64")}', ${ITERATIONS})\n` +
    `ON CONFLICT (email) DO UPDATE SET password_hash = excluded.password_hash, salt = excluded.salt, iterations = excluded.iterations;\n` +
    `DELETE FROM sessions WHERE staff_id = (SELECT id FROM staff WHERE email = '${email}');`,
);

function ask(question) {
  // Prompts on stderr so the SQL on stdout can be redirected to a file.
  const reader = createInterface({ input: process.stdin, output: process.stderr });
  return new Promise((resolve) => reader.question(question, (answer) => (reader.close(), resolve(answer))));
}
