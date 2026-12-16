import { useEffect, useMemo, useState } from "react";

const APP_RETURN = "eruchiapp://oauth";

/**
 * Google OAuth lands here after Expo Go / browser sign-in (code or id_token).
 * Forward query/hash to eruchiapp://oauth so WebBrowser can finish the session.
 */
export default function MobileOAuthBridge() {
  const [error, setError] = useState("");

  const payload = useMemo(() => {
    if (typeof window === "undefined") return "";
    return window.location.hash || window.location.search || "";
  }, []);

  useEffect(() => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    const search = typeof window !== "undefined" ? window.location.search : "";
    const raw = hash || search;
    if (!raw || raw === "#" || raw === "?") {
      setError("Google sign-in did not return a token. Close this tab and try again in the app.");
      return;
    }
    const target = `${APP_RETURN}${hash || search}`;
    window.location.replace(target);
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-white text-[#0c1520]">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold tracking-tight mb-3">Opening eRuchi…</h1>
        {error ? (
          <p className="text-sm text-[#e11d48]">{error}</p>
        ) : (
          <p className="text-sm text-[#8a8f96]">
            Returning to the app to finish Google sign-in.
            {payload ? null : null}
          </p>
        )}
      </div>
    </main>
  );
}
