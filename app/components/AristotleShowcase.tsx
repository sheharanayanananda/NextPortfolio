"use client";

import React from "react";
import Image from "next/image";
import MathSymbolsSky from "./MathSymbolsSky";

export default function AristotleShowcase() {
  return (
    <section
      id="projects-aristotle"
      className="w-full px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-12 md:py-16 lg:py-12 relative"
    >
      {/* Aristotle Showcase: Homepage Warm White (#FAF9F5) Canvas with high-contrast typography and logo over vibrant math symbols sky */}
      <div
        style={{ backgroundColor: "#faf9f5" }}
        className="w-full lg:min-h-[400px] xl:min-h-[460px] bg-[#faf9f5] border border-[var(--border-light)] rounded-[32px] shadow-[0_12px_36px_rgba(20,20,19,0.12)] py-12 px-6 md:py-16 md:px-12 lg:py-25 lg:px-16 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20 items-center justify-items-center relative overflow-hidden select-none"
      >
        
        {/* Moving Mathematical Symbols WebGL2 Sky (getinsomnia.app-style) */}
        <MathSymbolsSky key="aristotle-math-sky-v4" />

        {/* Left Column | Editorial Info */}
        <div className="relative flex flex-col justify-center items-center text-center gap-4 md:gap-5 lg:gap-6 z-10 max-w-md lg:max-w-2xl w-full">
          {/* Soft diffused warm white backdrop to elevate text contrast over the drifting mathematical symbols */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-8 -inset-y-6 bg-[radial-gradient(ellipse_at_center,rgba(250,249,245,0.95)_0%,rgba(250,249,245,0.72)_50%,rgba(250,249,245,0)_80%)] pointer-events-none -z-10"
          />

          <h1 className="font-serif-anthropic font-normal leading-[1.2] md:leading-[1.1] text-center text-[#141413] [text-shadow:_0_1px_16px_rgba(250,249,245,0.95),_0_0_8px_rgba(250,249,245,0.9)]">
            <span className="text-2xl md:text-3xl lg:text-4xl block mb-1.5 text-[#5A5852] font-medium">
              Now Available
            </span>
            <span className="text-4xl md:text-5xl lg:text-6xl block font-normal whitespace-nowrap text-[#141413]">
              Aristotle
            </span>
          </h1>

          {/* Mobile/Tablet Aristotle Logo (shown under heading, hidden on lg+) */}
          <div className="lg:hidden mx-auto z-10 my-2 pointer-events-none flex items-center justify-center relative">
            <div
              aria-hidden="true"
              className="absolute w-[240px] h-[240px] bg-[radial-gradient(circle_at_center,rgba(250,249,245,0.94)_0%,rgba(250,249,245,0)_75%)] pointer-events-none -z-10"
            />
            <Image
              src="/aristotle_logo_light.webp"
              alt="Aristotle Logo"
              width={220}
              height={220}
              className="w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] object-contain drop-shadow-[0_12px_28px_rgba(20,20,19,0.10)]"
              priority
            />
          </div>

          <p className="text-sm md:text-base text-[#141413] leading-relaxed font-serif-anthropic [text-shadow:_0_1px_14px_rgba(250,249,245,0.95),_0_0_6px_rgba(250,249,245,0.9)]">
            A fast, native macOS menu-bar symbol picker (Option + Space) with Fuse-Swift fuzzy search and zero-clipboard Unicode insertion.
          </p>

          <div className="pt-2 md:pt-4">
            <a
              href="/aristotle"
              className="flex items-center justify-center bg-[#141413] text-[#faf9f5] hover:bg-[#141413]/85 px-5 py-3 rounded-xl font-sans-anthropic text-sm transition-all duration-200 shadow-sm"
            >
              Explore Aristotle
            </a>
          </div>
        </div>

        {/* Right Column | Aristotle Logo (Desktop, hidden below lg) */}
        <div className="hidden lg:flex relative w-full items-center justify-center z-10 pointer-events-none">
          {/* Soft diffused warm white backdrop for crisp logo contrast */}
          <div
            aria-hidden="true"
            className="absolute w-[360px] h-[360px] xl:w-[420px] xl:h-[420px] bg-[radial-gradient(circle_at_center,rgba(250,249,245,0.94)_0%,rgba(250,249,245,0.70)_50%,rgba(250,249,245,0)_78%)] pointer-events-none -z-10"
          />
          <Image
            src="/aristotle_logo_light.webp"
            alt="Aristotle Logo"
            width={350}
            height={350}
            className="w-[280px] h-[280px] xl:w-[320px] xl:h-[320px] 2xl:w-[350px] 2xl:h-[350px] object-contain drop-shadow-[0_16px_36px_rgba(20,20,19,0.12)]"
            priority
          />
        </div>

      </div>
    </section>
  );
}
