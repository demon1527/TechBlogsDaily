"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Brand({ className = "", onClick }: { className?: string; onClick?: () => void }) {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const update = () => setTheme(document.documentElement.dataset.theme || "dark");
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  return (
    <Link href="/" className={`brand ${className}`.trim()} aria-label="TechBlogsDaily homepage" onClick={onClick}>
      <img className="brand-logo" src={theme === "light" ? "/branding/techblogsdaily-dark-transparent.png" : "/branding/techblogsdaily-white-transparent.png"} alt="TechBlogsDaily" />
    </Link>
  );
}
