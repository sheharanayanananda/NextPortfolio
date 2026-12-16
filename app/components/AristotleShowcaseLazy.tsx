"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";

const AristotleShowcase = dynamic(() => import("./AristotleShowcase"), {
  ssr: false,
  loading: () => <AristotleShowcaseSkeleton />,
});

function AristotleShowcaseSkeleton() {
  return (
    <section
      id="projects-aristotle"
      className="w-full px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-12 md:py-16 lg:py-12 relative"
    >
      <div className="w-full lg:min-h-[400px] xl:min-h-[460px] bg-[#faf9f5] border border-[var(--border-light)] rounded-[32px] shadow-[0_12px_36px_rgba(20,20,19,0.12)] py-12 px-6 md:py-16 md:px-12 lg:py-25 lg:px-16 flex flex-col items-center justify-center relative overflow-hidden animate-pulse">
        <div className="h-6 w-32 bg-[var(--border-light)] rounded-md mb-4" />
        <div className="h-10 w-64 sm:w-80 bg-[var(--border-light)] rounded-xl mb-6" />
        <div className="h-4 w-48 bg-[var(--border-light)] rounded-md" />
      </div>
    </section>
  );
}

export default function AristotleShowcaseLazy() {
  const [loadComponent, setLoadComponent] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.location.hash.includes("projects-aristotle")
    ) {
      setLoadComponent(true);
      return;
    }

    if ("requestIdleCallback" in window) {
      const handle = (window as any).requestIdleCallback(
        () => setLoadComponent(true),
        { timeout: 2000 }
      );
      return () => (window as any).cancelIdleCallback(handle);
    } else {
      const timer = setTimeout(() => setLoadComponent(true), 300);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <div className="w-full">
      {loadComponent ? <AristotleShowcase /> : <AristotleShowcaseSkeleton />}
    </div>
  );
}
