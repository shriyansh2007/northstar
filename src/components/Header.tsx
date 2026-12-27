"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag, UserRound, Menu, X, LogOut, Package } from "lucide-react";
type User = { name: string; email: string } | null;
export default function Header() {
  const [user, setUser] = useState<User>(null);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  async function refresh() {
    try { const r = await fetch("/api/auth/me", { cache: "no-store" }); const d = await r.json(); setUser(d.user); }
    finally { setReady(true); }
  }
  useEffect(() => { refresh(); const onFocus = () => refresh(); window.addEventListener("focus", onFocus); return () => window.removeEventListener("focus", onFocus); }, []);
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); setUser(null); location.href = "/"; }
  return <header className="site-header"><div className="container header-inner">
    <Link href="/" className="brand">northstar<span>.</span></Link>
    <nav className={`main-nav ${menuOpen ? "open" : ""}`}><Link href="/">Shop</Link><Link href="/?category=Home">Home</Link><Link href="/?category=Accessories">Accessories</Link><Link href="/?category=Tech">Tech</Link>{user && <Link href="/orders">My orders</Link>}</nav>
    <div className="header-actions"><Link className="icon-link" href="/cart" aria-label="Shopping cart"><ShoppingBag size={19}/></Link>{ready && (user ? <div className="account-actions"><Link className="account-link" href="/account"><UserRound size={17}/><span>{user.name.split(" ")[0]}</span></Link><button className="logout-button" onClick={logout} aria-label="Sign out"><LogOut size={17}/></button></div> : <Link className="sign-in-link" href="/login">Sign in</Link>)}<button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button></div>
  </div></header>;
}
