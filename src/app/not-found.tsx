import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This rail doesn't exist. Head back to My Wardrobe.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="wardrobe-app status-page">
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="backdrop-layer backdrop-sky" />
        <div className="backdrop-layer backdrop-light" />
        <div className="backdrop-layer backdrop-dark" />
        <div className="backdrop-vignette" />
      </div>
      <div className="status-card lg-panel">
        <span className="status-code">404</span>
        <h1>Nothing hanging here</h1>
        <p>The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
        <Link href="/" className="lg-pill-btn-solid">
          Back to wardrobe
        </Link>
      </div>
    </main>
  );
}
