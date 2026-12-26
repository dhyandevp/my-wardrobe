"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="wardrobe-app status-page">
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="backdrop-layer backdrop-sky" />
        <div className="backdrop-layer backdrop-light" />
        <div className="backdrop-layer backdrop-dark" />
        <div className="backdrop-vignette" />
      </div>
      <div className="status-card lg-panel">
        <span className="status-code">500</span>
        <h1>This rail didn&apos;t load</h1>
        <p>Something unexpected happened on our end. Try refreshing or return to your wardrobe.</p>
        <div className="status-actions">
          <button type="button" className="lg-pill-btn-solid" onClick={() => reset()}>
            Try again
          </button>
          <Link href="/" className="lg-pill-btn">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
