import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Escribe un correo válido, por ejemplo nombre@correo.com." }));

export const signUpSchema = z.object({
  email,
  password: z
    .string()
    .min(8, { error: "La contraseña debe tener al menos 8 caracteres." })
    .max(72, { error: "La contraseña no puede pasar de 72 caracteres." }),
});

export const signInSchema = z.object({
  email,
  password: z.string().min(1, { error: "Escribe tu contraseña." }),
});

export const createOrganizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "El nombre del negocio debe tener al menos 2 caracteres." })
    .max(100, { error: "El nombre del negocio no puede pasar de 100 caracteres." }),
});

export type FieldErrors = Partial<Record<string, string>>;

export type ParseResult<T> =
  { success: true; data: T } | { success: false; fieldErrors: FieldErrors };

/** Validates raw form values and returns the first error message per field. */
export function parseForm<T>(
  schema: z.ZodType<T>,
  values: Record<string, unknown>,
): ParseResult<T> {
  const result = schema.safeParse(values);
  if (result.success) return { success: true, data: result.data };
  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in fieldErrors)) fieldErrors[key] = issue.message;
  }
  return { success: false, fieldErrors };
}

/** Turns FormData into a plain object of strings (files are ignored). */
export function formDataToObject(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string") out[key] = value;
  });
  return out;
}
