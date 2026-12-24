import { useEffect, useState } from "react";
import "./Nav.css";

const LINKS = [
  { page: "discovery", label: "Find a senior" },
  { page: "dashboard", label: "My line" },
  { page: "chat", label: "Chat" },
  { page: "session", label: "Session" },
];

const Logo = () => (
  <svg width="46" height="28" viewBox="0 0 46 28" aria-hidden="true">
    <circle cx="35" cy="14" r="11" fill="#FFD27A" opacity="0.4" />
    <path d="M2 14h33" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    <circle cx="6" cy="14" r="4" fill="currentColor" />
    <circle cx="20" cy="14" r="4" fill="currentColor" />
    <circle cx="35" cy="14" r="6.5" fill="#FFC95F" />
  </svg>
);

const SunIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <circle cx="10" cy="10" r="3.6" />
    <path d="M10 1.8v1.8M10 16.4v1.8M1.8 10h1.8M16.4 10h1.8M4.2 4.2l1.3 1.3M14.5 14.5l1.3 1.3M4.2 15.8l1.3-1.3M14.5 5.5l1.3-1.3" />
  </svg>
);

const MoonIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    <path d="M16.8 12.2A7.2 7.2 0 0 1 7.8 3.2a7.2 7.2 0 1 0 9 9z" />
  </svg>
);

export default function Nav({ page, setPage, dark, setDark, user, onSignOut }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 500);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overSky = page === "landing" && !pastHero;

  const goTo = (nextPage) => {
    setPage(nextPage);
    setMenuOpen(false);
  };

  return (
    <header className={overSky ? "nav nav-over-sky" : "nav"}>
      <div className="nav-inner">
        <button className="nav-brand" onClick={() => goTo("landing")}>
          <Logo />
          HelpHive
        </button>

        <button
          className="nav-theme"
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          title={dark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={() => setDark(!dark)}
        >
          {dark ? <SunIcon /> : <MoonIcon />}
        </button>

        <button
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <nav
          id="main-menu"
          aria-label="Main"
          className={menuOpen ? "nav-menu nav-menu-open" : "nav-menu"}
        >
          {LINKS.map((link) => (
            <button
              key={link.page}
              className="nav-link"
              aria-current={page === link.page ? "page" : undefined}
              onClick={() => goTo(link.page)}
            >
              {link.label}
            </button>
          ))}

          {user?.role === "mentor" && (
            <button
              className="nav-link"
              aria-current={page === "my-profile" ? "page" : undefined}
              onClick={() => goTo("my-profile")}
            >
              My profile
            </button>
          )}

          {user ? (
            <button className="nav-link" onClick={onSignOut}>
              Sign out
            </button>
          ) : (
            <button className="nav-signin" onClick={() => goTo("auth")}>
              Sign in
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
