import { API_URL } from "./api";

/**
 * Attaches the signed-in admin's token to every request the admin panel makes to the API
 * (uploads included). Without it, the server treats the request as an anonymous visitor.
 * Returns a function that restores the original fetch.
 */
export function installAdminFetch(): () => void {
  if (typeof window === "undefined") return () => {};
  const original = window.fetch;
  const base = API_URL.replace(/\/+$/, "");

  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    try {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const token = localStorage.getItem("user_token");
      if (token && url.startsWith(base)) {
        const headers = new Headers(init?.headers || (typeof input !== "string" && !(input instanceof URL) ? input.headers : undefined));
        if (!headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
        return original(input, { ...init, headers });
      }
    } catch {
      /* fall through to the plain request */
    }
    return original(input, init);
  };
  return () => {
    window.fetch = original;
  };
}
