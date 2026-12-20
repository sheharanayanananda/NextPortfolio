"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") {
      setIsScrolled(true);
      return;
    }

    const handleScroll = () => {
      const hero = document.getElementById("hero");
      if (!hero) {
        setIsScrolled(window.scrollY > 20);
        return;
      }
      const rect = hero.getBoundingClientRect();
      setIsScrolled(rect.bottom <= 100);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [pathname]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!hasOpened) setHasOpened(true);
  };

  const menuItems = [
    { label: "Intro", href: "/#hero" },
    { label: "About", href: "/#about" },
    { label: "Slate", href: "/slate", workIndex: "01" },
    { label: "Aristotle", href: "/aristotle", workIndex: "02" },
    { label: "Projects", href: "/#projects" },
    { label: "Experience", href: "/#experience" },
    { label: "Education", href: "/#education" },
    { label: "Updates", href: "/#updates" },
  ];

  const bgOpacity = 0.85;
  const borderOpacity = isScrolled || isOpen ? 0.12 : 0;
  const shadowOpacity = isScrolled || isOpen ? 0.04 : 0;

  const logoClass = "text-[var(--text-charcoal)] hover:text-[var(--accent-rust)]";
  const navLinkClass = "text-[var(--color-cloud-dark)] hover:text-[var(--text-charcoal)] underline-hover";
  const hamburgerClass = "text-[var(--text-charcoal)] hover:text-[var(--accent-rust)]";

  return (
    <header
      className="sticky top-0 z-50 transition-colors duration-300 border-b backdrop-blur-md"
      style={{
        backgroundColor: isOpen
          ? "rgba(250, 249, 245, 0.95)"
          : `rgba(250, 249, 245, ${bgOpacity.toFixed(3)})`,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottomColor: isOpen
          ? "rgba(20, 20, 19, 0.12)"
          : `rgba(20, 20, 19, ${borderOpacity.toFixed(3)})`,
        boxShadow: `0 4px 20px rgba(0, 0, 0, ${
          isOpen ? 0.05 : shadowOpacity.toFixed(3)
        })`,
      }}
    >
      <div className="w-full px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-4 flex items-center justify-between relative">
        <Link
          href="/#hero"
          onClick={() => setIsOpen(false)}
          className={`font-sans-anthropic text-lg font-bold tracking-widest uppercase transition-all duration-300 ease-in-out z-50 ${logoClass}`}
        >
          Thineth
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-4 lg:space-x-6 xl:space-x-8">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            if (item.workIndex) {
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`group relative inline-flex items-baseline gap-0.5 pb-0.5 font-serif-anthropic italic text-[16px] tracking-[-0.01em] transition-colors duration-300 ${
                    isActive
                      ? "text-[#d97757]"
                      : "text-[#141413] hover:text-[#c6613f]"
                  }`}
                >
                  <span>{item.label}</span>
                  <sup className="font-mono-anthropic not-italic text-[9px] font-medium text-[#d97757] tracking-normal transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    {item.workIndex}
                  </sup>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#d97757] origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-[0.35] opacity-60 group-hover:scale-x-100 group-hover:opacity-100"
                    }`}
                  />
                </Link>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`font-mono-anthropic text-[12px] font-medium tracking-[0.04em] uppercase transition-all duration-300 ${navLinkClass}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile Menu Button with Animated CSS Hamburger Icon */}
        <button
          onClick={handleToggle}
          className={`md:hidden flex flex-col justify-between w-6 h-[16px] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus:outline-none z-50 relative group ${hamburgerClass}`}
          aria-label="Toggle navigation menu"
        >
          <span
            className={`w-6 h-[2px] bg-current rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isOpen ? "rotate-45 translate-y-[7px]" : ""
            }`}
          />
          <span
            className={`w-6 h-[2px] bg-current rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isOpen ? "opacity-0 scale-x-0" : ""
            }`}
          />
          <span
            className={`w-6 h-[2px] bg-current rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isOpen ? "-rotate-45 -translate-y-[7px]" : ""
            }`}
          />
        </button>

        {/* Mobile Dropdown Menu with Expanding Motion-Blur Animation */}
        <div
          className={`absolute top-full left-0 right-0 glassmorphic-menu border-b border-[var(--border-light)]/70 p-6 flex flex-col space-y-4 md:hidden shadow-[0_12px_24px_rgba(0,0,0,0.05)] z-40 ${
            !hasOpened
              ? "opacity-0 pointer-events-none hidden"
              : isOpen
              ? "animate-menu-open"
              : "animate-menu-close"
          }`}
        >
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            if (item.workIndex) {
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-baseline justify-between py-2 border-b border-[var(--border-light)]/30 last:border-b-0 transition-colors ${
                    isActive
                      ? "text-[#d97757]"
                      : "text-[var(--text-charcoal)] hover:text-[#c6613f]"
                  }`}
                >
                  <span className="font-serif-anthropic italic text-[17px] tracking-[-0.01em]">
                    {item.label}
                    <sup className="ml-0.5 font-mono-anthropic not-italic text-[9px] text-[#d97757]">
                      {item.workIndex}
                    </sup>
                  </span>
                  <span className="font-mono-anthropic text-[10px] tracking-[0.12em] uppercase text-[#d97757]/80">
                    ↗
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="font-mono-anthropic text-[13px] font-semibold tracking-[0.06em] uppercase text-[var(--text-charcoal)] hover:text-[var(--accent-rust)] py-2 border-b border-[var(--border-light)]/30 last:border-b-0 transition-colors"
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
