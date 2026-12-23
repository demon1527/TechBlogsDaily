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

const primaryLinks = [
  { href: "/", label: "Home", match: ["/"] },
  { href: "/blog", label: "Blogs", match: ["/blog"] },
  { href: "/features", label: "Features", match: ["/features"] },
];

const menuLinks = [
  { href: "/categories", label: "Categories" },
  { href: "/featured", label: "Featured Stories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-conditions", label: "Terms & Conditions" },
];

function isActive(pathname: string, match: string[]) {
  return match.some((item) =>
    item === "/"
      ? pathname === "/"
      : pathname === item || pathname.startsWith(item + "/"),
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);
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
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setTopicsOpen(false);
      }
    };

    const onPointerDown = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setTopicsOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  return (
    <>
      <div className="announcement">
        <span>TECHNOLOGY. SCIENCE. INNOVATION.</span>
        <Link href="/blog" className="announcement-right">
          EXPLORE WHAT&apos;S NEXT &#8599;
        </Link>
      </div>

      <header className="site-header">
        <Brand />

        <nav className="main-nav" aria-label="Primary navigation">
          {primaryLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={isActive(pathname, link.match) ? "active" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <ThemeToggle />

          <Link href="/submit-article" className="header-button">
            Submit Your Blog <span aria-hidden="true">&#8599;</span>
          </Link>

          <div className="header-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className={`menu-toggle site-menu-toggle${open ? " active" : ""}`}
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => {
                setOpen((value) => !value);
                if (open) setTopicsOpen(false);
              }}
            >
              <span />
              <span />
              <span />
            </button>

            {open && (
              <div id="site-menu" className="site-menu">
                <div className="site-menu-heading">
                  <span>EXPLORE TECHBLOGSDAILY</span>
                  <small>MENU</small>
                </div>

                <div className="site-menu-quick-links">
                  {primaryLinks.map((link) => (
                    <Link key={link.href} href={link.href}>
                      {link.label}
                    </Link>
                  ))}
                </div>

                <div className="site-menu-links">
                  {menuLinks.map((link) => (
                    <Link key={link.href} href={link.href}>
                      {link.label}
                      <span aria-hidden="true">&#8599;</span>
                    </Link>
                  ))}
                </div>

                <div className="site-menu-topics">
                  <button
                    type="button"
                    aria-expanded={topicsOpen}
                    aria-controls="site-menu-topic-list"
                    onClick={() => setTopicsOpen((value) => !value)}
                  >
                    <span>
                      <small>FOLDER</small>
                      Topics
                    </span>
                    <span className="site-menu-chevron" aria-hidden="true">
                      {topicsOpen ? "−" : "+"}
                    </span>
                  </button>

                  {topicsOpen && (
                    <div id="site-menu-topic-list" className="site-menu-topic-list">
                      {categories.length === 0 ? (
                        <span className="site-menu-empty">
                          No topics available yet.
                        </span>
                      ) : (
                        categories.map((category) => (
                          <Link
                            key={category.id}
                            href={`/category/${category.slug}`}
                          >
                            {category.name}
                          </Link>
                        ))
                      )}
                      <Link href="/categories" className="site-menu-all-topics">
                        View all topics &#8599;
                      </Link>
                    </div>
                  )}
                </div>

                <Link href="/submit-article" className="site-menu-submit">
                  Submit Your Blog <span aria-hidden="true">&#8599;</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
