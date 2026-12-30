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
  { href: "/terms-conditions", label: "Terms & Conditions" },
  { href: "/admin", label: "Admin Login" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const moreRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        moreRef.current &&
        !moreRef.current.contains(event.target as Node)
      ) {
        setMoreOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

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
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href ||
                  pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={active ? "active" : undefined}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="mobile-more-links">
            <span className="mobile-more-label">MORE</span>

            {moreLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
                <span aria-hidden="true">&#8599;</span>
              </Link>
            ))}
          </div>
        </nav>

        <div className="header-actions">
          <ThemeToggle />

          <div className="topics-wrap" ref={moreRef}>
            <button
              type="button"
              className={`topics-toggle${moreOpen ? " active" : ""}`}
              aria-expanded={moreOpen}
              aria-controls="more-menu"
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
              <div id="more-menu" className="topics-menu">
                <span className="topics-menu-label">MORE</span>

                {moreLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    <span>{link.label}</span>
                    <span aria-hidden="true">&#8599;</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/contact" className="header-button">
            Contact <span aria-hidden="true">&#8599;</span>
          </Link>
        </div>

        <ThemeToggle className="theme-toggle-mobile" />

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