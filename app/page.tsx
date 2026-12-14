import { MapPin, Download, AtSign, Linkedin, Github } from "lucide-react";
import Footer from "./components/Footer";
import Header from "./components/Header";
import AristotleShowcaseLazy from "./components/AristotleShowcaseLazy";
import TypingGreeting from "./components/TypingGreeting";
import ProjectsShowcase from "./components/ProjectsShowcase";
import ExperienceSection from "./components/ExperienceSection";
import EducationSection from "./components/EducationSection";
import { HIRE_MAILTO_URL } from "./lib/email";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-warm)] text-[var(--text-charcoal)] font-sans-anthropic selection:bg-[var(--highlight-selection)] selection:text-[var(--text-charcoal)]">
      {/* Navigation Header */}
      <Header />

      {/* HERO / WELCOME SECTION */}
      <section
        id="hero"
        className="relative flex-1 min-h-screen -mt-[69px] pt-[69px] pb-16 md:pb-20 flex items-center w-full px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 scroll-mt-[69px] bg-[var(--bg-warm)] overflow-hidden"
      >
        {/* Right-bottom aligned Nordic Globe with locked Tampere ping */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute right-0 bottom-0 sm:w-[72vw] lg:w-auto lg:h-[80%] aspect-[3/2] opacity-80 pointer-events-none select-none z-0"
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0.55) 82%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0.55) 82%, rgba(0,0,0,0) 100%)",
          }}
        >
          <img
            src="/nordic_globe_hero.png"
            alt=""
            className="w-full h-full object-contain"
            draggable={false}
          />
          <span
            className="absolute -translate-x-1/2 -translate-y-1/2 flex h-3 w-3"
            style={{ left: "49.5%", top: "62.5%" }}
          >
            <span className="animate-blinker-glow absolute inline-flex h-full w-full rounded-full bg-[var(--accent-rust)] opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--accent-rust)] ring-2 ring-[#faf9f5]/80" />
          </span>
        </div>

        {/* Letters and text typography */}
        <div className="relative z-10 w-full max-w-4xl py-12 md:py-20 flex flex-col gap-3">
          <div className="flex flex-col gap-8">
            <div className="relative font-mono-anthropic text-[1.25rem] md:text-[1.5rem] lg:text-[1.75rem] xl:text-[2rem] 2xl:text-[2.25rem] font-semibold tracking-tight text-[var(--text-charcoal)]/85 flex items-center flex-wrap w-fit">
              <div
                aria-hidden="true"
                className="absolute -inset-x-16 -inset-y-8 bg-[radial-gradient(closest-side,rgba(250,249,245,0.95)_0%,rgba(250,249,245,0.75)_45%,rgba(250,249,245,0.28)_75%,rgba(250,249,245,0)_100%)] pointer-events-none -z-10"
              />
              <TypingGreeting />
              <span className="ml-3">I'm</span>
            </div>
            <h1 className="relative font-serif-anthropic text-[4.5rem] md:text-[5.5rem] lg:text-[7rem] xl:text-[8.5rem] 2xl:text-[11.5rem] font-normal leading-[1.05] text-[var(--text-charcoal)] w-fit">
              <div
                aria-hidden="true"
                className="absolute -inset-x-20 -inset-y-10 bg-[radial-gradient(closest-side,rgba(250,249,245,0.95)_0%,rgba(250,249,245,0.75)_45%,rgba(250,249,245,0.28)_75%,rgba(250,249,245,0)_100%)] pointer-events-none -z-10"
              />
              Thineth
            </h1>
          </div>

          <p className="relative font-sans-anthropic text-xl text-[var(--text-secondary)] leading-[1.7] font-normal max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-2xl mt-7">
            <span
              aria-hidden="true"
              className="absolute -inset-x-20 -inset-y-10 bg-[radial-gradient(closest-side,rgba(250,249,245,0.95)_0%,rgba(250,249,245,0.78)_48%,rgba(250,249,245,0.32)_76%,rgba(250,249,245,0)_100%)] pointer-events-none -z-10"
            />
            Building apps that people love to use. Software Engineer and student at TAMK crafting fast mobile apps, simple web tools, and reliable real-time systems with care.
          </p>

          {/* Inline contact icons: universal across all breakpoints */}
          <div className="relative flex items-center gap-6 mt-6 text-[var(--text-charcoal)] w-fit">
            <div
              aria-hidden="true"
              className="absolute -inset-x-16 -inset-y-8 bg-[radial-gradient(closest-side,rgba(250,249,245,0.95)_0%,rgba(250,249,245,0.75)_45%,rgba(250,249,245,0.28)_75%,rgba(250,249,245,0)_100%)] pointer-events-none -z-10"
            />
            <a
              href={HIRE_MAILTO_URL}
              data-contact-trigger="true"
              className="hover:opacity-75 transition-all duration-300 hover:scale-110 active:scale-95"
              aria-label="Email Me"
            >
              <AtSign className="w-6 h-6" strokeWidth={2} />
            </a>
            <a
              href="https://www.linkedin.com/in/thineth-nayanananda-54815b228/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:opacity-75 transition-all duration-300 hover:scale-110 active:scale-95"
              aria-label="LinkedIn Profile"
            >
              <Linkedin className="w-[22px] h-[22px]" strokeWidth={2} />
            </a>
            <a
              href="https://github.com/sheharanayanananda"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:opacity-75 transition-all duration-300 hover:scale-110 active:scale-95"
              aria-label="GitHub Profile"
            >
              <Github className="w-6 h-6" strokeWidth={2} />
            </a>
          </div>

          <div className="flex flex-col gap-10 mt-6">
            <div className="relative flex items-center gap-2 text-[var(--text-charcoal)]/75 w-fit">
              <div
                aria-hidden="true"
                className="absolute -inset-x-8 -inset-y-4 bg-[radial-gradient(ellipse_at_center,rgba(250,249,245,0.95)_0%,rgba(250,249,245,0.72)_50%,rgba(250,249,245,0)_80%)] pointer-events-none -z-10"
              />
              <MapPin className="w-5 h-5 flex-shrink-0" />
              <span className="font-mono-anthropic tracking-tight">Tampere, Finland</span>
            </div>

            <a
              href={HIRE_MAILTO_URL}
              data-contact-trigger="true"
              className="inline-flex w-fit items-center gap-4 bg-[var(--text-charcoal)] text-[var(--bg-warm)] hover:bg-[#141413]/90 px-6 py-4 rounded-xl font-sans-anthropic font-semibold text-xs tracking-[-0.08px] uppercase transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-sm"
              aria-label="Open to work - email me"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-blinker-glow absolute inline-flex h-full w-full rounded-full bg-[var(--accent-rust)] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--accent-rust)]"></span>
              </span>
              <span className="tracking-tight font-mono-anthropic">Open To Work</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="relative flex flex-col w-full px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-0 md:gap-16 lg:gap-20 xl:gap-24 2xl:gap-25 -mt-[1px]">

        {/* ABOUT SECTION */}
        <section
          id="about"
          className="relative z-10 flex flex-col items-center text-center max-w-5xl mx-auto gap-12 pt-16 md:pt-20 pb-16 md:pb-24 scroll-mt-[69px]"
        >
          <div className="flex flex-col items-center mb-4">
            <h2 className="font-serif-anthropic text-4xl font-normal text-[var(--text-charcoal)] leading-[1.1]">
              ABOUT
            </h2>
          </div>

          <div className="space-y-8 text-xl leading-[1.7] text-[var(--text-secondary)]/80 font-sans-anthropic max-w-3xl mx-auto font-normal">
            <p>
              I'm Thineth. I build and ship mobile and web applications from idea all the way to production. Whether stabilizing a platform for thousands of live users or managing a catalog with 50,000+ products, I turn complex technical challenges into smooth, reliable tools that people love to use.
            </p>
            <p>
              Teams often bring me in when a project is messy, fragile, or half-finished. With hands-on ownership across Flutter, Swift, Laravel, and Next.js, I step in, clear out technical debt, and transform tricky codebases into fast, dependable products that founders can trust.
            </p>

            <blockquote className="border-l-3 border-[var(--accent-rust)] pl-6 py-2 my-10 text-left italic font-serif-anthropic font-medium text-[var(--text-charcoal)] max-w-2xl mx-auto">
              &ldquo;Success is not a destination, It’s a journey that most don’t realize.&rdquo;
            </blockquote>

            <div className="pt-4 flex justify-center">
              <a
                href="/resume.pdf"
                download
                className="inline-flex items-center gap-3 bg-[var(--accent-rust)] text-[var(--bg-warm)] hover:bg-[var(--accent-rust-hover)] px-5 py-4 rounded-xl font-sans-anthropic font-semibold text-xs uppercase transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Get Resume</span>
                <Download className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <AristotleShowcaseLazy />

      {/* Main Container for rest of projects & experience */}
      <main className="flex flex-col w-full px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-0 gap-0 md:pt-6 md:pt-8 md:gap-16 lg:gap-20 xl:gap-24 2xl:gap-25">
        
        <ProjectsShowcase />

        <ExperienceSection />

        <EducationSection />

        {/* UPDATES SECTION */}
        <section id="updates" className="pt-16 pb-4 md:pt-24 md:pb-4 space-y-16 scroll-mt-[69px] content-visibility-auto">
          {/* Header */}
          <div className="flex flex-col items-center mb-12 text-center max-w-3xl mx-auto">
            <h2 className="font-serif-anthropic text-3xl md:text-4xl font-normal text-[var(--text-charcoal)] leading-[1.1]">
              UPDATES
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-8 max-w-7xl xl:max-w-[1400px] mx-auto p-2 pt-6 pb-2 items-stretch justify-center">
            {/* Card 1: Aristotle */}
            <div className="flex flex-col justify-between border border-[var(--border-light)]/40 bg-[var(--card-bg)] p-6 md:p-8 lg:p-10 rounded-3xl shadow-[0_2px_16px_rgba(20,20,19,0.04)] hover:shadow-[0_8px_24px_rgba(20,20,19,0.07)] hover:border-[var(--text-secondary)]/30 hover:bg-[var(--card-hover-bg)]/20 transition-all duration-300 group">
              <div className="space-y-4">
                <h3 className="font-serif-anthropic text-2xl font-normal text-[var(--text-charcoal)] group-hover:text-[var(--accent-rust)] transition-colors duration-300">
                  Aristotle
                </h3>
                <p className="text-base text-[var(--text-charcoal)]/90 leading-relaxed font-serif-anthropic">
                  A native macOS app for typing math and Greek symbols anywhere. Hit Option + Space to open a floating palette, search by name, and drop the symbol straight into any app.
                </p>
              </div>
              <div className="pt-6 font-mono-anthropic text-[11px] text-[var(--text-secondary)]/70">
                macOS &middot; SwiftUI &middot; Coming Soon
              </div>
            </div>

            {/* Card 2: TAMK / Finland (Highlighted) */}
            <div className="flex flex-col justify-between border border-[#749bd0]/30 bg-[#749bd0]/10 p-6 md:p-8 lg:p-10 rounded-3xl shadow-[0_2px_16px_rgba(20,20,19,0.04)] hover:shadow-[0_8px_24px_rgba(20,20,19,0.07)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#749bd0]/60 group">
              <div className="space-y-4">
                <h3 className="font-serif-anthropic text-2xl font-normal text-[var(--text-charcoal)] group-hover:text-[var(--accent-rust)] transition-colors duration-300">
                  TAMK B.Eng
                </h3>
                <p className="text-base text-[var(--text-charcoal)]/90 leading-relaxed font-serif-anthropic">
                  Studying Software Engineering at TAMK in Tampere. Active member of <strong className="font-semibold text-[var(--text-charcoal)]">Source</strong> (TAMK SE Club) and <strong className="font-semibold text-[var(--text-charcoal)]">TIRO ry</strong> (Tampere Engineering Students Association).
                </p>
              </div>
            </div>

            {/* Card 3: Finnish Language Learning */}
            <div className="flex flex-col justify-between border border-[var(--border-light)]/40 bg-[var(--card-bg)] p-6 md:p-8 lg:p-10 rounded-3xl shadow-[0_2px_16px_rgba(20,20,19,0.04)] hover:shadow-[0_8px_24px_rgba(20,20,19,0.07)] hover:border-[var(--text-secondary)]/30 hover:bg-[var(--card-hover-bg)]/20 transition-all duration-300 group">
              <div className="space-y-4">
                <h3 className="font-serif-anthropic text-2xl font-normal text-[var(--text-charcoal)] group-hover:text-[var(--accent-rust)] transition-colors duration-300">
                  Finnish Fluency
                </h3>
                <p className="text-base text-[var(--text-charcoal)]/90 leading-relaxed font-serif-anthropic">
                  Finished the Suomen kieli 1 course at TAMK and now preparing to take the YKI test in April, keeping up daily practice through Finnish YouTube and Duolingo.
                </p>
              </div>
              <div className="pt-6 font-mono-anthropic text-[11px] text-[var(--text-secondary)]/70">
                Suomen kieli &middot; YKI Test in April
              </div>
            </div>

            {/* Card 4: Actively Available (Centered in row 2 on 3-col grid) */}
            <a
              href={HIRE_MAILTO_URL}
              data-contact-trigger="true"
              className="flex flex-col justify-between border border-[var(--border-light)]/40 bg-[var(--card-bg)] p-6 md:p-8 lg:p-10 rounded-3xl shadow-[0_2px_16px_rgba(20,20,19,0.04)] hover:shadow-[0_8px_24px_rgba(20,20,19,0.07)] hover:border-[var(--text-secondary)]/30 hover:bg-[var(--card-hover-bg)]/20 transition-all duration-300 group cursor-pointer md:col-span-2 lg:col-span-1 lg:col-start-2"
            >
              <div className="space-y-4">
                <h3 className="font-serif-anthropic text-2xl font-normal text-[var(--text-charcoal)] group-hover:text-[var(--accent-rust)] transition-colors duration-300">
                  Available for Roles
                </h3>
                <p className="text-base text-[var(--text-charcoal)]/90 leading-relaxed font-serif-anthropic">
                  Actively seeking software engineering positions, internships, and contracts across full-stack web and mobile engineering (Flutter / Swift).
                </p>
              </div>
              <div className="pt-6 font-mono-anthropic text-[11px] text-[var(--accent-rust)] font-medium flex items-center gap-1.5 group-hover:underline">
                <span>Open for Hire</span>
                <span aria-hidden="true">&rarr;</span>
              </div>
            </a>
          </div>
        </section>

      </main>

      <Footer />

    </div>
  );
}
