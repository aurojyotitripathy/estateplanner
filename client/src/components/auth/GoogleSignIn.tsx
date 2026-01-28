import React, { useEffect, useRef } from "react";

declare global {
  interface Window {
    google: any;
  }
}

export default function GoogleSignIn({ onSuccess }: { onSuccess?: () => void }) {
  const btnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const clientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const load = () => {
      if (!window.google) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (resp: any) => {
          if (!resp?.credential) return;
          try {
            await fetch("/api/auth/google", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ idToken: resp.credential }),
            });
            onSuccess?.();
          } catch (err) {
            console.error("Google sign-in failed", err);
          }
        },
      });
      // render a Google button into the placeholder
      if (btnRef.current) {
        try {
          window.google.accounts.id.renderButton(btnRef.current, { theme: "outline", size: "large" });
        } catch (e) {
          // ignore
        }
      }
    };

    if (!window.google) {
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.defer = true;
      s.onload = load;
      document.head.appendChild(s);
      return () => {
        document.head.removeChild(s);
      };
    } else {
      load();
    }
  }, [onSuccess]);

  return <div ref={btnRef} />;
}
