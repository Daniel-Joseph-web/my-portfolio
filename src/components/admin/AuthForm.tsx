"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { signInAdmin, signUpAdmin } from "@/app/actions";

export function AuthForm({ setup, message }: { setup: boolean; message?: string }) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="auth-page">
      <Link className="auth-back" href="/"><ArrowLeft size={16} /> Back to the portfolio</Link>
      <section className="auth-card">
        <Link className="auth-mark" href="/" aria-label="Mechanizo home"><Image src="/images/daniel-joseph-mark.png" alt="" width={66} height={22} /><span>MECHANIZO</span></Link>
        <p className="eyebrow">PORTFOLIO STUDIO · SECURE SIGN IN</p>
        <h1>{setup ? "A space of your own." : "Welcome back."}</h1>
        <p className="auth-lede">{setup ? "First, create your secure portfolio-owner account. Use your authorized email and a strong password." : "Sign in to your private content studio and pick up where you left off."}</p>
        {message && <div className="auth-message" role="status"><LockKeyhole size={15} />{message}</div>}
        <form action={setup ? signUpAdmin : signInAdmin} className="auth-form">
          <label className="cms-field"><span className="cms-field-label">Email address</span><input type="email" name="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required /></label>
          <label className="cms-field"><span className="cms-field-label">{setup ? "Create a password" : "Password"}{setup && <span className="cms-field-hint">At least 12 characters</span>}</span><span className="password-field"><input type={showPassword ? "text" : "password"} name="password" placeholder={setup ? "Choose something secure" : "Your password"} autoComplete={setup ? "new-password" : "current-password"} minLength={setup ? 12 : 1} maxLength={128} required /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
          <button type="submit" className="button button--primary auth-submit">{setup ? "Create my account" : "Sign in to your studio"}<ArrowRight size={17} /></button>
        </form>
        {!setup && <p className="auth-demo-link">Just looking? <Link href="/admin/preview">Preview the dashboard <ArrowRight size={14} /></Link></p>}
        {setup ? <p className="auth-switch">Already set up? <Link href="/admin/sign-in">Sign in <ArrowRight size={13} /></Link></p> : <p className="auth-switch">First visit? <Link href="/admin/setup">Create the owner account <ArrowRight size={13} /></Link></p>}
        <div className="auth-security"><LockKeyhole size={14} /><span>Owner-only access, verified on the server and in the database.</span></div>
      </section>
      <p className="auth-footer">© {new Date().getFullYear()} · Made thoughtfully, by you.</p>
    </div>
  );
}
