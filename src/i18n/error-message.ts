import { ApiError } from "@/services/api-client";
import i18n from "./config";

const SAFE_ERROR_CODE_PATTERN = /^[A-Z0-9_]+$/;

function extractErrorCode(error: unknown): string | null {
  if (error instanceof ApiError) {
    return error.code;
  }
  if (typeof error === "string") {
    return error;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code: unknown }).code === "string"
  ) {
    return (error as { code: string }).code;
  }
  return null;
}

/**
 * Translates an error code from the backend into a localized Vietnamese message
 * from the `errors` i18n dictionary. Never exposes raw backend messages.
 */
export function getApiErrorMessage(
  error: unknown,
  fallbackMessage?: string,
): string {
  const defaultMessage = fallbackMessage ?? (i18n.t("errors.DEFAULT") as string);
  const rawCode = extractErrorCode(error);
  const normalizedCode = rawCode?.trim();

  if (normalizedCode && SAFE_ERROR_CODE_PATTERN.test(normalizedCode)) {
    const translationKey = `errors.${normalizedCode}`;
    if (i18n.exists(translationKey)) {
      return i18n.t(translationKey) as string;
    }
  }

  return defaultMessage;
}
