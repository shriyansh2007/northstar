import type { Config } from "tailwindcss";
const config: Config = { content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"], theme: { extend: {
  colors: { ink: "#17211d", muted: "#718078", brand: "#1f6b50", canvas: "#f6f7f4" },
  boxShadow: { soft: "0 12px 40px rgba(20,40,30,.08)" }
}}, plugins: [] };
export default config;
