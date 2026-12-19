"use client";

import { signIn } from "@/app/auth/actions";
import { signInSchema } from "@/lib/validation/auth";
import { Field } from "./field";
import { FormFeedback } from "./form-feedback";
import { SubmitButton } from "./submit-button";
import { useAuthForm } from "./use-auth-form";

export function SignInForm() {
  const { state, formAction, pending, onSubmit, fieldErrors } = useAuthForm(signIn, signInSchema);
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="space-y-5">
      <Field
        name="email"
        type="email"
        label="Correo"
        autoComplete="email"
        defaultValue={state?.values?.email}
        error={fieldErrors.email}
      />
      <Field
        name="password"
        type="password"
        label="Contraseña"
        autoComplete="current-password"
        error={fieldErrors.password}
      />
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Ingresando…">
        Ingresar
      </SubmitButton>
    </form>
  );
}
