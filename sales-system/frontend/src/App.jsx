import { requestNavigation } from "./utils/navigation.js";
import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import Sidebar from "./components/Sidebar.jsx";
import WorkspaceHeader from "./components/WorkspaceHeader.jsx";
import Reports from "./pages/Reports.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Users from "./pages/Users.jsx";
import Login from "./pages/Login.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Settings from "./pages/Settings.jsx";
import { SettingsProvider } from "./context/SettingsContext.jsx";
import Backup from "./pages/Backup.jsx";
import DailySettlements from "./pages/DailySettlements.jsx";
import TikTokOrders from "./pages/TikTokOrders.jsx";
import TikTokProducts from "./pages/TikTokProducts.jsx";
import TikTokReviews from "./pages/TikTokReviews.jsx";
import CustomerService from "./pages/CustomerService.jsx";
import "./styles.css";
import "./design-system.css";

function PlaceholderPage({ title }) {
  return <section className="placeholder"><p className="eyebrow">Coming in the next phase</p><h1>{title}</h1><p className="muted">This page will be connected after the Products feature is complete.</p></section>;
}

function App() {
  const { user, logout } = useAuth();
  const currentPath = useRef(window.location.href);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const main = useRef(null);
  useEffect(() => {
    if (!isMenuOpen) return;
    const sidebar = document.getElementById("application-navigation");
    const content = main.current;
    content.inert = true;
    sidebar.querySelector(".mobile-sidebar-close")?.focus();
    const closeOnEscape = event => {
      if (event.key === "Escape") setIsMenuOpen(false);
      if (event.key !== "Tab") return;
      const controls = [...sidebar.querySelectorAll("button:not([disabled]), a[href]")].filter(control => control.getClientRects().length);
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    const query = window.matchMedia("(max-width: 700px)");
    const closeOnDesktop = () => { if (!query.matches) setIsMenuOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    query.addEventListener("change", closeOnDesktop);
    return () => {
      content.inert = false;
      document.removeEventListener("keydown", closeOnEscape);
      query.removeEventListener("change", closeOnDesktop);
      menuButton.current?.focus();
    };
  }, [isMenuOpen]);
  const pageFromPath = () => {
    const page = { "/dashboard": "Dashboard", "/products": "TikTok Products", "/reports": "Reports", "/users": "Users", "/settings": "Settings", "/backup": "Backup", "/settings/tiktok": "Settings", "/tiktok/products": "TikTok Products", "/tiktok/orders": "TikTok Orders", "/tiktok/reviews": "TikTok Reviews", "/tiktok/customer-service": "Customer Service", "/tiktok/settlements": "Daily Settlements" }[window.location.pathname];
    return page || "Dashboard";
  };
  const [activePage, setActivePage] = useState(pageFromPath);
  useEffect(() => {
    const handlePopState = () => { const destination = window.location.href; requestNavigation(() => { currentPath.current = destination; setActivePage(pageFromPath()); }, () => window.history.pushState({}, "", currentPath.current)); };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  useEffect(() => {
    if (["Users", "Backup"].includes(activePage) && user.role !== "admin") navigate("Dashboard");
  }, [activePage, user.role]);
  const navigate = (page) => {
    const path = { Dashboard: "/dashboard", Reports: "/reports", Users: "/users", Settings: "/settings", Backup: "/backup", "TikTok Shop": "/settings/tiktok", "TikTok Products": "/tiktok/products", "TikTok Orders": "/tiktok/orders", "TikTok Reviews": "/tiktok/reviews", "Customer Service": "/tiktok/customer-service", "Daily Settlements": "/tiktok/settlements" }[page] || "/";
    requestNavigation(() => { window.history.pushState({}, "", path); currentPath.current = window.location.href; setActivePage(page); });
  };

  return <div className="app-shell"><a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); main.current.focus(); }}>Skip to main content</a><Sidebar activePage={activePage} onNavigate={navigate} user={user} onLogout={() => requestNavigation(logout)} isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} /><main ref={main} id="main-content" tabIndex={-1} className="main-content"><WorkspaceHeader user={user} activePage={activePage} onNavigate={navigate} menuButton={menuButton} isMenuOpen={isMenuOpen} onOpenMenu={() => setIsMenuOpen(true)} />{activePage === "Dashboard" ? <Dashboard /> : activePage === "TikTok Products" ? <TikTokProducts /> : activePage === "Reports" ? <Reports /> : activePage === "Users" ? <Users /> : activePage === "Settings" ? <Settings /> : activePage === "Backup" ? <Backup /> : activePage === "TikTok Orders" ? <TikTokOrders /> : activePage === "TikTok Reviews" ? <TikTokReviews /> : activePage === "Customer Service" ? <CustomerService /> : activePage === "Daily Settlements" ? <DailySettlements /> : <PlaceholderPage title={activePage} />}</main></div>;
}

function AuthenticatedApp() {
  const { user, isLoading, logout } = useAuth();
  if (isLoading) return <div className="loading-screen" role="status"><LoaderCircle className="rje-spinner" aria-hidden="true" size={24}/><span>Loading session…</span></div>;
  if (!user) return <Login />;
  return <SettingsProvider><App logout={logout} /></SettingsProvider>;
}

export default function RootApp() {
  return <AuthProvider><AuthenticatedApp /></AuthProvider>;
}
