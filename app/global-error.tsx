"use client";

import { useEffect } from "react";

/**
 * Last-resort root error boundary. Renders its own <html> / <body> because
 * the normal layout has failed. Keep it dependency-free — no Tailwind class
 * lookups here, just inline styles.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global-error]", { message: error.message, digest: error.digest });
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          background: "#0a0a0a",
          color: "#f4efe6",
          fontFamily: "system-ui, sans-serif",
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 520 }}>
          <div
            style={{
              fontSize: 11,
              letterSpacing: "0.32em",
              textTransform: "uppercase",
              color: "rgba(244,239,230,0.55)",
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span style={{ width: 6, height: 6, background: "#d7263d" }} />
            Critical · 500
          </div>
          <h1 style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)", margin: "1.5rem 0", lineHeight: 1 }}>
            The lounge is offline.
          </h1>
          <p style={{ color: "rgba(244,239,230,0.65)", lineHeight: 1.55 }}>
            Something failed at the root of the site. Reload to retry, or call us.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: "2.5rem",
              padding: "1rem 2rem",
              background: "#d7263d",
              color: "#f4efe6",
              border: "1px solid #d7263d",
              fontSize: 11,
              letterSpacing: "0.32em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
