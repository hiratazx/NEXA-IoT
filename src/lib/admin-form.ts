export const ADMIN_ROLES = ["superuser", "admin"] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export function roleLabel(role: AdminRole) {
  return role === "superuser" ? "Superuser" : "Admin";
}

export type AdminFormValues = {
  email: string;
  name: string;
  role: AdminRole;
};

export type AdminFormField = keyof AdminFormValues | "password";

export type AdminFormState = {
  error?: string;
  fieldErrors?: Partial<Record<AdminFormField, string>>;
  values?: AdminFormValues;
} | null;

export type PasswordFormField = "currentPassword" | "password" | "confirmPassword";

export type PasswordFormState = {
  ok?: string;
  error?: string;
  fieldErrors?: Partial<Record<PasswordFormField, string>>;
} | null;

export const PASSWORD_MIN_LENGTH = 10;

export function isAdminRole(value: unknown): value is AdminRole {
  return ADMIN_ROLES.includes(value as AdminRole);
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

// Dipakai bersama oleh serah-terima admin, form publik, dan skrip seed.
export function passwordProblem(password: string) {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter.`;
  }
  if (password.length > 200) return "Kata sandi maksimal 200 karakter.";
  return null;
}
