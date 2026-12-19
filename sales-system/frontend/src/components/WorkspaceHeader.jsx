import { useRef, useState } from "react";
import { ChevronRight, Menu, Search, Settings } from "lucide-react";
import { groups } from "./Sidebar.jsx";

export default function WorkspaceHeader({ user, activePage, onNavigate, menuButton, isMenuOpen, onOpenMenu }) {
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const input = useRef(null);
  const pages = groups.flatMap(group => group.items).filter(item => !item.admin || user.role === "admin");
  const matches = pages.filter(item => `${item.page} ${item.label || ""} ${item.keywords || ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const choose = page => {
    onNavigate(page);
    setQuery("");
    setSearchOpen(false);
  };
  return <header className="app-header workspace-header">
    <div className="mobile-header">
      <button ref={menuButton} className="menu-button" type="button" aria-label="Open navigation menu" aria-expanded={isMenuOpen} aria-controls="application-navigation" onClick={onOpenMenu}><Menu size={22} aria-hidden="true"/></button>
      <img className="mobile-logo" src="/rje-logo.png" alt="RJE Motorparts and Accessories"/>
    </div>
    <div className="workspace-location"><span>Workspace</span><ChevronRight size={14} aria-hidden="true"/><strong>{pages.find(item => item.page === activePage)?.label || activePage}</strong></div>
    <form className="workspace-search" role="search" onSubmit={event => { event.preventDefault(); if (query.trim() && matches.length) choose(matches[0].page); }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }} onKeyDown={event => { if (event.key === "Escape") { input.current?.focus(); setSearchOpen(false); } }}>
      <Search size={18} aria-hidden="true"/>
      <input ref={input} type="search" aria-label="Search workspace pages" placeholder="Find a page…" value={query} onFocus={() => setSearchOpen(true)} onChange={event => { setQuery(event.target.value); setSearchOpen(true); }} autoComplete="off"/>
      {searchOpen && query.trim() && <div className="workspace-search-results" aria-label="Matching pages">
        {matches.length ? matches.map(item => <button key={item.page} type="button" onClick={() => choose(item.page)}><item.icon size={17} aria-hidden="true"/>{item.label || item.page}<ChevronRight size={15} aria-hidden="true"/></button>) : <p role="status">No matching pages.</p>}
      </div>}
    </form>
    <button className="workspace-profile" type="button" onClick={() => onNavigate("Settings")} aria-label="Open account settings" title="Account settings">
      <span className="workspace-avatar" aria-hidden="true">{user.name?.charAt(0).toUpperCase() || "U"}</span>
      <span className="workspace-profile-copy"><strong>{user.name || "User"}</strong><small>{user.role}</small></span>
      <Settings size={17} aria-hidden="true"/>
    </button>
  </header>;
}
