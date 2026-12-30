"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";
import { categories, getPostsByCategory } from "../lib/posts";

const links = [
  { href: "/", label: "Home", match: ["/"] },
  { href: "/blog", label: "Blogs", match: ["/blog"] },
  { href: "/categories", label: "Categories", match: ["/categories", "/category"] },
  { href: "/featured", label: "Featured", match: ["/featured"] },
];

function isActive(pathname: string, match: string[]) {
  return match.some((m) =>
    m === "/" ? pathname === "/" : pathname === m || pathname.startsWith(m + "/"),
  );
}

export default function Header() {
  const [open, setOpen] = useState(false); // mobile menu
  const [topicsOpen, setTopicsOpen] = useState(false); // desktop topics stack
  const topicsRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close everything after navigating to another page.
  useEffect(() => {
    setOpen(false);
    setTopicsOpen(false);
  }, [pathname]);

  // Close on Escape, and close the topics stack when clicking outside it.
  useEffect(() => {
    if (!open && !topicsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setTopicsOpen(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (topicsRef.current && !topicsRef.current.contains(e.target as Node)) {
        setTopicsOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, topicsOpen]);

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
          className={`main-nav${open ? " open" : ""}`}
          aria-label="Main navigation"
        >
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              className={isActive(pathname, l.match) ? "active" : undefined}
            >
              {l.label}
            </Link>
          ))}

          {/* Topics stack inside the phone menu */}
          <div className="nav-topics">
            <span className="nav-topics-label">TOPICS</span>
            {categories.map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`}>
                {c.name} <span aria-hidden="true">&#8599;</span>
              </Link>
            ))}
          </div>
        </nav>

        <div className="header-actions">
  <ThemeToggle />

  <div className="topics-wrap" ref={topicsRef}>
            <button
              type="button"
              className={`topics-toggle${topicsOpen ? " active" : ""}`}
              aria-expanded={topicsOpen}
              aria-controls="topics-menu"
              onClick={() => setTopicsOpen((v) => !v)}
            >
              <span className="burger" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              Topics
            </button>

            {topicsOpen && (
              <div id="topics-menu" className="topics-menu">
                <span className="topics-menu-label">EXPLORE TOPICS</span>
                {categories.map((c) => {
                  const count = getPostsByCategory(c.name).length;
                  return (
                    <Link key={c.slug} href={`/category/${c.slug}`}>
                      <span>{c.name}</span>
                      <em>{count}</em>
                    </Link>
                  );
                })}
                <Link href="/categories" className="topics-all">
                  View all topics <span aria-hidden="true">&#8599;</span>
                </Link>
              </div>
            )}
          </div>

          <Link href="/blog" className="header-button">
            Explore Stories <span aria-hidden="true">&#8599;</span>
          </Link>
        </div>

        {/* Phone: the actions group above is hidden, so the toggle gets its own spot. */}
        <ThemeToggle className="theme-toggle-mobile" />

        <button
          type="button"
          className={`menu-toggle${open ? " active" : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>
    </>
  );
}


