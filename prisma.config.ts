import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Next.js keeps local secrets in .env.local; load it for the Prisma CLI too.
config({ path: ".env.local" });
config();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  // Prisma Migrate needs a direct connection. Neon's Vercel integration sets DATABASE_URL (pooled, used by the app)
  // and DATABASE_URL_UNPOOLED (direct); elsewhere DATABASE_URL is already a direct connection.
  datasource: {
    url: process.env["DATABASE_URL_UNPOOLED"] || process.env["DATABASE_URL"],
  },
});
