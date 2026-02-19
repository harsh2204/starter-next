/**
 * Auth error codes returned by server actions. Use for consistent handling in UI and redirects.
 */

export const AUTH_ERROR_UNAUTHORIZED = "Unauthorized";
export const AUTH_ERROR_FORBIDDEN = "Forbidden";

export function isAuthError(error: string): boolean {
  return error === AUTH_ERROR_UNAUTHORIZED || error === AUTH_ERROR_FORBIDDEN;
}
