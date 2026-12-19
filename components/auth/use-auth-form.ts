"use client";

import { useActionState, useState, type FormEvent } from "react";
import type { z } from "zod";
import type { FormState } from "@/lib/auth/types";
import { formDataToObject, parseForm, type FieldErrors } from "@/lib/validation/auth";

/**
 * Wires a Server Action to a form and validates on the client first with the same schema
 * the server uses. The server always validates again.
 */
export function useAuthForm<T>(
  action: (prev: FormState, formData: FormData) => Promise<FormState>,
  schema: z.ZodType<T>,
) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const result = parseForm(schema, formDataToObject(new FormData(event.currentTarget)));
    if (result.success) {
      setClientErrors({});
    } else {
      event.preventDefault();
      setClientErrors(result.fieldErrors);
    }
  }

  const fieldErrors =
    Object.keys(clientErrors).length > 0 ? clientErrors : (state?.fieldErrors ?? {});
  return { state, formAction, pending, onSubmit, fieldErrors };
}
