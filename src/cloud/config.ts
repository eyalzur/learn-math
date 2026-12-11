/**
 * Where the apps get their data (the old localStorage app is gone — docs/features/remove-old-app):
 *   default          talk to a real server at VITE_API_URL
 *   VITE_CLOUD=mock  the same server code runs inside the page (demo / preview, no network)
 */
const mode = import.meta.env.VITE_CLOUD as string | undefined;
export const cloudMode: "http" | "mock" = mode === "mock" ? "mock" : "http";
export const apiUrl: string = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8787";
/** Real parent sign-in (Google / email link) needs this; without it, the dev sign-in is used. */
export const firebaseConfig: Record<string, string> | null = (() => {
  try {
    const raw = import.meta.env.VITE_FIREBASE_CONFIG as string | undefined;
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();
