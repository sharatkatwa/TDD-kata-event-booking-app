import { useState } from "react";
import { LogOut, Menu, ShieldCheck, Ticket, X } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-label-lg transition-colors duration-150 ease-out ${
    isActive
      ? "bg-surface-container-low text-primary-container"
      : "text-on-surface hover:bg-surface-container-low/60 hover:text-primary-container"
  }`;

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-surface border-b border-outline-variant/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand + Navigation Links */}
        <div className="flex items-center gap-8">
          <Link
            to="/events"
            className="inline-flex items-center gap-2.5 text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/40 rounded-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-container text-on-primary shadow-xs">
              <Ticket className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-on-surface">
              Eventra
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-2"
          >
            <NavLink to="/events" className={navLinkClass}>
              Explore Events
            </NavLink>

            {isAuthenticated && (
              <NavLink to="/bookings" className={navLinkClass}>
                My Bookings
              </NavLink>
            )}

            {isAdmin && (
              <NavLink to="/admin/events" className={navLinkClass}>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Manage Events
              </NavLink>
            )}
          </nav>
        </div>

        {/* Right: User Profile + Divider + Logout (or Auth actions) */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated && user ? (
            <>
              <div className="flex items-center gap-3">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-9 w-9 rounded-full object-cover border border-outline-variant/70"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="h-9 w-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center text-label-md font-semibold border border-outline-variant/50"
                  >
                    {getInitials(user.name)}
                  </div>
                )}

                <div className="flex flex-col leading-tight">
                  <span className="text-label-lg text-on-surface">
                    {user.name}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    {user.email}
                  </span>
                </div>
              </div>

              <span
                className="h-6 w-px bg-outline-variant/70"
                aria-hidden="true"
              />

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-label-lg font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors duration-150 ease-out"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-lg text-label-lg text-on-surface hover:bg-surface-container-low transition-colors duration-150"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-label-lg bg-primary-container text-on-primary hover:bg-primary transition-colors duration-150 shadow-xs"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          className="md:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors duration-150"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-outline-variant/60 bg-surface px-4 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <NavLink
              to="/events"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              Explore Events
            </NavLink>

            {isAuthenticated && (
              <NavLink
                to="/bookings"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                My Bookings
              </NavLink>
            )}

            {isAdmin && (
              <NavLink
                to="/admin/events"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Manage Events
              </NavLink>
            )}
          </nav>

          <div className="pt-3 border-t border-outline-variant/60">
            {isAuthenticated && user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    aria-hidden="true"
                    className="h-9 w-9 shrink-0 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center text-label-md font-semibold"
                  >
                    {getInitials(user.name)}
                  </div>
                  <div className="flex flex-col leading-tight min-w-0">
                    <span className="text-label-lg text-on-surface truncate">
                      {user.name}
                    </span>
                    <span className="text-body-sm text-on-surface-variant truncate">
                      {user.email}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-label-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-3.5 py-2 rounded-lg text-label-lg border border-outline-variant text-on-surface"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-3.5 py-2 rounded-lg text-label-lg bg-primary-container text-on-primary"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
