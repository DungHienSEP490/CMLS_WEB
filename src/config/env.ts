import { z } from "zod";

export const apiBaseUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      !url.username &&
      !url.password &&
      !/[?#]/.test(value)
    );
  }, "Use an HTTP(S) API base URL without credentials, query or fragment.");

const envSchema = z.object({
  VITE_API_BASE_URL: apiBaseUrlSchema.optional(),
});

export function parseEnv(values: unknown) {
  return envSchema.parse(values);
}

export const env = parseEnv(import.meta.env);
