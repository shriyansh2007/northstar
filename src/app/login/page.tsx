import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Sign in — Northstar" };
export default function LoginPage() { return <main className="auth-shell"><section className="auth-card"><span className="eyebrow">WELCOME TO NORTHSTAR</span><h1>Your account.</h1><p>Sign in or create an account to keep your favourites close.</p><Suspense fallback={<div className="loading-panel">Loading…</div>}><AuthForm/></Suspense></section></main>; }
