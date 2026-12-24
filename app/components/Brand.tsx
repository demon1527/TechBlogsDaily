"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Brand({ className = "", onClick, forceWhite = false }: { className?: string; onClick?: () => void; forceWhite?: boolean }) {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const update = () => setTheme(document.documentElement.dataset.theme || "dark");
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const logo = forceWhite || className.includes("footer-brand") || theme !== "light"
    ? "/branding/techblogsdaily-white-transparent.png"
    : "/branding/techblogsdaily-dark-transparent.png";

  return (
    <Link href="/" className={`brand ${className}`.trim()} aria-label="TechBlogsDaily homepage" onClick={onClick}>
      <img className="brand-logo" src={logo} alt="TechBlogsDaily" />
    </Link>
  );
}
