import { db } from "@/lib/db";

export type ContactInput = {
  name: string;
  email: string;
  topic: string;
  message: string;
};

export function createMessage(input: ContactInput) {
  db.prepare(
    "INSERT INTO messages (name, email, topic, message) VALUES (?, ?, ?, ?)",
  ).run(input.name, input.email, input.topic, input.message);
}

export function subscribe(email: string) {
  const existing = db
    .prepare("SELECT id FROM subscribers WHERE lower(email) = lower(?)")
    .get(email) as { id: number } | undefined;
  if (existing) return { created: false };
  db.prepare("INSERT INTO subscribers (email) VALUES (?)").run(email);
  return { created: true };
}

export function getInboxStats() {
  const messages = db.prepare("SELECT COUNT(*) AS total FROM messages").get() as {
    total: number;
  };
  const subscribers = db.prepare("SELECT COUNT(*) AS total FROM subscribers").get() as {
    total: number;
  };
  return { messages: messages.total, subscribers: subscribers.total };
}

export function listMessages(limit = 20) {
  return db
    .prepare(
      "SELECT id, name, email, topic, message, created_at FROM messages ORDER BY created_at DESC LIMIT ?",
    )
    .all(limit) as {
    id: number;
    name: string;
    email: string;
    topic: string;
    message: string;
    created_at: string;
  }[];
}

export function listSubscribers(limit = 50) {
  return db
    .prepare("SELECT id, email, created_at FROM subscribers ORDER BY created_at DESC LIMIT ?")
    .all(limit) as { id: number; email: string; created_at: string }[];
}
