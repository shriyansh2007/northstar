import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Link from "next/link";
export const metadata: Metadata = { title: "Northstar — Thoughtful everyday goods", description: "Discover useful, beautiful everyday essentials." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Header/>{children}<footer className="site-footer"><div className="container footer-inner"><Link href="/" className="brand">northstar<span>.</span></Link><p>Thoughtful things for everyday living.</p><small>© {new Date().getFullYear()} Northstar. Demo storefront.</small></div></footer></body></html>;
}
