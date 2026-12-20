import { useEffect, useState } from "react";
import { BarChart3, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Gauge, LogOut, MessageCircle, PackageSearch, Settings, Star, Users, DatabaseBackup, X } from "lucide-react";
import ThemeControl from "./ThemeControl.jsx";
export const groups = [
  { label: "Dashboard", items: [{ page: "Dashboard", icon: Gauge }] },
  { label: "TikTok Shop", items: [{ page: "TikTok Products", keywords: "inventory listings stock capital pricing", icon: PackageSearch }, { page: "TikTok Orders", keywords: "sales fulfillment delivery", icon: ClipboardList }, { page: "Customer Service", keywords: "messages inbox chat", icon: MessageCircle }, { page: "TikTok Reviews", label: "Product Reviews", icon: Star }, { page: "Daily Settlements", label: "Settlements & Profit", keywords: "withdrawals transaction history finance earnings", icon: BarChart3 }] },
  { label: "Analytics", items: [{ page: "Reports", keywords: "profit analytics sales revenue exports", icon: BarChart3 }] },
  { label: "Management", items: [{ page: "Settings", label: "Settings / Connection", icon: Settings }, { page: "Users", label: "Users", icon: Users, admin: true }, { page: "Backup", label: "Backup & data", icon: DatabaseBackup, admin: true }] },
];
const initialExpanded = () => { try { return JSON.parse(sessionStorage.getItem("rje_nav_groups")) || ["TikTok Shop"]; } catch { return ["TikTok Shop"]; } };
export default function Sidebar({ activePage, onNavigate, onPreload, user, onLogout, isOpen, onClose }) {
  const [expanded, setExpanded] = useState(initialExpanded);
  const [desktopCollapsed, setCollapsed] = useState(() => sessionStorage.getItem("rje_sidebar_collapsed") === "1");
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 700px)").matches);
  const collapsed = desktopCollapsed && !mobile;
  useEffect(() => {
    const activeGroup = groups.find(group => group.items.some(item => item.page === activePage));
    if (activeGroup) setExpanded(current => current.includes(activeGroup.label) ? current : [...current, activeGroup.label]);
  }, [activePage]);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 700px)");
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const toggleGroup = label => setExpanded(current => { const next = current.includes(label) ? current.filter(item => item !== label) : [...current, label]; sessionStorage.setItem("rje_nav_groups", JSON.stringify(next)); return next; });
  const toggleCollapsed = () => setCollapsed(value => { sessionStorage.setItem("rje_sidebar_collapsed", value ? "0" : "1"); return !value; });
  const navigate = page => { onNavigate(page); onClose(); };
  return <><button className={`sidebar-overlay ${isOpen ? "visible" : ""}`} type="button" tabIndex={-1} aria-hidden="true" onClick={onClose} /><aside id="application-navigation" className={`sidebar ${isOpen ? "open" : ""} ${collapsed ? "collapsed" : ""}`} aria-label="Application navigation">
    <div className="brand"><div className="brand-content"><img className="brand-logo" src="/rje-logo.png" alt="RJE Motorparts and Accessories" /></div><button className="sidebar-collapse" type="button" onClick={toggleCollapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <ChevronRight size={24}/> : <ChevronLeft size={24}/>}</button><button className="mobile-sidebar-close" type="button" onClick={onClose} aria-label="Close menu"><X size={22}/></button></div>
    <nav>{groups.map(group => { const items = group.items.filter(item => !item.admin || user?.role === "admin"); if (!items.length) return null; const hasActive = items.some(item => item.page === activePage); const open = expanded.includes(group.label) || items.length === 1; return <div className={`nav-group ${hasActive ? "has-active" : ""}`} key={group.label}>
      {items.length > 1 && !collapsed ? <button className="nav-group-trigger" onClick={() => toggleGroup(group.label)} aria-expanded={open}><span>{group.label}</span><ChevronDown size={15} className={open ? "rotated" : ""}/></button> : !collapsed && <p className="nav-section-label">{group.label}</p>}
      <div className={`nav-group-items ${open || collapsed ? "expanded" : ""}`} hidden={!open && !collapsed}>{items.map(item => { const Icon = item.icon; return <button aria-label={item.label || item.page} aria-current={activePage === item.page ? "page" : undefined} title={collapsed ? item.label || item.page : undefined} className={`nav-item ${activePage === item.page ? "active" : ""}`} key={item.page} onPointerEnter={event => { if (event.pointerType === "mouse") onPreload?.(item.page); }} onFocus={() => onPreload?.(item.page)} onClick={() => navigate(item.page)}><Icon aria-hidden="true" className="nav-icon" size={18}/><span>{item.label || item.page}</span></button>; })}</div>
    </div>; })}</nav>
    <footer className="sidebar-footer"><div className="sidebar-theme"><span>Appearance</span><ThemeControl compact /></div><div className="sidebar-account"><div className="account-avatar" aria-hidden="true">{user?.name?.charAt(0).toUpperCase() || "U"}</div><div className="account-copy" title={user?.name || "User"}><strong>{user?.name || "User"}</strong><small>{user?.role}</small></div><button className="sidebar-logout" type="button" aria-label="Log out" title="Log out" onClick={() => { onLogout(); onClose(); }}><LogOut size={17}/><span>Log out</span></button></div></footer>
  </aside></>;
}
