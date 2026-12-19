"use client";

import { createOrganization } from "@/app/auth/actions";
import { createOrganizationSchema } from "@/lib/validation/auth";
import { Field } from "./field";
import { FormFeedback } from "./form-feedback";
import { SubmitButton } from "./submit-button";
import { useAuthForm } from "./use-auth-form";

export function CreateOrganizationForm() {
  const { state, formAction, pending, onSubmit, fieldErrors } = useAuthForm(
    createOrganization,
    createOrganizationSchema,
  );
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="space-y-5">
      <Field
        name="name"
        label="Nombre del negocio"
        autoComplete="organization"
        defaultValue={state?.values?.name}
        error={fieldErrors.name}
      />
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Creando negocio…">
        Crear negocio
      </SubmitButton>
    </form>
  );
}
