"use client";

import { MapPin } from "lucide-react";

export default function TampereTrigger() {
  const triggerPulse = () => {
    window.dispatchEvent(new CustomEvent("tampere-pulse"));
  };

  return (
    <button
      type="button"
      onClick={triggerPulse}
      className="relative flex items-center gap-2 text-[var(--text-charcoal)]/75 hover:text-[var(--text-charcoal)] transition-colors duration-200 w-fit cursor-pointer group focus:outline-none"
      aria-label="Locate Tampere on the globe"
    >
      <div
        aria-hidden="true"
        className="absolute -inset-x-8 -inset-y-4 bg-[radial-gradient(ellipse_at_center,rgba(250,249,245,0.95)_0%,rgba(250,249,245,0.72)_50%,rgba(250,249,245,0)_80%)] pointer-events-none -z-10"
      />
      <MapPin className="w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:text-[var(--accent-rust)]" />
      <span className="font-mono-anthropic tracking-tight">Tampere, Finland</span>
    </button>
  );
}
