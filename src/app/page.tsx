import { Suspense } from "react";
import { WardrobeApp } from "@/components/wardrobe/WardrobeApp";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main className="wardrobe-app" aria-busy="true">
          <div className="ambient-backdrop" aria-hidden="true">
            <div className="backdrop-layer backdrop-sky" />
            <div className="backdrop-layer backdrop-light" />
            <div className="backdrop-layer backdrop-dark" />
          </div>
        </main>
      }
    >
      <WardrobeApp />
    </Suspense>
  );
}
