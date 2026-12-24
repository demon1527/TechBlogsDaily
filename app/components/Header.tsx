"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/blog", label: "Blogs" },
  { href: "/categories", label: "Categories" },
  { href: "/featured", label: "Featured" },
];

const moreLinks = [
  { href: "/about", label: "About Us" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/admin", label: "Admin Login" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;

    const handleClick = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMoreOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [moreOpen]);

  return (
    <>
      <div className="announcement">
        <span>TECHNOLOGY. SCIENCE. INNOVATION.</span>

        <Link href="/blog" className="announcement-right">
          EXPLORE WHAT'S NEXT &#8599;
        </Link>
      </div>

      <header className="site-header">
        <Brand />

        <nav
          id="main-nav"
          className={`main-nav${mobileOpen ? " open" : ""}`}
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href + "/"))
                  ? "active"
                  : undefined
              }
            >
              {link.label}
            </Link>
          ))}

          <div className="mobile-more-links">
            <span>MORE</span>

            {moreLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </div>
        </nav>

        <div className="header-actions">
          <ThemeToggle />

          <div className="topics-wrap" ref={menuRef}>
            <button
              type="button"
              className={`topics-toggle${moreOpen ? " active" : ""}`}
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((value) => !value)}
            >
              <span className="burger" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              More
            </button>

            {moreOpen && (
              <div className="topics-menu">
                <span className="topics-menu-label">MORE</span>

                {moreLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    <span>{link.label}</span>
                    <span>&#8599;</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/contact" className="header-button">
            Contact <span>&#8599;</span>
          </Link>
        </div>

        <button
          type="button"
          className={`menu-toggle${mobileOpen ? " active" : ""}`}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="main-nav"
          onClick={() => setMobileOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>
    </>
  );
}