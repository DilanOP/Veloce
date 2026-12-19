import type { FieldErrors } from "@/lib/validation/auth";

/** Shape returned by every auth Server Action (used with useActionState). */
export type FormState =
  | {
      error?: string;
      message?: string;
      fieldErrors?: FieldErrors;
      /** Non-sensitive values to refill the form after an error. Never passwords. */
      values?: Record<string, string>;
    }
  | undefined;
