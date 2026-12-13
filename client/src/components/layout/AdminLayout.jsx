import { useState } from "react";
import {
  CalendarCog,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Ticket,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";

const sidebarLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-3 px-3 py-2.5 rounded-lg text-label-lg transition-colors duration-150 ${
    isActive
      ? "bg-surface-container-low text-primary-container"
      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
  }`;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    navigate("/login");
  };

  const handleAddEvent = () => {
    setDrawerOpen(false);
    navigate("/admin/events?create=1");
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-on-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-surface border-r border-outline-variant min-h-screen justify-between p-5 sticky top-0 h-screen">
        <div className="flex flex-col gap-8">
          <Link to="/admin/events" className="inline-flex items-center gap-2.5 px-2">
            <span className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shadow-xs">
              <Ticket className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div>
              <span className="text-headline-sm font-display block leading-none text-on-surface">
                Eventra
              </span>
              <span className="text-label-sm text-on-surface-variant">
                Admin Console
              </span>
            </div>
          </Link>

          <nav aria-label="Admin navigation" className="flex flex-col gap-1">
            <NavLink to="/admin" end className={sidebarLinkClass}>
              <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
              <span>Dashboard</span>
            </NavLink>

            <NavLink to="/admin/events" className={sidebarLinkClass}>
              <CalendarCog className="h-5 w-5" aria-hidden="true" />
              <span>Manage Events</span>
            </NavLink>

            <button
              type="button"
              onClick={handleAddEvent}
              className="w-full text-left inline-flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface text-label-lg transition-colors duration-150"
            >
              <PlusCircle className="h-5 w-5" aria-hidden="true" />
              <span>Add Event</span>
            </button>

            <NavLink to="/events" className={sidebarLinkClass}>
              <Compass className="h-5 w-5" aria-hidden="true" />
              <span>Explore Events</span>
            </NavLink>
          </nav>
        </div>

        <div className="pt-4 border-t border-outline-variant/60 flex flex-col gap-3">
          {user && (
            <div className="px-3">
              <p className="text-label-md text-on-surface truncate">
                {user.name}
              </p>
              <p className="text-body-sm text-on-surface-variant truncate">
                {user.email}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface text-label-lg transition-colors duration-150 w-full"
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Header */}
      <header className="lg:hidden bg-surface border-b border-outline-variant px-4 h-16 flex items-center justify-between sticky top-0 z-30">
        <Link to="/admin/events" className="inline-flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
            <Ticket className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className="text-headline-sm font-display text-on-surface">
            Eventra Admin
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-label={drawerOpen ? "Close admin menu" : "Open admin menu"}
          className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low"
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Nav Dropdown */}
      {drawerOpen && (
        <div className="lg:hidden bg-surface border-b border-outline-variant px-4 py-4 space-y-2">
          <nav className="flex flex-col gap-1">
            <NavLink
              to="/admin"
              end
              onClick={() => setDrawerOpen(false)}
              className={sidebarLinkClass}
            >
              <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/admin/events"
              onClick={() => setDrawerOpen(false)}
              className={sidebarLinkClass}
            >
              <CalendarCog className="h-5 w-5" aria-hidden="true" />
              <span>Manage Events</span>
            </NavLink>
            <button
              type="button"
              onClick={handleAddEvent}
              className="text-left inline-flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low text-label-lg"
            >
              <PlusCircle className="h-5 w-5" aria-hidden="true" />
              <span>Add Event</span>
            </button>
            <NavLink
              to="/events"
              onClick={() => setDrawerOpen(false)}
              className={sidebarLinkClass}
            >
              <Compass className="h-5 w-5" aria-hidden="true" />
              <span>Explore Events</span>
            </NavLink>
          </nav>

          <div className="pt-2 border-t border-outline-variant/60">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-3 px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low text-label-lg w-full"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Admin Workspace */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
