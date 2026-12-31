import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "../../services/api.js";

const schema = z.object({ email: z.string().email("Enter a valid email address."), password: z.string().min(1, "Enter your password.") });

export default function AdminLogin() {
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    let active = true;
    api("/auth/me").then(() => { if (active) navigate("/admin/dashboard", { replace: true }); })
      .catch((err) => { if (active && err.status !== 401) setError(err.message); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [navigate]);

  async function onSubmit(values) {
    setError("");
    try {
      await api("/auth/login", { method: "POST", body: JSON.stringify(values) });
      navigate("/admin/dashboard", { replace: true });
    } catch (err) { setError(err.message); }
  }

  if (checking) return <div className="loading-screen"><div className="loader-mark">s<span>.</span></div><div className="loader-line" /><span>Securing your session</span></div>;

  return (
    <main className="login-page">
      <div className="login-glow login-glow-one" /><div className="login-glow login-glow-two" />
      <Link to="/" className="login-back"><ArrowLeft size={16} /> Back to portfolio</Link>
      <section className="login-card">
        <Link className="brand login-brand" to="/"><span className="brand-mark">s<span>.</span></span><span>SAMPADA <b>KHANAL</b></span></Link>
        <div className="login-icon"><LockKeyhole size={21} /></div>
        <span className="eyebrow"><i /> PRIVATE WORKSPACE</span>
        <h1>Welcome back.</h1>
        <p className="login-description">Sign in to manage your portfolio and messages.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="login-form">
          <label>Email address<input autoComplete="username" type="email" placeholder="admin@example.com" {...register("email")} /></label>
          {errors.email && <span className="field-error">{errors.email.message}</span>}
          <label>Password<div className="password-input"><input autoComplete="current-password" type={showPassword ? "text" : "password"} placeholder="Your password" {...register("password")} /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
          {errors.password && <span className="field-error">{errors.password.message}</span>}
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary login-submit" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in to dashboard"}<ArrowUpRight size={16} /></button>
        </form>
        <div className="login-security"><ShieldCheck size={15} /><span>Secure admin access · Your credentials are never stored in this browser</span></div>
      </section>
      <div className="login-footer">SAMPADA KHANAL <span>·</span> ADMIN</div>
    </main>
  );
}
