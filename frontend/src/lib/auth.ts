/**
 * Helper lấy userId từ JWT (client-side decode, không verify - verify ở backend)
 */
export function getUserIdFromToken(token: string | null): string | null {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1] ?? ''));
    return payload.userId ?? null;
  } catch {
    return null;
  }
}
