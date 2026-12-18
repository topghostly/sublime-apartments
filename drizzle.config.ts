import { defineConfig } from "drizzle-kit";
import { strictSsl } from "./lib/db/url";

// Migrations run over the direct (unpooled) connection: PgBouncer can't hold session state.
export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  casing: "snake_case",
  dbCredentials: { url: strictSsl(process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL)! },
});
