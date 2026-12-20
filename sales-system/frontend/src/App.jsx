import { requestNavigation } from "./utils/navigation.js";
import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import Sidebar from "./components/Sidebar.jsx";
import WorkspaceHeader from "./components/WorkspaceHeader.jsx";
import Login from "./pages/Login.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { SettingsProvider } from "./context/SettingsContext.jsx";
import "./styles.css";
import "./design-system.css";

const pageImports = {
  Dashboard: () => import("./pages/Dashboard.jsx"),
  Reports: () => import("./pages/Reports.jsx"),
  Users: () => import("./pages/Users.jsx"),
  Settings: () => import("./pages/Settings.jsx"),
  Backup: () => import("./pages/Backup.jsx"),
  "Daily Settlements": () => import("./pages/DailySettlements.jsx"),
  "TikTok Orders": () => import("./pages/TikTokOrders.jsx"),
  "TikTok Products": () => import("./pages/TikTokProducts.jsx"),
  "TikTok Reviews": () => import("./pages/TikTokReviews.jsx"),
  "Customer Service": () => import("./pages/CustomerService.jsx"),
};
const pages = Object.fromEntries(Object.entries(pageImports).map(([name, load]) => [name, lazy(load)]));

function preloadPage(page) {
  // Respect constrained connections and fetch code only on navigation intent.
  const connection = navigator.connection;
  if (connection?.saveData || ["slow-2g", "2g"].includes(connection?.effectiveType)) return;
  // A navigation still owns failure handling if an optional preload fails.
  pageImports[page]?.().catch(() => {});
}

class PageErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <section className="panel route-load-state" role="alert"><p>Unable to load this page. Check your connection or reload to get the latest application.</p><button className="primary-button" type="button" onClick={() => window.location.reload()}>Reload page</button></section>;
    return this.props.children;
  }
}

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
  const Page = pages[activePage];

  return <div className="app-shell"><a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); main.current.focus(); }}>Skip to main content</a><Sidebar activePage={activePage} onNavigate={navigate} onPreload={preloadPage} user={user} onLogout={() => requestNavigation(logout)} isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} /><main ref={main} id="main-content" tabIndex={-1} className="main-content"><WorkspaceHeader user={user} activePage={activePage} onNavigate={navigate} menuButton={menuButton} isMenuOpen={isMenuOpen} onOpenMenu={() => setIsMenuOpen(true)} />
    <PageErrorBoundary key={activePage}><Suspense fallback={<div className="panel route-load-state" role="status" aria-busy="true"><LoaderCircle className="rje-spinner" aria-hidden="true" size={20}/><span>Loading page…</span></div>}>
      {Page ? <Page /> : <PlaceholderPage title={activePage} />}
    </Suspense></PageErrorBoundary>
  </main></div>;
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
