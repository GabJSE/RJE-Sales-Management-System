import ThemeControl from "../components/ThemeControl.jsx";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (!form.username || !form.password) return setError("Username and password are required.");
    try { setIsSaving(true); setError(""); await login(form); } catch (requestError) { setError(requestError.message); } finally { setIsSaving(false); }
  };
  return <main className="login-page"><div className="login-appearance"><ThemeControl compact/></div><form className="login-card" onSubmit={submit} aria-busy={isSaving}><div className="brand login-brand"><img className="login-logo" src="/rje-logo.png" alt="RJE Motorparts and Accessories" /></div><p className="eyebrow">Welcome back</p><h1>Sign in</h1>{error && <div className="notice error" role="alert">{error}</div>}<label>Username<input value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} autoComplete="username" required /></label><label htmlFor="login-password">Password</label><div className="password-field"><input id="login-password" type={showPassword ? "text" : "password"} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} autoComplete="current-password" required /><button type="button" aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button></div><button className="primary-button" type="submit" disabled={isSaving}>{isSaving ? "Signing in..." : "Sign in"}</button></form></main>;
}
export default Login;
