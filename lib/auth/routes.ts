const AUTH_PAGES = ["/ingresar", "/registro"];

/**
 * Optimistic route guard used by proxy.ts. It only knows "signed in or not":
 * the real security checks (organization membership, RLS) happen on the server and in the database.
 * Returns the path to redirect to, or null to let the request through.
 */
export function decideRedirect(pathname: string, isAuthenticated: boolean): string | null {
  if (pathname === "/" || AUTH_PAGES.includes(pathname)) {
    return isAuthenticated ? "/panel" : null;
  }
  if (pathname.startsWith("/auth/")) return null; // e-mail confirmation callback handles itself
  return isAuthenticated ? null : "/ingresar";
}
