/** Maps Supabase Auth errors to short Spanish messages. Never reveals whether an e-mail exists. */
export function signInErrorMessage(error: { code?: string; message?: string }): string {
  if (error.code === "email_not_confirmed") {
    return "Aún no has confirmado tu correo. Revisa tu bandeja de entrada y el spam.";
  }
  if (error.code === "over_request_rate_limit" || error.code === "over_email_send_rate_limit") {
    return "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.";
  }
  if (error.code === "invalid_credentials") {
    return "Correo o contraseña incorrectos.";
  }
  return "No pudimos iniciar sesión. Inténtalo de nuevo.";
}

export function signUpErrorMessage(error: { code?: string; message?: string }): string {
  if (error.code === "over_request_rate_limit" || error.code === "over_email_send_rate_limit") {
    return "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.";
  }
  if (error.code === "weak_password") {
    return "Esa contraseña es muy fácil de adivinar. Prueba con una más larga o con números y símbolos.";
  }
  return "No pudimos crear tu cuenta. Inténtalo de nuevo.";
}

export const CHECK_EMAIL_MESSAGE =
  "Te enviamos un correo para confirmar tu cuenta. Ábrelo y toca el enlace; luego ingresa con tu contraseña.";
