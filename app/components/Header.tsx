"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";
import {
  subscribeToCategories,
  type Category,
} from "../lib/firebase/categories";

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
  const [open, setOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const topicsRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = subscribeToCategories(
      setCategories,
      (error) => console.error("Navigation topics failed to load:", error),
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    setOpen(false);
    setTopicsOpen(false);
  }, [pathname]);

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
          className={\`main-nav\${open ? " open" : ""}\`}
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={isActive(pathname, link.match) ? "active" : undefined}
            >
              {link.label}
            </Link>
          ))}

          <div className="nav-topics">
            <span className="nav-topics-label">TOPICS</span>
            {categories.map((category) => (
              <Link key={category.id} href={\`/category/\${category.slug}\`}>
                {category.name} <span aria-hidden="true">&#8599;</span>
              </Link>
            ))}
          </div>
        </nav>

        <div className="header-actions">
          <ThemeToggle />

          <div className="topics-wrap" ref={topicsRef}>
            <button
              type="button"
              className={\`topics-toggle\${topicsOpen ? " active" : ""}\`}
              aria-expanded={topicsOpen}
              aria-controls="topics-menu"
              onClick={() => setTopicsOpen((value) => !value)}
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
                {categories.length === 0 ? (
                  <span className="topics-menu-empty">No topics available yet.</span>
                ) : (
                  categories.map((category) => (
                    <Link
                      key={category.id}
                      href={\`/category/\${category.slug}\`}
                    >
                      <span>{category.name}</span>
                    </Link>
                  ))
                )}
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

        <button
          type="button"
          className={\`menu-toggle\${open ? " active" : ""}\`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>
    </>
  );
}
