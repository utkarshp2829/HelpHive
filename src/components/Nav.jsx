import { useEffect, useState } from "react";
import "./Nav.css";

const LINKS = [
  { page: "discovery", label: "Find a senior" },
  { page: "dashboard", label: "My line" },
  { page: "chat", label: "Chat" },
  { page: "video", label: "Session" },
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

export default function Nav({ page, setPage, dark, setDark }) {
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

          <button className="nav-link" onClick={() => setDark(!dark)}>
            {dark ? "Light mode" : "Dark mode"}
          </button>

          <button className="nav-signin" onClick={() => goTo("auth")}>
            Sign in
          </button>
        </nav>
      </div>
    </header>
  );
}
