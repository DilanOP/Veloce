import type { FormState } from "@/lib/auth/types";

export function FormFeedback({ state }: { state: FormState }) {
  if (state?.error) {
    return (
      <p
        role="alert"
        className="rounded-md border border-red-400/40 bg-red-400/10 px-3 py-2 text-sm text-red-200"
      >
        {state.error}
      </p>
    );
  }
  if (state?.message) {
    return (
      <p
        role="status"
        className="rounded-md border border-brand-accent/40 bg-brand-accent/10 px-3 py-2 text-sm text-brand-text"
      >
        {state.message}
      </p>
    );
  }
  return null;
}
