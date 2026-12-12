import { Ticket } from "lucide-react";
import { Link } from "react-router";
import authPageImg from "../../assets/authPage.png";

export default function AuthLayout({
  children,
  badgeIcon,
  badgeText,
  heroTitle,
  heroDescription,
}) {
  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-background text-on-surface">
      {/* Left Column: Auth Form */}
      <main className="lg:col-span-6 lg:h-screen flex flex-col justify-between px-6 py-5 sm:px-12 lg:px-16 bg-surface overflow-y-auto">
        <header className="flex items-center justify-between shrink-0">
          <Link
            to="/events"
            className="inline-flex items-center gap-2.5 text-on-surface rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            <span className="w-9 h-9 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shadow-xs">
              <Ticket className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-headline-sm tracking-tight font-display">
              Eventra
            </span>
          </Link>

          <Link
            to="/events"
            className="text-label-md text-on-surface-variant hover:text-primary-container transition-colors duration-150"
          >
            Browse Events
          </Link>
        </header>

        <div className="w-full max-w-md mx-auto my-4">{children}</div>

        <footer className="text-on-surface-variant text-body-sm shrink-0">
          © 2026 Eventra Inc. All rights reserved.
        </footer>
      </main>

      {/* Right Column: Visual Panel */}
      <aside className="hidden lg:flex lg:col-span-6 relative bg-inverse-surface overflow-hidden h-full">
        <img
          src={authPageImg}
          alt="Live concert hall illuminated with indigo and warm stage lighting"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
          aria-hidden="true"
        />
        <div className="relative mt-auto p-12 text-on-primary">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container/90 text-on-primary text-label-md mb-4">
            {badgeIcon}
            <span>{badgeText}</span>
          </span>
          <h2 className="text-headline-lg text-on-primary text-balance">
            {heroTitle}
          </h2>
          <p className="text-body-lg text-on-primary-container mt-3 max-w-lg text-pretty">
            {heroDescription}
          </p>
        </div>
      </aside>
    </div>
  );
}
