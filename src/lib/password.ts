import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const PREFIX = "scrypt";

// Format: scrypt$<salt base64url>$<hash base64url>.
// Parameter N/r/p tetap agar hash lama dan skrip seed menghasilkan format yang sama.
const COST = { N: 16384, r: 8, p: 1 };

function derive(password: string, salt: Buffer, keyLength: number) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password.normalize("NFKC"),
      salt,
      keyLength,
      { ...COST, maxmem: 64 * 1024 * 1024 },
      (error, derived) => {
        if (error) reject(error);
        else resolve(derived as Buffer);
      },
    );
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(SALT_LENGTH);
  const derived = await derive(password, salt, KEY_LENGTH);
  return `${PREFIX}$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, saltPart, hashPart] = stored.split("$");
  if (scheme !== PREFIX || !saltPart || !hashPart) return false;

  const salt = Buffer.from(saltPart, "base64url");
  const expected = Buffer.from(hashPart, "base64url");
  if (salt.length === 0 || expected.length === 0) return false;

  const derived = await derive(password, salt, expected.length);
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

// Hash dummy untuk menyamakan waktu respons saat email tidak dikenal.
let decoyHash: Promise<string> | null = null;

export async function spendVerifyTime(password: string) {
  decoyHash ??= hashPassword(randomBytes(12).toString("hex"));
  await verifyPassword(password, await decoyHash);
  return false;
}
