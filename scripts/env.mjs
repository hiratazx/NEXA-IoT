// Pemuat env untuk skrip CLI: process.env menang, lalu .env.local, lalu .env.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export function parseEnvFile(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

/** Urutan: process.env, .env.local, .env. Nilai pertama yang tidak kosong dipakai. */
export function loadEnv(root = process.cwd()) {
  return {
    ...parseEnvFile(path.join(root, ".env")),
    ...parseEnvFile(path.join(root, ".env.local")),
    ...process.env,
  };
}

/** Nama standar diutamakan, lalu variabel berakhiran _<name> (prefix terpendek dulu). */
export function findEnv(env, name) {
  const direct = env[name]?.trim();
  if (direct) return direct;

  const suffix = `_${name}`;
  const matches = Object.keys(env)
    .filter((key) => key.endsWith(suffix) && env[key]?.trim())
    .sort((a, b) => a.length - b.length);

  return matches.length > 0 ? env[matches[0]].trim() : "";
}

export function envSource(env, name) {
  if (env[name]?.trim()) return name;
  const suffix = `_${name}`;
  return (
    Object.keys(env)
      .filter((key) => key.endsWith(suffix) && env[key]?.trim())
      .sort((a, b) => a.length - b.length)[0] ?? "(tidak ada)"
  );
}

/** DATABASE_URL standar, lalu POSTGRES_URL. Prefix seperti NEXA_DATABASE_URL ikut dikenali. */
export function databaseUrl(env) {
  return findEnv(env, "DATABASE_URL") || findEnv(env, "POSTGRES_URL");
}

export function databaseSource(env) {
  return envSource(env, "DATABASE_URL") !== "(tidak ada)"
    ? envSource(env, "DATABASE_URL")
    : envSource(env, "POSTGRES_URL");
}

export function hostOf(url) {
  try {
    return new URL(url).host;
  } catch {
    return url.replace(/:[^:@/]+@/, ":***@");
  }
}
