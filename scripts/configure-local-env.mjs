import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";

// Never overwrite a developer's existing configuration.
if (existsSync(".env.local")) {
  throw new Error(
    ".env.local already exists; review it manually instead of overwriting it.",
  );
}
const status = JSON.parse(
  execFileSync("node_modules/.bin/supabase", ["status", "--output", "json"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }),
);
const url = new URL(status.API_URL);
if (!["127.0.0.1", "localhost"].includes(url.hostname))
  throw new Error("Expected a local Supabase URL.");
const key = status.PUBLISHABLE_KEY;
if (!key) throw new Error("Local publishable key is unavailable.");
writeFileSync(
  ".env.local",
  `NEXT_PUBLIC_SUPABASE_URL=${url.origin}\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${key}\n`,
  { mode: 0o600 },
);
console.log(
  "Created ignored .env.local with public local-project settings only.",
);
