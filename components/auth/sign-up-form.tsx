"use client";

import { signUp } from "@/app/auth/actions";
import { signUpSchema } from "@/lib/validation/auth";
import { Field } from "./field";
import { FormFeedback } from "./form-feedback";
import { SubmitButton } from "./submit-button";
import { useAuthForm } from "./use-auth-form";

export function SignUpForm() {
  const { state, formAction, pending, onSubmit, fieldErrors } = useAuthForm(signUp, signUpSchema);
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
        autoComplete="new-password"
        hint="Mínimo 8 caracteres."
        error={fieldErrors.password}
      />
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Creando cuenta…">
        Crear cuenta
      </SubmitButton>
    </form>
  );
}
