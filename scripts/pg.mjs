// Koneksi Postgres untuk skrip CLI. sslmode disamakan dengan libpq/Aiven:
// require berarti terenkripsi tanpa verifikasi CA, verify-full memverifikasi penuh.
import pg from "pg";

export function postgresUrl(raw) {
  try {
    const parsed = new URL(raw);
    const local = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    if (local && !parsed.searchParams.has("sslmode")) return raw;

    if (!parsed.searchParams.has("sslmode")) {
      parsed.searchParams.set("sslmode", "require");
    }
    parsed.searchParams.set("uselibpqcompat", "true");
    return parsed.toString();
  } catch {
    return raw;
  }
}

export async function connect(url) {
  const client = new pg.Client({
    connectionString: postgresUrl(url),
    application_name: "nexa-iot-script",
    connectionTimeoutMillis: 15_000,
  });
  await client.connect();
  return client;
}
