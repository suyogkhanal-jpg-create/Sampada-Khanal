import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";

const links = [["About", "#about"], ["Skills", "#skills"], ["Education", "#education"], ["Projects", "#projects"], ["Contact", "#contact"]];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [light, setLight] = useState(() => localStorage.getItem("portfolio-theme") === "light");
  function toggleTheme() {
    const next = light ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("portfolio-theme", next);
    setLight(!light);
  }
  return (
    <header className="site-header">
      <nav className="nav-shell container" aria-label="Main navigation">
        <a className="brand" href="#home" onClick={() => setMenuOpen(false)} aria-label="Sampada Khanal home">
          <span className="brand-mark">s<span>.</span></span><span>SAMPADA <b>KHANAL</b></span>
        </a>
        <div className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}>
          {links.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
          <Link to="/admin/login" className="mobile-admin-link" onClick={() => setMenuOpen(false)}>Admin login <ArrowUpRight size={14} /></Link>
        </div>
        <div className="nav-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${light ? "dark" : "light"} mode`}><span className="sr-only">{light ? "Switch to dark mode" : "Switch to light mode"}</span>{light ? <Moon size={17} /> : <Sun size={17} />}</button>
          <Link to="/admin/login" className="nav-admin">Admin <ArrowUpRight size={14} /></Link>
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </nav>
    </header>
  );
}
