import { dbAll, dbGet, dbRun } from "@/lib/db";

export type ContactInput = {
  name: string;
  email: string;
  topic: string;
  message: string;
};

export async function createMessage(input: ContactInput) {
  await dbRun(
    "INSERT INTO messages (name, email, topic, message) VALUES ($1, $2, $3, $4)",
    [input.name, input.email, input.topic, input.message],
  );
}

export async function subscribe(email: string) {
  // Satu pernyataan, sehingga dua pendaftaran bersamaan tidak saling menduplikasi.
  const row = await dbGet<{ id: number }>(
    `INSERT INTO subscribers (email) VALUES ($1)
     ON CONFLICT DO NOTHING
     RETURNING id`,
    [email],
  );
  return { created: Boolean(row) };
}

export async function getInboxStats() {
  const messages = await dbGet<{ total: number | string }>(
    "SELECT COUNT(*) AS total FROM messages",
  );
  const subscribers = await dbGet<{ total: number | string }>(
    "SELECT COUNT(*) AS total FROM subscribers",
  );
  return {
    messages: Number(messages?.total ?? 0),
    subscribers: Number(subscribers?.total ?? 0),
  };
}

export async function listMessages(limit = 20) {
  return dbAll<{
    id: number;
    name: string;
    email: string;
    topic: string;
    message: string;
    created_at: string;
  }>("SELECT id, name, email, topic, message, created_at FROM messages ORDER BY created_at DESC LIMIT $1", [
    limit,
  ]);
}

export async function listSubscribers(limit = 50) {
  return dbAll<{ id: number; email: string; created_at: string }>(
    "SELECT id, email, created_at FROM subscribers ORDER BY created_at DESC LIMIT $1",
    [limit],
  );
}
