/**
 * Makes a new developer master key. Run it in your own terminal:  npm run admin:master-key
 *
 * It prints the key once (keep it in your password manager) and the line to put in
 * .env.local and in Vercel's environment variables. Only the hash is ever stored.
 */
import { createHash, randomBytes } from "node:crypto";

const key = randomBytes(36).toString("base64url");
const hash = createHash("sha256").update(key).digest("hex");

console.log("\nMaster key (save it in your password manager; it is not shown again):\n");
console.log(`  ${key}\n`);
console.log("Add this to .env.local and to Vercel (Production), then restart or redeploy:\n");
console.log(`  ADMIN_MASTER_KEY_HASH=${hash}\n`);
